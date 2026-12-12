import { useRouter } from "expo-router";
import { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { contentPack } from "@/content/seed";
import { getRoleTrackOnboardingSummary } from "@/domain/role-routing";
import { Columns, Feature } from "@/ui/feature";
import { Brand } from "@/ui/identity";
import { BodyText, ButtonShell, MutedText, Panel, Screen, SectionTitle } from "@/ui/primitives";
import { colors, radius, spacing, sizing } from "@/ui/theme";
import { useProgress } from "@/state/progress-provider";

export default function OnboardingScreen() {
  const router = useRouter();
  const { availableRoleTargets, isLoading, isSaving, roleTarget, selectRoleTarget } = useProgress();
  const [choice, setChoice] = useState<string | null>(null);
  const [details, setDetails] = useState(false);
  const target = availableRoleTargets.find(item => item.id === choice) ?? roleTarget;
  const trackSummary = getRoleTrackOnboardingSummary(contentPack, target.id);
  const selected = roleTarget.id === target.id;

  return (
    <Screen title="Choose your career path" wide>
      <Columns
        main={
          <>
            <Feature kicker="5 minutes · Python" title="Run your first script" summary="Predict the output, fix a mistake and run real code. Try a lesson before choosing a path.">
              <View style={styles.preview}>
                <Text style={styles.code}>print(<Text style={styles.literal}>"hello"</Text>)</Text>
                <Text style={styles.output}>hello</Text>
              </View>
              <ButtonShell
                accessibilityLabel="Try a sample Python lesson immediately"
                onPress={() => router.push("/lesson/lesson-python-zero-first-script")}
                tone="teal"
                variant="secondary"
              >
                Try a sample Python lesson
              </ButtonShell>
            </Feature>
            <View style={styles.note}>
              <Brand />
              <MutedText>Learn offline. Your work stays on this device. Export a backup in Settings before switching devices.</MutedText>
            </View>
          </>
        }
        side={
          <Panel accessibilityLabel="Career path setup">
            <SectionTitle>What would you like to build?</SectionTitle>
            <MutedText>You can change paths later without losing progress.</MutedText>
            <View style={styles.choices}>
              {availableRoleTargets.map(item => {
                const active = item.id === target.id;
                return (
                  <Pressable key={item.id} accessibilityRole="radio" accessibilityState={{ checked: active }}
                    accessibilityLabel={item.title} onPress={() => setChoice(item.id)}
                    style={[styles.indicatorDotContainer, active && styles.active]}>
                    <View style={[styles.dot, active && styles.checked]} />
                    <Text style={styles.path}>{item.title}</Text>
                  </Pressable>
                );
              })}
            </View>
            <BodyText accessibilityLiveRegion="polite">{target.summary}</BodyText>
            <ButtonShell accessibilityLabel={selected ? `Open dashboard for ${target.title}` : `Start ${target.title} path`}
              disabled={isSaving || isLoading}
              onPress={() => {
                selectRoleTarget(target.id, true);
                router.replace("/");
              }}>
              {selected ? "Open dashboard" : "Start this path"}
            </ButtonShell>
            <ButtonShell variant="tertiary" accessibilityState={{ expanded: details }} onPress={() => setDetails(!details)}>
              {details ? "Hide syllabus" : `Explore ${trackSummary.trackCount} tracks`}
            </ButtonShell>
            {details ? (
              <View accessibilityLiveRegion="polite" style={styles.choices}>
                <BodyText>{trackSummary.includedTrackTitles.join(" · ")}</BodyText>
                {trackSummary.excludedTrackTitles.length > 0 ? <MutedText>Outside this path · {trackSummary.excludedTrackTitles.join(", ")}</MutedText> : null}
              </View>
            ) : null}
          </Panel>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  preview: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.inkStrong },
  code: { color: "#FCF9FD", fontSize: 17, fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace" },
  literal: { color: "#83EAD0" },
  output: { color: "#B9CAE3", fontSize: 16, fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace" },
  note: { gap: spacing.sm, paddingHorizontal: spacing.sm },
  choices: { gap: spacing.xs },
  indicatorDotContainer: {
    minHeight: sizing.minTapTarget,
    flexDirection: "row", gap: spacing.sm, alignItems: "center", padding: spacing.sm, borderRadius: radius.md
  },
  active: { backgroundColor: colors.tealSoft },
  dot: { borderWidth: 2, borderColor: colors.muted, width: 18, height: 18, borderRadius: 9 },
  checked: { borderWidth: 6, borderColor: colors.teal },
  path: { color: colors.ink, fontSize: 16, fontWeight: "600", flex: 1 }
});
