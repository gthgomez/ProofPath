import { useEffect, useRef, useState, type ReactElement } from "react";
import { AccessibilityInfo, Modal, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { Link, Redirect } from "expo-router";
import { contentPack } from "@/content/seed";
import { getModulesForTrack } from "@/domain/content";
import { buildPlacement, scorePlacement, type PlacementQuestion } from "@/domain/placement";
import { getLocallyCheckedLessonIds } from "@/domain/progress";
import {
  evaluatePathProofGate, getFutureUnlocksForRole, getContentForRole, getPathNodes
} from "@/domain/role-routing";
import { Badge, BodyText, ButtonShell, MutedText, Panel, Row, Screen, SectionTitle } from "@/ui/primitives";
import { useLessonResume } from "@/ui/lesson-resume";
import { useOnboardingGate } from "@/ui/onboarding-guard";
import { colors, radius, spacing } from "@/ui/theme";
import { useProgress } from "@/state/progress-provider";

interface PlacementState {
  trackTitle: string;
  questions: PlacementQuestion[];
  index: number;
  answers: number[];
}

export default function LearningPathScreen(): ReactElement {
  const { progress, roleTarget, placement, isSaving, error } = useProgress();
  const { isCheckingOnboarding, needsOnboarding } = useOnboardingGate();
  const { next, resume, draftIds } = useLessonResume(progress, !isCheckingOnboarding && !needsOnboarding);
  const [session, setSession] = useState<PlacementState | null>(null);
  const [modulesOpen, setModulesOpen] = useState<Record<string, boolean>>({});
  const [showDetails, setShowDetails] = useState(false);
  const triggerRef = useRef<HTMLElement | null>(null);
  const titleRef = useRef<Text>(null);
  const pageRef = useRef<View>(null);
  const question = session?.questions[session.index];
  const title = question && session ? `Question ${session.index + 1} of ${session.questions.length}` : "Placement result";
  const isOpen = session !== null;

  useEffect(() => {
    if (!isOpen) return;
    if (Platform.OS !== "web") {
      AccessibilityInfo.announceForAccessibility(title);
      return;
    }
    const frame = requestAnimationFrame(() => {
      (titleRef.current as unknown as HTMLElement | null)?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [title, isOpen]);

  // RN Web portals the modal into document.body. Keep the original scroll
  // container mounted and out of hit testing and the accessibility tree.
  useEffect(() => {
    if (!isOpen || Platform.OS !== "web") return;
    const page = pageRef.current as unknown as HTMLElement;
    page.inert = true;
    return () => {
      page.inert = false;
      const trigger = triggerRef.current;
      if (trigger?.isConnected && !trigger.matches(":disabled")) {
        trigger.focus({ preventScroll: true });
      } else {
        page.querySelector<HTMLElement>("a,button")?.focus();
      }
    };
  }, [isOpen]);

  if (isCheckingOnboarding) return <Screen eyebrow="Your path" title="Loading Learn" />;
  if (needsOnboarding) return <Redirect href="/onboarding" />;

  const roleContent = getContentForRole(contentPack, roleTarget.id);
  const proofGate = evaluatePathProofGate(contentPack, progress, roleTarget.id);
  const futureUnlocks = getFutureUnlocksForRole(contentPack, progress, roleTarget.id);
  const result = session && !question ? scorePlacement(session.questions, session.answers) : null;
  const applied = result?.passed && result.lessonIds.every(id => progress.placedOutLessonIds?.includes(id));

  return (
    <>
      <View ref={pageRef} style={{ flex: 1 }}>
        <Screen eyebrow={roleTarget.title} title="Learn">
          <Panel accessibilityLabel="Path progress summary">
            {next ? (
              <>
                <SectionTitle>{next.title}</SectionTitle>
                <MutedText>{next.estimatedMinutes} min · {next.summary}</MutedText>
                <Link href={{ pathname: "/lesson/[lessonId]", params: { lessonId: next.id, ...(resume && { resume: "lab" }) } }} asChild>
                  <ButtonShell>{resume ? "Resume Code Lab" : "Continue learning"}</ButtonShell>
                </Link>
              </>
            ) : <SectionTitle>Explore projects or revisit a lesson</SectionTitle>}
            <Row>
              <Badge tone="green">{progress.completedLessonIds.length} completed</Badge>
              <Badge>{progress.placedOutLessonIds.length} placed out</Badge>
              <Badge tone="teal">{getLocallyCheckedLessonIds(progress).length} checked here</Badge>
            </Row>
            <MutedText>Totals across paths. Placement counts toward path coverage and project preparation without awarding completion or portfolio proof. Checked here counts lessons with a stored local pass. Edited drafts need a fresh check.</MutedText>
            <ButtonShell variant="tertiary" accessibilityState={{ expanded: showDetails }} onPress={() => setShowDetails(value => !value)}>
              {showDetails ? "Hide path details" : "Path details and milestones"}
            </ButtonShell>
            {showDetails ? (
              <>
                <BodyText>{roleTarget.summary}</BodyText>
                {proofGate ? (
                  <>
                    <SectionTitle>{proofGate.gate.title}</SectionTitle>
                    <BodyText>{proofGate.gate.summary}</BodyText>
                    {proofGate.missions.map(mission => (
                      <Link key={mission.missionId} href={{ pathname: "/mission/[missionId]", params: { missionId: mission.missionId } }} asChild>
                        <ButtonShell variant="secondary">
                          {mission.title} · {mission.checklist.filter(item => item.complete).length}/{mission.checklist.length} checks
                        </ButtonShell>
                      </Link>
                    ))}
                  </>
                ) : null}
                {futureUnlocks.map(unlock => <MutedText key={unlock.id}>{unlock.title} · {unlock.label}</MutedText>)}
                <Link href="/onboarding" asChild><ButtonShell variant="secondary">Change career path</ButtonShell></Link>
              </>
            ) : null}
          </Panel>
          {roleContent.tracks.map((track, trackIndex) => {
            const path = getPathNodes(roleContent, track.id, progress);
            const questions = buildPlacement(roleContent, track.id, progress);
            return (
              <Panel key={track.id}>
                <Row>
                  <Badge tone="teal">{String(trackIndex + 1).padStart(2, "0")}</Badge>
                  <SectionTitle>{track.title}</SectionTitle>
                </Row>
                <MutedText>{track.summary}</MutedText>
                {questions.length ? (
                  <ButtonShell
                    accessibilityHint={`Checks the next ${questions.length} skills in ${track.title}. All must pass to skip them.`}
                    disabled={isSaving}
                    onPress={(event) => {
                      if (Platform.OS === "web") triggerRef.current = event.currentTarget as unknown as HTMLElement;
                      setSession({ trackTitle: track.title, questions, index: 0, answers: [] });
                    }}
                    size="compact"
                    variant="tertiary"
                    style={{ alignSelf: "flex-start" }}
                  >
                    Placement: Check my skills
                  </ButtonShell>
                ) : null}
                {getModulesForTrack(roleContent, track.id).map(module => {
                  const open = modulesOpen[module.id] ?? module.id === next?.moduleId;
                  const nodes = path.filter(node => module.lessonIds.includes(node.id) || module.projectMissionIds.includes(node.id));
                  const done = nodes.filter(node => node.status === "completed").length;
                  return (
                    <View key={module.id} style={styles.module}>
                      <ButtonShell
                        accessibilityState={{ expanded: open }}
                        variant="secondary"
                        onPress={() => setModulesOpen(prev => ({ ...prev, [module.id]: !open }))}
                      >
                        {open ? "−" : "+"}  {module.title} · {done}/{nodes.length} complete
                      </ButtonShell>
                      {open ? nodes.map(node => {
                        const isNext = node.id === next?.id;
                        const status = node.status === "completed" ? "Completed"
                          : node.status === "placed-out" ? "Placed out · Review"
                          : draftIds.includes(node.id) ? "In progress · Draft saved"
                          : isNext ? "Up next"
                          : node.type === "mission" ? "Project requirements" : "Preview";
                        return (
                          <View key={node.id} style={styles.lesson}>
                            <View style={[styles.marker, isNext && styles.activeMarker, node.status === "completed" && styles.doneMarker]} />
                            <View style={{ flex: 1 }}>
                              <MutedText>{status}{node.estimatedMinutes ? ` · ${node.estimatedMinutes} min` : ""}</MutedText>
                              <Link href={node.type === "mission"
                                ? { pathname: "/mission/[missionId]", params: { missionId: node.id } }
                                : { pathname: "/lesson/[lessonId]", params: { lessonId: node.id, ...(draftIds.includes(node.id) && { resume: "lab" }) } }} asChild>
                                <ButtonShell style={styles.lessonLink} variant="tertiary" tone={isNext ? "teal" : "ink"}>
                                  {node.title}
                                </ButtonShell>
                              </Link>
                            </View>
                          </View>
                        );
                      }) : null}
                    </View>
                  );
                })}
              </Panel>
            );
          })}
        </Screen>
      </View>
      {session ? (
        <Modal transparent visible accessibilityLabel="Placement test" onRequestClose={() => setSession(null)}>
          <View style={styles.overlay} accessibilityViewIsModal>
            <Panel style={styles.modalPanel}>
              <Row>
                <Text ref={titleRef} accessibilityRole="header" {...(Platform.OS === "web" ? { tabIndex: -1 } : {})} style={styles.modalHeading}>{title}</Text>
                <ButtonShell onPress={() => setSession(null)} size="compact" variant="tertiary">
                  {result ? "Close" : "Cancel Test"}
                </ButtonShell>
              </Row>
              <ScrollView key={session.index} style={{ flexGrow: 0 }} keyboardShouldPersistTaps="handled">
                {result ? (
                  <View style={styles.stack}>
                    <SectionTitle>{result.passed ? "Passed Placement Test!" : "Practice these skills"}</SectionTitle>
                    <BodyText>{!result.passed
                      ? "Nothing was skipped. Review the gaps below, then retry from Learn."
                      : applied
                        ? "You answered every question correctly. These lessons are marked placed out. Revisit them anytime for checked work."
                        : "Your path changed during the test. Reopen placement to check the next available skills."}</BodyText>
                    {applied && error ? <BodyText accessibilityRole="alert">Placement could not be saved. {error}</BodyText> : null}
                    {session.questions.map((item, i) => (
                      <View key={item.lessonId}>
                        <BodyText>{item.correctIndex === session.answers[i] ? "✓" : "Review"} · {item.skill}</BodyText>
                        {item.correctIndex !== session.answers[i] ? <MutedText>{item.explanation}</MutedText> : null}
                      </View>
                    ))}
                    {next ? <MutedText>Up next · {next.title}</MutedText> : null}
                    <ButtonShell onPress={() => setSession(null)}>Back to Roadmap</ButtonShell>
                  </View>
                ) : question ? (
                  <View style={styles.stack}>
                    <MutedText>{session.trackTitle} · {question.skill}</MutedText>
                    <BodyText>{question.prompt.replace(/```\w*\n?/g, "").trim()}</BodyText>
                    {question.choices.map((choice, i) => {
                      const selected = session.answers[session.index] === i;
                      return (
                        <ButtonShell key={i} selected={selected} variant={selected ? "primary" : "secondary"} onPress={() => {
                          const answers = [...session.answers];
                          answers[session.index] = i;
                          setSession({ ...session, answers });
                        }}>
                          {choice}
                        </ButtonShell>
                      );
                    })}
                    <ButtonShell disabled={session.answers[session.index] === undefined || isSaving} onPress={() => {
                      if (session.answers[session.index] === undefined) return;
                      const index = session.index + 1;
                      if (index === session.questions.length) {
                        const outcome = scorePlacement(session.questions, session.answers);
                        if (outcome.passed) placement(outcome.lessonIds, outcome.quizIds, session.answers);
                      }
                      setSession({ ...session, index });
                    }}>
                      {session.index === session.questions.length - 1 ? "Finish Test" : "Submit Answer"}
                    </ButtonShell>
                    {session.index > 0 ? (
                      <ButtonShell onPress={() => setSession({ ...session, index: session.index - 1 })} variant="tertiary">
                        Previous question
                      </ButtonShell>
                    ) : null}
                    <MutedText>Answer all {session.questions.length} correctly to skip only the lessons tested. This adds no portfolio proof.</MutedText>
                  </View>
                ) : null}
              </ScrollView>
            </Panel>
          </View>
        </Modal>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(8,26,44,0.65)", justifyContent: "center", alignItems: "center", padding: spacing.sm },
  modalPanel: { width: "100%", maxHeight: "100%", maxWidth: 580 },
  modalHeading: { flex: 1, color: colors.blue, fontWeight: "700", fontSize: 16 },
  stack: { gap: spacing.sm },
  module: { gap: spacing.sm },
  lesson: { flexDirection: "row", alignItems: "center", gap: spacing.md, paddingHorizontal: spacing.sm },
  lessonLink: { alignItems: "flex-start", paddingHorizontal: 0 },
  marker: { width: 16, height: 16, borderRadius: radius.md, borderColor: colors.borderStrong, borderWidth: 2 },
  activeMarker: { borderColor: colors.teal, backgroundColor: colors.tealSoft, borderWidth: 4 },
  doneMarker: { borderColor: colors.green, backgroundColor: colors.green }
});
