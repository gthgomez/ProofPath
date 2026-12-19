import { labDraftId } from "@/domain/lab-language";
import { PreviousLabDraft } from "@/ui/previous-lab-draft";
import type { ReactElement } from "react";
import { useImperativeHandle, useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import {
  buildRunningTerminalEvents,
  emptyHiddenCheckSummary,
  formatTerminalTranscript,
  PRIVATE_VERIFICATION_DIAGNOSTIC_ID,
  runtimeCapabilitiesFor
} from "@/domain/code-run";
import { isScaffoldStarter, scaffoldStarterNotice, type ScaffoldStarterNotice } from "@/domain/starter-expectation";
import type { CodeRunAttempt, CodeRunMode, HiddenCheckSummary, TerminalEvent } from "@/domain/types";
import { runLessonSandbox, getSandboxCapabilityLabel } from "@/sandbox/runner";
import { Badge, BodyText, ButtonShell, MutedText, Row, SectionTitle } from "@/ui/primitives";
import { runPhaseDelay } from "@/ui/run-phase-timing";
import { colors, radius, semanticColors, spacing } from "@/ui/theme";
import { CodeProblems } from "@/ui/code-problems";
import { CodeTerminal } from "@/ui/code-terminal";
import { SyntaxHighlightedEditor } from "@/ui/syntax-highlighted-editor";
import type { CodeLabProps } from "@/ui/code-lab.shared";

import { getEditorDraft, resetEditorDraft, saveEditorDraft } from "@/storage/draft-store";

function formatVisibleTestExpectation(expectedOutputIncludes?: string[]): string {
  if (!expectedOutputIncludes?.length) {
    return "";
  }

  const learnerOutput = expectedOutputIncludes.filter((value) => value !== "passed");
  const verifierOutput = expectedOutputIncludes.includes("passed") ? "check prints passed" : null;
  const parts = [
    learnerOutput.length ? `checks output for ${learnerOutput.join(", ")}` : null,
    verifierOutput
  ].filter(Boolean);

  return parts.length ? ` - ${parts.join("; ")}` : "";
}

export function CodeLab({ afterStatus, practiceLabel, footerAction, onBusyChange, attemptHistory: attempts = [], practiceAction, historicalAchievement = false, isSaving, latestRun: lastAttemptForLesson, lessonId, onRunPassed, runnerSpec }: CodeLabProps): ReactElement {
  const draftId = labDraftId(lessonId, runnerSpec.language);
  const latestRun = lastAttemptForLesson?.language === runnerSpec.language ? lastAttemptForLesson : undefined;
  const attemptHistory = attempts.filter(attempt => attempt.language === runnerSpec.language);
  // A fresh run can put the result below the fold on a short screen.
  // Hydration and edits must never force a scroll back to a historical result.
  const statusRef = useRef<View>(null);
  const lastAttempt = useRef(latestRun?.id);
  useEffect(() => {
    if (!latestRun || latestRun.id === lastAttempt.current) return;
    lastAttempt.current = latestRun.id;
    const status = statusRef.current as unknown as HTMLElement | null;
    status?.scrollIntoView?.({ block: "nearest" });
  }, [latestRun?.id]);
  const [code, setCode] = useState(runnerSpec.starterCode);
  const [draftLoad, setDraftLoad] = useState<"loading" | "ready" | "unavailable">("loading");
  const [isRunning, setIsRunning] = useState(false);
  const [activeRunMode, setActiveRunMode] = useState<CodeRunMode>("run_checks");
  const [activePhaseIndex, setActivePhaseIndex] = useState(0);
  const [runError, setRunError] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  const [focusedLine, setFocusedLine] = useState<number | null>(null);
  const [draftStatus, setDraftStatus] = useState<string | null>(null);
  const editedRef = useRef(false);
  // Generation fence: a delayed older run must not overwrite a newer attempt or
  // land after unmount. Native Code Lab uses request IDs; web uses this counter.
  const runGenerationRef = useRef(0);
  const latestRunRef = useRef(latestRun);
  latestRunRef.current = latestRun;

  useEffect(() => {
    let cancelled = false;
    editedRef.current = false;
    setDraftLoad("loading");
    setRunError(null);
    setCopyStatus(null);

    // Load the durable draft before exposing an editor or any run action.
    // An explicit reset takes precedence over the last executed snapshot.
    setDraftStatus(null);
    void getEditorDraft(draftId)
      .then((state) => {
        if (cancelled || editedRef.current) {
          return;
        }
        setDraftLoad("ready");
        if (state.status === "draft") {
          setCode(state.code);
        } else if (state.status === "reset") {
          // An explicit reset is durable: never resurrect the last executed snapshot.
          setCode(runnerSpec.starterCode);
        } else {
          setCode(latestRunRef.current?.codeSnapshot ?? runnerSpec.starterCode);
        }
      })
      .catch(() => {
        if (!cancelled && !editedRef.current) {
          setDraftLoad("unavailable");
          setDraftStatus("Could not load your draft. Showing the last run or starter instead.");
          setCode(latestRunRef.current?.codeSnapshot ?? runnerSpec.starterCode);
        }
      });

    return () => {
      cancelled = true;
      // Invalidate any in-flight sandbox so a late result cannot update unmounted UI.
      runGenerationRef.current += 1;
    };
  }, [runnerSpec.starterCode, draftId]);

  const invalidateRun = (): void => {
    runGenerationRef.current += 1;
    setIsRunning(false);
    setFocusedLine(null);
    setCopyStatus(null);
    setRunError(null);
  };

  const persistDraft = (nextCode: string): void => {
    editedRef.current = true;
    void saveEditorDraft(draftId, nextCode).then((result) => {
      setDraftStatus(
        result === "saved"
          ? null
          : result === "session_only"
            ? "Draft kept for this session only. Browser storage is unavailable, so it will not survive a reload."
            : "Draft could not be saved on this device. Copy your code before leaving."
      );
    });
  };

  const runCode = async (runMode: CodeRunMode): Promise<void> => {
    const runGeneration = ++runGenerationRef.current;
    const codeSnapshot = code;
    setIsRunning(true);
    setActiveRunMode(runMode);
    setActivePhaseIndex(0);
    setRunError(null);

    try {
      await waitForRunPhase();
      if (runGeneration !== runGenerationRef.current) {
        return;
      }
      setActivePhaseIndex(1);
      const attempt = await runLessonSandbox(runnerSpec, lessonId, codeSnapshot, new Date().toISOString(), runMode);
      if (runGeneration !== runGenerationRef.current) {
        return;
      }
      setActivePhaseIndex(runMode === "run_checks" ? 2 : 1);
      await waitForRunPhase(180);
      if (runGeneration !== runGenerationRef.current) {
        return;
      }
      onRunPassed(redactLearnerAttempt(attempt));
    } catch (caughtError) {
      if (runGeneration !== runGenerationRef.current) {
        return;
      }
      setRunError(caughtError instanceof Error ? caughtError.message : "Unable to run sandbox.");
    } finally {
      if (runGeneration === runGenerationRef.current) {
        setIsRunning(false);
      }
    }
  };

  useImperativeHandle(practiceAction, () => ({
    open(source, replace) {
      if (isSaving || isRunning || (draftLoad !== "ready" && !editedRef.current)) return "busy";
      if (source === code) return "loaded";
      if (!replace && code !== runnerSpec.starterCode) return "conflict";
      invalidateRun();
      setCode(source);
      persistDraft(source);
      return "loaded";
    }
  }));

  useImperativeHandle(footerAction, () => ({
    runChecks() {
      if (!isSaving && !isRunning && draftLoad !== "loading") void runCode("run_checks");
    }
  }));
  useEffect(() => onBusyChange?.(isRunning || draftLoad === "loading"), [onBusyChange, isRunning, draftLoad]);

  // Do not expose a runnable starter for a frame while a different saved
  // program is still loading. Run actions must always see the rendered text.
  if (draftLoad === "loading") return <MutedText accessibilityLiveRegion="polite">Loading your draft…</MutedText>;

  const copyRunOutput = async (): Promise<void> => {
    if (!latestRun) {
      return;
    }

    const copied = await copyTextToClipboard(formatTerminalTranscript(redactLearnerTerminalEvents(latestRun.terminalTranscript)));
    setCopyStatus(copied ? "Learner-safe transcript copied." : "Output is selectable. Long-press the output block to copy it.");
  };
  const copyStdout = async (): Promise<void> => {
    if (!latestRun) {
      return;
    }

    const copied = await copyTextToClipboard(latestRun.stdout);
    setCopyStatus(copied ? "Stdout copied." : "Stdout is selectable in the terminal.");
  };
  const copyStderr = async (): Promise<void> => {
    if (!latestRun) {
      return;
    }

    const copied = await copyTextToClipboard(latestRun.stderr);
    setCopyStatus(copied ? "Stderr copied." : "Stderr is selectable in the terminal.");
  };
  const copyProofSummary = async (): Promise<void> => {
    if (!latestRun) {
      return;
    }

    const copied = await copyTextToClipboard(formatProofSummary(latestRun));
    setCopyStatus(copied ? "Learner-safe check summary copied." : "Check summary is visible below.");
  };

  const learnerLatestRun = latestRun ? redactLearnerAttempt(latestRun) : undefined;
  const learnerAttemptHistory = attemptHistory.map(redactLearnerAttempt);
  // The current editor is only verified when it is byte-for-byte the snapshot
  // that was actually checked. A pass on older text is a historical
  // achievement, not evidence that this draft passes.
  const currentDraftMatchesLastRun = code === learnerLatestRun?.codeSnapshot;
  const restored = Boolean(latestRun?.importedAt);
  const verifiedRun = currentDraftMatchesLastRun && !restored ? learnerLatestRun : undefined;
  const draftUnverified = Boolean(learnerLatestRun) && !currentDraftMatchesLastRun;
  // Durable achievement survives history compaction; the attempt scan covers
  // snapshots that have not (yet) been promoted.
  const historicalPass = !practiceLabel && (historicalAchievement
    || learnerAttemptHistory.some((attempt) => !attempt.importedAt && attempt.runMode === "run_checks" && attempt.passed)
    || (learnerLatestRun?.runMode === "run_checks" && learnerLatestRun.passed));
  const proofCaptured = verifiedRun?.runMode === "run_checks" && verifiedRun.passed;
  const fileRan = verifiedRun?.runMode === "run_file" && verifiedRun.passed;
  const runtimeCapabilities = runtimeCapabilitiesFor(runnerSpec.language);
  const capability = getSandboxCapabilityLabel(runnerSpec.language);
  // Keep the last executed terminal/diagnostics visible after the learner edits.
  // Only the green "Check passed" / verified badges require a byte-matched draft;
  // hiding the failure clue mid-edit made beginners lose the next fix.
  const terminalEvents: TerminalEvent[] = isRunning
    ? buildRunningTerminalEvents(runnerSpec.language, activeRunMode, activePhaseIndex)
    : learnerLatestRun?.terminalTranscript ?? buildRunningTerminalEvents(runnerSpec.language, "run_checks", -1);
  const diagnostics = learnerLatestRun?.diagnostics ?? [];
  const privateVerificationFailed = Boolean(verifiedRun) && diagnostics.some(
    (diagnostic) => diagnostic.id === PRIVATE_VERIFICATION_DIAGNOSTIC_ID
  );
  const scaffoldNotice = isScaffoldStarter(runnerSpec.starterCode) ? scaffoldStarterNotice() : null;
  const failedGradedRun = verifiedRun?.runMode === "run_checks" && !verifiedRun.passed;
  const runState = isRunning
    ? activeRunMode === "run_file"
      ? "Running file"
      : "Running checks"
    : restored && currentDraftMatchesLastRun
      ? "Imported history"
      : proofCaptured
      ? "Check passed"
      : draftUnverified
        ? "Unverified changes"
        : fileRan
          ? "File ran"
          : verifiedRun
            ? privateVerificationFailed
              ? "Private checks need work"
              : "Needs attention"
            : historicalPass
              ? "Passed previously"
              : "Ready to run";

  return (
    <View style={styles.codeLab}>
      <BodyText>{runnerSpec.instructions}</BodyText>
      {draftId !== lessonId ? <PreviousLabDraft key={lessonId} lessonId={lessonId} /> : null}
      <SyntaxHighlightedEditor
        accessibilityLabel={practiceLabel ?? `${runnerSpec.language} code editor`}
        diagnostics={diagnostics}
        focusLine={focusedLine}
        language={runnerSpec.language}
        onChangeText={(nextCode) => {
          invalidateRun();
          setCode(nextCode);
          persistDraft(nextCode);
        }}
        value={code}
      />
      {draftStatus ? <MutedText accessibilityLiveRegion="polite">{draftStatus}</MutedText> : null}
      <Row>
        <ButtonShell
          accessibilityHint="Runs the current file and shows terminal output without completing the Code Lab check."
          disabled={isSaving || isRunning}
          onPress={() => {
            void runCode("run_file");
          }}
          tone="blue"
          variant="secondary"
        >
          {isRunning && activeRunMode === "run_file" ? "Running file" : practiceLabel ? "Run practice file" : "Run file"}
        </ButtonShell>
        {!footerAction ? <ButtonShell
          accessibilityHint={practiceLabel ? "Try your solution without awarding credit." : "Runs the graded lesson checks."}
          disabled={isSaving || isRunning}
          onPress={() => {
            void runCode("run_checks");
          }}
          tone={proofCaptured ? "green" : "blue"}
        >
          {isRunning && activeRunMode === "run_checks" ? "Running checks" : practiceLabel ? "Check practice code" : proofCaptured ? "Run checks again" : "Run checks"}
        </ButtonShell> : null}
        <ButtonShell
          accessibilityHint="Restores the lesson starter code and discards any pending result."
          disabled={isSaving}
          onPress={() => {
            invalidateRun();
            setCode(runnerSpec.starterCode);
            editedRef.current = true;
            // Persist a reset tombstone so a remount does not resurrect the old
            // executed snapshot via `latestRun.codeSnapshot`.
            void resetEditorDraft(draftId).then((result) => {
              setDraftStatus(
                result === "saved"
                  ? null
                  : result === "session_only"
                    ? "Reset applied for this session only; browser storage is unavailable, so it may not survive a reload."
                    : "Reset could not be saved on this device. It applies to this session only."
              );
            });
          }}
          size="compact"
          tone="ink"
          variant="tertiary"
        >
          {practiceLabel ? "Reset practice" : "Reset starter"}
        </ButtonShell>
      </Row>
      {runError ? <MutedText accessibilityRole="alert">{runError}</MutedText> : null}
      <View ref={statusRef} accessibilityLiveRegion="polite" aria-live="polite" style={[styles.statusCard, proofCaptured ? styles.statusPass : verifiedRun && !verifiedRun.passed ? styles.statusFail : null]}>
        <Row>
          <Badge tone={proofCaptured ? "green" : draftUnverified ? "amber" : verifiedRun && !verifiedRun.passed ? "rose" : isRunning ? "amber" : fileRan ? "blue" : "teal"}>{runState}</Badge>
          {historicalPass && !restored && !proofCaptured ? <Badge tone="green">Lesson passed previously</Badge> : null}
          {draftUnverified ? <Badge tone="amber">Current draft unverified</Badge> : null}
          {!practiceLabel && verifiedRun && !isRunning ? <Badge tone={verifiedRun.passed ? "green" : "rose"}>{latestRunBadgeLabel(verifiedRun)}</Badge> : null}
        </Row>
        <MutedText>
          {isRunning
            ? "Running your code offline…"
            : restored
            ? "Restored from a backup. Run checks here to verify this draft."
            : proofCaptured
            ? practiceLabel ? "Practice passed. This exercise leaves your lesson score unchanged." : "Check passed for the code currently in the editor. Save the output when you are ready to add portfolio evidence."
            : practiceLabel && (draftUnverified || fileRan || !verifiedRun)
              ? "Run practice file to inspect output. Check practice code to test your answer."
              : draftUnverified
              ? historicalPass
                ? "This draft has changed since it passed. Run checks to verify the current version; your earlier pass stays on your record."
                : "This draft has changed since the last run. Run checks to verify the current version."
              : fileRan
                ? "The file ran. Run checks when you are ready to validate the answer."
                : verifiedRun
                  ? privateVerificationFailed
                    ? "Visible checks passed, but private verification did not. Re-read the lesson goal and refine the solution without expecting a checklist of hidden cases."
                    : lessonId.endsWith("-first-script-retry")
                      ? "Close the quote after the question mark. Then print Go! on a new line."
                    : lessonId.endsWith("-first-script-repair")
                      ? "Line 1 needs a closing quote before the final parenthesis. Match the opening quote, then run again."
                      : lessonId.endsWith("-first-script-transfer")
                        ? "Check that north comes first and south! ends with an exclamation mark. Print each on its own line."
                        : lessonId === "lesson-python-zero-first-script"
                          ? "Check the spelling and space inside the quotes. Print first run exactly once."
                          : "Read the first error below, make one change and rerun."
                  : historicalPass
                    ? "You passed this lesson previously. Run checks to verify the code currently in the editor."
                    : "Run file to inspect output. Run checks when you are ready to validate the answer."}
        </MutedText>
      </View>
      {afterStatus}
      {scaffoldNotice && !latestRun ? <ScaffoldStarterCard notice={scaffoldNotice} /> : null}
      {restored && !isRunning ? (
        <MutedText>Backup reports a {latestRun?.passed ? "pass" : "failure"}. Output withheld.</MutedText>
      ) : latestRun || isRunning ? <CodeTerminal events={terminalEvents} /> : null}
      {diagnostics.length ? <CodeProblems diagnostics={diagnostics} onSelectLine={setFocusedLine} /> : null}
      <SectionTitle>Visible checks</SectionTitle>
      <MutedText>Private check details stay hidden.</MutedText>
      {runnerSpec.visibleTests.map((test) => (
        <MutedText key={test.id}>{test.name}{formatVisibleTestExpectation(test.expectedOutputIncludes)}</MutedText>
      ))}
      {learnerLatestRun ? (
        <CodeRunResult
          practiceLabel={practiceLabel}
          copyStatus={copyStatus}
          latestRun={learnerLatestRun}
          onCopyOutput={copyRunOutput}
          onCopyProofSummary={copyProofSummary}
          onCopyStderr={copyStderr}
          onCopyStdout={copyStdout}
        />
      ) : null}
      {scaffoldNotice && failedGradedRun ? <ScaffoldStarterCard notice={scaffoldNotice} /> : null}
      {learnerAttemptHistory.length > 1 ? <RunHistory attempts={learnerAttemptHistory.slice(0, 5)} /> : null}
      <Row style={{ flexWrap: "wrap", gap: spacing.xs }}>
        <Badge tone="blue">{runnerSpec.language}</Badge>
        <Badge tone="amber">{runnerSpec.timeoutMs}ms limit</Badge>
        <Badge tone="teal">network off</Badge>
        <Badge tone="ink">{capability.label}</Badge>
      </Row>
      {runtimeCapabilities.beginnerNote ? <MutedText>{runtimeCapabilities.beginnerNote}</MutedText> : null}
      <MutedText>{capability.note}</MutedText>

    </View>
  );
}

const redactedHiddenCheckSummary: HiddenCheckSummary = emptyHiddenCheckSummary();

function redactLearnerAttempt(attempt: CodeRunAttempt): CodeRunAttempt {
  return {
    ...attempt,
    hiddenCheckSummary: redactedHiddenCheckSummary,
    terminalTranscript: redactLearnerTerminalEvents(attempt.terminalTranscript)
  };
}

function redactLearnerTerminalEvents(events: TerminalEvent[]): TerminalEvent[] {
  return events.filter((event) => {
    if (event.type !== "diagnostic") {
      return true;
    }

    return !/^Hidden checks:/i.test(event.message);
  });
}

function waitForRunPhase(defaultDurationMs = 260): Promise<void> {
  return runPhaseDelay(defaultDurationMs);
}

function ScaffoldStarterCard({ notice }: { notice: ScaffoldStarterNotice }): ReactElement {
  return (
    <View accessibilityLabel={notice.title} style={styles.scaffoldNotice}>
      <Row>
        <Badge tone="amber">{notice.title}</Badge>
      </Row>
      <MutedText>{notice.body}</MutedText>
    </View>
  );
}

export function CodeRunResult({
  practiceLabel,
  copyStatus,
  latestRun,
  onCopyOutput,
  onCopyProofSummary,
  onCopyStderr,
  onCopyStdout
}: Pick<CodeLabProps, "latestRun" | "practiceLabel"> & {
  copyStatus?: string | null;
  latestRun: NonNullable<CodeLabProps["latestRun"]>;
  onCopyOutput?: () => void;
  onCopyProofSummary?: () => void;
  onCopyStderr?: () => void;
  onCopyStdout?: () => void;
}): ReactElement {
  return (
    <View style={styles.testResult}>
      <MutedText>{latestRun.importedAt ? "Historical snapshot from a backup." : "Last executed snapshot. It may differ from the code currently in the editor."}</MutedText>
      <Row>
        <Badge tone={latestRun.passed ? "green" : "rose"}>{resultStatusLabel(latestRun)}</Badge>
        <Badge tone="blue">{runtimeLabel(latestRun)}</Badge>
      </Row>
      {onCopyOutput && !latestRun.importedAt ? (
        <Row>
          <ButtonShell
            accessibilityHint="Copies the canonical terminal transcript for this attempt."
            onPress={onCopyOutput}
            size="compact"
            tone="ink"
            variant="secondary"
          >
            {practiceLabel ? "Copy practice transcript" : "Copy transcript"}
          </ButtonShell>
          <ButtonShell
            accessibilityHint="Copies stdout only."
            disabled={!latestRun.stdout}
            onPress={onCopyStdout}
            size="compact"
            tone="blue"
            variant="secondary"
          >
            {practiceLabel ? "Copy practice stdout" : "Copy stdout"}
          </ButtonShell>
          <ButtonShell
            accessibilityHint="Copies stderr only."
            disabled={!latestRun.stderr}
            onPress={onCopyStderr}
            size="compact"
            tone="rose"
            variant="secondary"
          >
            {practiceLabel ? "Copy practice stderr" : "Copy stderr"}
          </ButtonShell>
          {!practiceLabel ? <ButtonShell
            accessibilityHint="Copies a short check summary for evidence review."
            onPress={onCopyProofSummary}
            size="compact"
            tone="green"
            variant="secondary"
          >
            Copy check summary
          </ButtonShell> : null}
        </Row>
      ) : null}
      {copyStatus ? <MutedText>{copyStatus}</MutedText> : null}
    </View>
  );
}

function RunHistory({ attempts }: { attempts: CodeRunAttempt[] }): ReactElement {
  return (
    <View style={styles.testResult}>
      <SectionTitle>Recent attempts</SectionTitle>
      {attempts.map((attempt, index) => (
        <Row key={attempt.id}>
          <Badge tone={attempt.importedAt ? "blue" : attempt.passed ? "green" : "rose"}>{index === 0 ? "latest" : `#${index + 1}`}</Badge>
          <Badge tone={attempt.runMode === "run_checks" ? "amber" : "blue"}>{attempt.runMode === "run_checks" ? "checks" : "file"}</Badge>
          <MutedText>{resultStatusLabel(attempt)} - {runtimeLabel(attempt)}</MutedText>
        </Row>
      ))}
    </View>
  );
}

function isTimeoutRun(latestRun: NonNullable<CodeLabProps["latestRun"]>): boolean {
  return /timed out|timeout|took too long/i.test([
    latestRun.stderr,
    ...latestRun.testResults.map((testResult) => testResult.message)
  ].join("\n"));
}

function resultStatusLabel(latestRun: NonNullable<CodeLabProps["latestRun"]>): string {
  if (latestRun.importedAt) return latestRun.passed ? "imported pass" : "imported failure";
  if (latestRun.runMode === "run_file" && latestRun.passed) {
    return "file ran";
  }

  if (latestRun.passed) {
    return "checks passed";
  }

  return isTimeoutRun(latestRun) ? "timeout" : latestRun.runMode === "run_file" ? "file failed" : "checks failed";
}

function runtimeLabel(latestRun: NonNullable<CodeLabProps["latestRun"]>): string {
  if (isTimeoutRun(latestRun)) {
    return latestRun.runtimeMs > 0 ? `stopped after ${latestRun.runtimeMs}ms` : "timeout";
  }

  return `${latestRun.runtimeMs}ms`;
}

function latestRunBadgeLabel(latestRun: NonNullable<CodeLabProps["latestRun"]>): string {
  return latestRun.runMode === "run_file"
    ? latestRun.passed ? "file ran" : "file failed"
    : `${latestRun.score}% last checks`;
}

function formatProofSummary(latestRun: NonNullable<CodeLabProps["latestRun"]>): string {
  return [
    "Code Lab check summary",
    `command: ${latestRun.command}`,
    `mode: ${latestRun.runMode === "run_checks" ? "checks" : "file run"}`,
    `language: ${latestRun.language}`,
    `result: ${resultStatusLabel(latestRun)}`,
    `runtime: ${latestRun.runtimeMs}ms`,
    latestRun.runMode === "run_checks" ? `visible checks: ${latestRun.testResults.filter((testResult) => testResult.passed).length}/${latestRun.testResults.length} passed` : undefined,
    latestRun.runMode === "run_checks" ? "private check details: redacted" : undefined
  ].filter(Boolean).join("\n\n");
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  const maybeNavigator = globalThis.navigator as ({ clipboard?: { writeText?: (value: string) => Promise<void> } } | undefined);

  if (!maybeNavigator?.clipboard?.writeText) {
    return false;
  }

  try {
    await maybeNavigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export const codeLabStyles = StyleSheet.create({
  codeLab: {
    gap: spacing.sm
  },
  codeBlock: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    color: colors.text,
    fontFamily: "monospace",
    fontSize: 13,
    letterSpacing: 0,
    lineHeight: 19,
    padding: spacing.md
  },
  testResult: {
    borderColor: colors.border,
    borderTopWidth: 1,
    gap: spacing.sm,
    paddingTop: spacing.md
  },
  statusCard: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    gap: spacing.xs,
    padding: spacing.md
  },
  statusPass: {
    backgroundColor: semanticColors.successSoft,
    borderColor: semanticColors.success
  },
  statusFail: {
    backgroundColor: semanticColors.dangerSoft,
    borderColor: semanticColors.danger
  },
  scaffoldNotice: {
    backgroundColor: semanticColors.warningSoft,
    borderColor: semanticColors.warning,
    borderRadius: radius.md,
    borderWidth: 1,
    gap: spacing.xs,
    padding: spacing.md
  }
});

const styles = codeLabStyles;
