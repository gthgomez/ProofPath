import { Link, Redirect } from "expo-router";
import type { ReactElement } from "react";
import { recommendedMission } from "@/ui/mission-priority";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius, sizing, spacing } from "@/ui/theme";
import { Columns, Feature } from "@/ui/feature";
import { contentPack } from "@/content/seed";
import { getContentForRole } from "@/domain/role-routing";
import { getMissionSupportedLessonIds, getMissionProofChecklist, isLessonSatisfied } from "@/domain/progress";
import { BodyText, ButtonShell, MutedText, Panel, Screen, SectionTitle } from "@/ui/primitives";
import { useOnboardingGate } from "@/ui/onboarding-guard";
import { useProgress } from "@/state/progress-provider";


export default function ProjectMissionsScreen(): ReactElement {
  const { progress, roleTarget } = useProgress();
  const { isCheckingOnboarding, needsOnboarding } = useOnboardingGate();
  const role = getContentForRole(contentPack, roleTarget.id);
  const next = recommendedMission(role, progress);

  const preparation = next && getMissionSupportedLessonIds(next, role.lessons, role);
  const requirement = role.lessons.find(lesson => preparation?.includes(lesson.id) && !isLessonSatisfied(progress, lesson.id));
  const missing = next && getMissionProofChecklist(progress, next).find(item => !item.complete);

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
              <Feature kicker={requirement ? "Prepare for a project" : "Ready to build"} title={next.title} summary={next.starterPrompt}>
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
            {requirement ? (
              <Link href={{ pathname: "/lesson/[lessonId]", params: { lessonId: requirement.id } }} asChild>
                <ButtonShell variant="secondary">Prepare · {requirement.title}</ButtonShell>
              </Link>
            ) : missing ? <BodyText>Still needed · {missing.label}</BodyText> : null}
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
                <Link key={mission.id} href={{ pathname: "/mission/[missionId]", params: { missionId: mission.id } }} asChild>
                  <Pressable style={styles.mission} accessibilityRole="link">
                    <View style={{ flex: 1, gap: spacing.xs }}>
                      <Text style={styles.name}>{mission.title}</Text>
                      <MutedText>{awarded ? "Awarded" : `${covered}/${ids.length} lessons · ${count} saved`}</MutedText>
                    </View>
                    <Text aria-hidden style={styles.arrow}>›</Text>
                  </Pressable>
                </Link>
              );
            })}
          </Panel>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  mission: {
    minHeight: sizing.minTapTarget, flexDirection: "row", alignItems: "center",
    gap: spacing.sm, backgroundColor: colors.surfaceMuted, borderRadius: radius.md, padding: spacing.md
  },
  name: { fontWeight: "700", fontSize: 16, lineHeight: 23, color: colors.ink },
  arrow: { color: colors.teal, fontWeight: "700", fontSize: 24 }
});
