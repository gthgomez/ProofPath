import { Link, Redirect } from "expo-router";
import type { ReactElement } from "react";
import { Columns, Feature } from "@/ui/feature";
import { contentPack } from "@/content/seed";
import { getContentForRole, getNextMissionForRole } from "@/domain/role-routing";
import { getMissionSupportedLessonIds, isLessonSatisfied } from "@/domain/progress";
import { Badge, BodyText, ButtonShell, MutedText, Panel, Row, Screen, SectionTitle } from "@/ui/primitives";
import { useOnboardingGate } from "@/ui/onboarding-guard";
import { useProgress } from "@/state/progress-provider";


export default function ProjectMissionsScreen(): ReactElement {
  const { progress, roleTarget } = useProgress();
  const { isCheckingOnboarding, needsOnboarding } = useOnboardingGate();
  const role = getContentForRole(contentPack, roleTarget.id);
  const next = getNextMissionForRole(contentPack, progress);

  if (isCheckingOnboarding) {
    return (
      <Screen eyebrow="Path setup" title="Loading missions">
        <Panel accessibilityLabel="Loading mission board" accessibilityState={{ busy: true }}>
          <SectionTitle>Reading local profile</SectionTitle>
          <MutedText>Checking SQLite before routing the mission board.</MutedText>
        </Panel>
      </Screen>
    );
  }

  if (needsOnboarding) {
    return <Redirect href="/onboarding" />;
  }

  return (
    <Screen eyebrow={roleTarget.title} title="Build" wide>
      <Columns
        main={
          <>
            {next ? (
              <Feature kicker="Next project" title={next.title} summary={next.brief}>
                <Link href={{ pathname: "/mission/[missionId]", params: { missionId: next.id } }} asChild>
                  <ButtonShell tone="teal" variant="secondary">Open mission</ButtonShell>
                </Link>
              </Feature>
            ) : (
              <Panel>
                <SectionTitle>{role.projectMissions.length ? "All missions awarded" : "No missions for this path"}</SectionTitle>
                <Link href="/evidence" asChild><ButtonShell>Review your portfolio</ButtonShell></Link>
              </Panel>
            )}
            <Panel>
              <SectionTitle>Local workspaces</SectionTitle>
              <BodyText>Take a runnable project to your computer. Bring the result back as self-reported evidence.</BodyText>
              <Link href="/workspace" asChild>
                <ButtonShell tone="teal" variant="secondary">Open local workspaces</ButtonShell>
              </Link>
            </Panel>
          </>
        }
        side={
          <Panel>
            <SectionTitle>Build missions</SectionTitle>
            <MutedText>Lesson preparation includes placement. Each mission also needs a complete evidence submission.</MutedText>
            {role.projectMissions.map(mission => {
              const ids = getMissionSupportedLessonIds(mission, role.lessons, role);
              const covered = ids.filter(id => isLessonSatisfied(progress, id)).length;
              const awarded = progress.completedProjectMissionIds.includes(mission.id);
              const count = progress.evidenceItems.filter(item => item.linkedProjectMissionId === mission.id).length;
              return (
                <Row key={mission.id}>
                  <Link href={{ pathname: "/mission/[missionId]", params: { missionId: mission.id } }} asChild>
                    <ButtonShell tone={awarded ? "teal" : "ink"} variant="secondary">{mission.title}</ButtonShell>
                  </Link>
                  <Badge tone={awarded ? "green" : "blue"}>
                    {awarded ? "Awarded" : `${covered}/${ids.length} lessons · ${count} saved`}
                  </Badge>
                </Row>
              );
            })}
          </Panel>
        }
      />
    </Screen>
  );
}
