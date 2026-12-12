import { Link, Redirect, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { contentPack } from "@/content/seed";
import { SessionGoal } from "@/ui/session-goal";
import { getReviewCards } from "@/domain/review-queue";
import { getContentForRole, getNextLessonForRole } from "@/domain/role-routing";
import { isLessonSatisfied } from "@/domain/progress";
import { editorDraftStore } from "@/storage/draft-store";
import { recommendedMission } from "@/ui/mission-priority";
import { Columns, Feature } from "@/ui/feature";
import { BodyText, ButtonShell, MutedText, Panel, ProgressBar, Row, Screen, SectionTitle } from "@/ui/primitives";
import { useOnboardingGate } from "@/ui/onboarding-guard";
import { useProgress } from "@/state/progress-provider";

export default function DashboardScreen() {
  const { error, isSaving, progress, readiness, roleTarget, dismissTour } = useProgress();
  const { isCheckingOnboarding, needsOnboarding } = useOnboardingGate();
  const [draftIds, setDraftIds] = useState<string[]>([]);
  const role = getContentForRole(contentPack, roleTarget.id);
  const pendingDraft = role.lessons.find(item => draftIds.includes(item.id) && !isLessonSatisfied(progress, item.id));
  const lesson = pendingDraft ?? getNextLessonForRole(contentPack, progress);
  const mission = recommendedMission(role, progress);
  const due = getReviewCards(role, progress).filter(card => card.isDue);
  const covered = role.lessons.filter(item => isLessonSatisfied(progress, item.id)).length;
  const completed = role.lessons.filter(item => progress.completedLessonIds.includes(item.id)).length;
  const tasks = role.weeklyPlan.tasks.filter(task => progress.weeklyPlanTaskIds.includes(task.id));
  const resume = Boolean(pendingDraft);
  useFocusEffect(useCallback(() => {
    if (needsOnboarding || isCheckingOnboarding) return;
    let active = true;
    void editorDraftStore.exportAll().then(drafts => {
      if (active) setDraftIds(Object.keys(drafts).filter(id => drafts[id].status === "draft"));
    }).catch(() => { if (active) setDraftIds([]); });
    return () => { active = false; };
  }, [needsOnboarding, isCheckingOnboarding]));

  if (isCheckingOnboarding) {
    return <Screen title="Opening your path"><MutedText accessibilityLiveRegion="polite">Reading your saved progress…</MutedText></Screen>;
  }
  if (needsOnboarding) return <Redirect href="/onboarding" />;

  return (
    <Screen eyebrow={roleTarget.title} title="Today" wide>
      {error ? <Panel accessibilityLiveRegion="polite"><SectionTitle>Storage needs attention</SectionTitle><BodyText>{error}</BodyText></Panel> : null}
      {isSaving ? <MutedText accessibilityLiveRegion="polite">Saving on this device…</MutedText> : null}
      <Columns
        main={
          <>
            {lesson ? (
              <Feature kicker={`${resume ? "Draft saved" : "Next lesson"} · ${lesson.estimatedMinutes} min`} title={lesson.title} summary={lesson.workshop.objective || lesson.summary}>
                <Link href={{ pathname: "/lesson/[lessonId]", params: { lessonId: lesson.id, ...(resume && { resume: "lab" }) } }} asChild>
                  <ButtonShell variant="secondary" tone="teal">{resume ? "Resume Code Lab" : "Start lesson"}</ButtonShell>
                </Link>
              </Feature>
            ) : (
              <Feature kicker="Milestone" title="Path covered" summary="You’ve completed or placed out of each lesson on this path. Apply what you know in a project.">
                <Link href="/projects" asChild><ButtonShell variant="secondary" tone="teal">Choose a project</ButtonShell></Link>
              </Feature>
            )}
            <Panel>
              <SectionTitle>Your path</SectionTitle>
              <ProgressBar label={`${covered} of ${role.lessons.length} lessons covered`} value={100 * covered / Math.max(role.lessons.length, 1)} />
              <MutedText>{completed} completed · {covered - completed} by placement</MutedText>
              <Row>
                <Link href="/path" asChild><ButtonShell variant="secondary" size="compact">Open roadmap</ButtonShell></Link>
                <Link href="/readiness" asChild><ButtonShell variant="tertiary" size="compact">Practice score · {readiness.score}%</ButtonShell></Link>
              </Row>
            </Panel>
          </>
        }
        side={
          <>
            <Panel>
              <SectionTitle>{due.length ? `${due.length} due for recall` : "Practice plan"}</SectionTitle>
              <BodyText>{due[0]?.recallPrompt ?? "No reviews due. New questions return after you practise a skill."}</BodyText>
              {due.length ? <Link href="/review" asChild><ButtonShell variant="secondary" tone="teal">Review now</ButtonShell></Link> : null}
              <Link href="/weekly-plan" asChild><ButtonShell variant="secondary">Weekly plan · {tasks.length}/{role.weeklyPlan.tasks.length}</ButtonShell></Link>
            </Panel>
            <Panel>
              <SectionTitle>{mission ? "Project to work toward" : "Your portfolio"}</SectionTitle>
              <BodyText>{mission?.title ?? "Choose your strongest saved work and explain how you checked it."}</BodyText>
              <Link href={mission ? { pathname: "/mission/[missionId]", params: { missionId: mission.id } } : "/evidence"} asChild>
                <ButtonShell variant="secondary">{mission ? "See requirements" : "Open portfolio"}</ButtonShell>
              </Link>
            </Panel>
          </>
        }
      />
      <SessionGoal canReview={due.length > 0} />
      <Row>
        <Link href="/search" asChild><ButtonShell variant="tertiary" size="compact">Search</ButtonShell></Link>
        <Link href="/concepts" asChild><ButtonShell variant="tertiary" size="compact">Concept reference</ButtonShell></Link>
      </Row>
      {!progress.profile.dashboardTourDismissed ? (
        <Panel accessibilityLabel="Welcome onboarding tour">
          <SectionTitle>How your path works</SectionTitle>
          <BodyText>Learn a skill, apply it in Build, then save an example in Portfolio. Back up your work in Settings.</BodyText>
          <ButtonShell variant="tertiary" onPress={dismissTour}>Got it, dismiss</ButtonShell>
        </Panel>
      ) : null}
    </Screen>
  );
}
