import { projects } from "@/content/python/fieldwork";
import { Link, Redirect, useLocalSearchParams } from "expo-router";
import { useState, type ReactElement } from "react";
import { Columns, Feature } from "@/ui/feature";
import { studyTrackerFullJourneyTask } from "@/content/workspace-tasks";
import { contentPack } from "@/content/seed";
import { findMission } from "@/domain/content";
import { getContentForRole } from "@/domain/role-routing";
import { getMissionSupportedLessonIds, summarizeMissionProof, isLessonSatisfied } from "@/domain/progress";
import { Badge, BodyText, ButtonShell, MutedText, Panel, ProgressBar, Row, Screen, SectionTitle } from "@/ui/primitives";
import { useOnboardingGate } from "@/ui/onboarding-guard";
import { useProgress } from "@/state/progress-provider";

export default function MissionDetailScreen(): ReactElement {
  const [showPrep, setShowPrep] = useState(false);
  const [showRubric, setShowRubric] = useState(false);
  const { missionId } = useLocalSearchParams<{ missionId: string }>();
  const mission = findMission(contentPack, missionId);
  const { isCheckingOnboarding, needsOnboarding } = useOnboardingGate();
  const { isSaving, progress, roleTarget } = useProgress();

  if (isCheckingOnboarding) {
    return (
      <Screen eyebrow="Path setup" title="Loading mission">
        <Panel accessibilityLabel="Loading mission" accessibilityState={{ busy: true }}>
          <SectionTitle>Reading local profile</SectionTitle>
          <MutedText>Checking SQLite before opening the mission.</MutedText>
        </Panel>
      </Screen>
    );
  }

  if (needsOnboarding) {
    return <Redirect href="/onboarding" />;
  }

  if (!mission) {
    return (
      <Screen eyebrow="Mission" title="Mission not found">
        <Panel>
          <BodyText>The requested mission is not in the local content pack.</BodyText>
        </Panel>
      </Screen>
    );
  }

  const missionDone = progress.completedProjectMissionIds.includes(mission.id);
  const linkedEvidence = progress.evidenceItems.filter((item) => item.linkedProjectMissionId === mission.id);
  const role = getContentForRole(contentPack, roleTarget.id);
  const supported = getMissionSupportedLessonIds(mission, role.lessons, role);
  const missing = supported.filter(id => !isLessonSatisfied(progress, id));
  const next = role.lessons.find(lesson => missing.includes(lesson.id));
  const brief = projects[mission.id];
  const practice = brief?.prepare.map(slug => role.lessons.find(l => l.id === "lesson-python-" + slug));
  const nextSkill = practice?.find(l => l && !isLessonSatisfied(progress, l.id));
  const summary = summarizeMissionProof(progress, mission);
  const completed = summary.checklist.filter(item => item.complete).length;
  const onPath = role.projectMissions.some(item => item.id === mission.id);

  return (
    <Screen eyebrow="Mission" title={mission.title} wide>
      <Columns
        main={
          <>
            <Feature kicker={missionDone ? "Award captured" : mission.difficulty} title="What to build" summary={mission.brief}>
              {!onPath ? <Link href="/projects" asChild><ButtonShell variant="secondary">Browse projects on your path</ButtonShell></Link> :
                next ? (
                  <Link href={{ pathname: "/lesson/[lessonId]", params: { lessonId: next.id } }} asChild>
                    <ButtonShell tone="teal" variant="secondary">Prepare · {next.title}</ButtonShell>
                  </Link>
                ) : (
                  <Link href={{ pathname: "/evidence", params: { missionId: mission.id } }} asChild>
                    <ButtonShell tone="teal" variant="secondary">Add evidence for this mission</ButtonShell>
                  </Link>
                )}
            </Feature>
            {brief && <Panel>
              <SectionTitle>Before an independent review</SectionTitle>
              <BodyText>{brief.preview}</BodyText>
              {onPath && nextSkill && <Link href={{ pathname: "/lesson/[lessonId]", params: { lessonId: nextSkill.id } }} asChild>
                <ButtonShell variant="secondary">Build the skill · {nextSkill.title}</ButtonShell>
              </Link>}
              <BodyText>{brief.review}</BodyText>
              <MutedText>The original award tracks preparation and evidence. Keep the reviewer's independent result separate.</MutedText>
            </Panel>}
            <Panel accessibilityLabel="Mission status summary">
              <SectionTitle>Tracked gates</SectionTitle>
              {onPath ? (
                <ProgressBar label="Lesson preparation" value={supported.length ? 100 * (supported.length - missing.length) / supported.length : 100} />
              ) : <MutedText>Switch paths to see the preparation required for this project.</MutedText>}
              {onPath && missing.length ? (
                <>
                  <ButtonShell variant="tertiary" accessibilityState={{ expanded: showPrep }} onPress={() => setShowPrep(!showPrep)}>
                    {showPrep ? "Hide preparation" : `See ${missing.length} remaining lesson${missing.length === 1 ? "" : "s"}`}
                  </ButtonShell>
                  {showPrep ? role.lessons.filter(lesson => missing.includes(lesson.id)).map(lesson => (
                    <Link key={lesson.id} href={{ pathname: "/lesson/[lessonId]", params: { lessonId: lesson.id } }} asChild>
                      <ButtonShell variant="secondary">{lesson.title}</ButtonShell>
                    </Link>
                  )) : null}
                </>
              ) : null}
              <ProgressBar label="Evidence checklist" value={100 * completed / Math.max(summary.checklist.length, 1)} />
              <BodyText>{missionDone
                ? "Award captured from completed preparation and required evidence."
                : "Cover the lessons by completion or placement. Save the required evidence together in one entry. You can add a reflection separately."}</BodyText>
              {summary.checklist.map(item => (
                <Row key={item.id}>
                  <Badge tone={item.complete ? "green" : "blue"}>{item.complete ? "Done" : "Needed"}</Badge>
                  <BodyText>{item.label}</BodyText>
                </Row>
              ))}
              <MutedText>{linkedEvidence.length} saved · Supplied output is self-reported. The award records preparation and supplied evidence.</MutedText>
              {onPath && next ? (
                <Link href={{ pathname: "/evidence", params: { missionId: mission.id } }} asChild>
                  <ButtonShell variant="secondary" disabled={isSaving}>Add evidence for this mission</ButtonShell>
                </Link>
              ) : null}
            </Panel>
          </>
        }
        side={
          <>
            <Panel>
              <SectionTitle>Deliverables</SectionTitle>
              {mission.deliverables.map(item => <BodyText key={item}>{item}</BodyText>)}
              {mission.id === studyTrackerFullJourneyTask.linkedMissionId ? (
                <Link href={{ pathname: "/workspace", params: { taskId: studyTrackerFullJourneyTask.id } }} asChild>
                  <ButtonShell variant="secondary">Open project workspace</ButtonShell>
                </Link>
              ) : null}
            </Panel>
            <Panel>
              <SectionTitle>Verification recipe</SectionTitle>
              {mission.verificationCommands.map(command => <BodyText selectable key={command}>{command}</BodyText>)}
              <MutedText>{mission.portfolioSummaryPrompt}</MutedText>
            </Panel>
          </>
        }
      />
      <Panel>
        <SectionTitle>Mission workspace</SectionTitle>
        <BodyText>{mission.starterPrompt}</BodyText>
        {mission.phases.map(phase => (
          <Panel key={phase.id}>
            <SectionTitle>{phase.title}</SectionTitle>
            <BodyText>{phase.goal}</BodyText>
            {phase.tasks.map(task => <MutedText key={task}>{task}</MutedText>)}
          </Panel>
        ))}
        <ButtonShell variant="secondary" accessibilityState={{ expanded: showRubric }} onPress={() => setShowRubric(!showRubric)}>
          {showRubric ? "Hide review guide" : "Check your work against the rubric"}
        </ButtonShell>
        {showRubric ? (
          <>
            <SectionTitle>Acceptance criteria</SectionTitle>
            {mission.acceptanceCriteria.map(item => <MutedText key={item}>{item}</MutedText>)}
            <SectionTitle>Expected artifacts</SectionTitle>
            {mission.expectedArtifacts.map(item => <MutedText key={item}>{item}</MutedText>)}
            <SectionTitle>Rubric</SectionTitle>
            {mission.rubric.map(item => <MutedText key={item}>{item}</MutedText>)}
            <SectionTitle>Common failure modes</SectionTitle>
            {mission.commonFailureModes.map(item => <MutedText key={item}>{item}</MutedText>)}
          </>
        ) : null}
      </Panel>
    </Screen>
  );
}
