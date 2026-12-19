import { labDraftId } from "@/domain/lab-language";
import { PreviousLabDraft } from "@/ui/previous-lab-draft";
import type { ReactElement } from "react";
import { useImperativeHandle, useEffect, useMemo, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { WebView, type WebViewMessageEvent } from "react-native-webview";
import {
  buildRunningTerminalEvents,
  buildTerminalTranscript,
  codeRunCommand,
  CURRENT_SANDBOX_DISCLOSURE_VERSION,
  emptyHiddenCheckSummary,
  formatTerminalTranscript,
  normalizeCodeRunAttempt,
  PRIVATE_VERIFICATION_DIAGNOSTIC_ID,
  runtimeCapabilitiesFor
} from "@/domain/code-run";
import { isScaffoldStarter, scaffoldStarterNotice, type ScaffoldStarterNotice } from "@/domain/starter-expectation";
import type { CodeRunAttempt, CodeRunMode, TerminalEvent } from "@/domain/types";
import { buildProblemDiagnostics } from "@/sandbox/diagnostics";
import { formatPolicyViolationFeedback } from "@/sandbox/feedback";
import {
  createNativeWebViewRunnerHtml,
  NATIVE_ANDROID_SANDBOX_BASE_URL,
  NATIVE_SANDBOX_WEBVIEW_SECURITY_PROPS,
  nativeRunTimeoutMs,
  parseNativeWebViewRunnerMessage,
  validateNativeWebViewResult,
  type NativeWebViewRunnerRequest
} from "@/sandbox/native-webview-runner";
import { canRunNativePythonProof, runNativePythonFile, runNativePythonProof } from "@/sandbox/native-python-proof-runner";
import { validateSandboxSubmission } from "@/sandbox/policy";
import { Badge, BodyText, ButtonShell, MutedText, Row, SectionTitle } from "@/ui/primitives";
import { runPhaseDelay } from "@/ui/run-phase-timing";
import { colors, radius, semanticColors, spacing } from "@/ui/theme";
import { CodeProblems } from "@/ui/code-problems";
import { CodeTerminal } from "@/ui/code-terminal";
import { SyntaxHighlightedEditor } from "@/ui/syntax-highlighted-editor";
import { getEditorDraft, resetEditorDraft, saveEditorDraft } from "@/storage/draft-store";
import type { CodeLabProps } from "@/ui/code-lab.shared";

// The native run-time startup allowance (and the unmeasured-cold-start note)
// lives in `nativeStartupAllowanceMs`, next to the asset paths it protects.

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
  const runGenerationRef = useRef(0);
  const [draftLoad, setDraftLoad] = useState<"loading" | "ready" | "unavailable">("loading");
  const webViewRef = useRef<React.ElementRef<typeof WebView>>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const phaseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeRequestIdRef = useRef<string | null>(null);
  // The full request context, not just the ID: accepted results must match the
  // lesson, language, mode, and exact code snapshot that were sent.
  const activeRequestRef = useRef<(NativeWebViewRunnerRequest & { practice?: (output: string) => void }) | null>(null);
  const editedRef = useRef(false);
  const latestRunRef = useRef(latestRun);
  latestRunRef.current = latestRun;
  const [code, setCode] = useState(runnerSpec.starterCode);
  const nativeCheckReady = canRunNativePythonProof(runnerSpec, code);
  const [isBridgeReady, setIsBridgeReady] = useState(false);
  const [isRuntimeWarm, setIsRuntimeWarm] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [activeRunMode, setActiveRunMode] = useState<CodeRunMode>("run_checks");
  const [activePhaseIndex, setActivePhaseIndex] = useState(0);
  const [runError, setRunError] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  const [focusedLine, setFocusedLine] = useState<number | null>(null);
  const [webViewKey, setWebViewKey] = useState(0);
  const [draftStatus, setDraftStatus] = useState<string | null>(null);
  const runnerHtml = useMemo(() => createNativeWebViewRunnerHtml(), []);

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
          setCode(runnerSpec.starterCode);
        } else {
          setCode(latestRunRef.current?.codeSnapshot ?? runnerSpec.starterCode);
        }
      })
      .catch(() => {
        if (!cancelled && !editedRef.current) {
          setDraftLoad("unavailable");
          setCode(latestRunRef.current?.codeSnapshot ?? runnerSpec.starterCode);
          setDraftStatus("Draft storage is unavailable on this device. Your edit is kept for this session only.");
        }
      });

    return () => {
      cancelled = true;
      runGenerationRef.current += 1;
    };
  }, [runnerSpec.starterCode, draftId]);

  const invalidateRun = (): void => {
    runGenerationRef.current += 1;
    setIsRunning(false);
    setFocusedLine(null);
    setCopyStatus(null);
    setRunError(null);
    if (activeRequestRef.current) {
      activeRequestRef.current.practice?.("Practice stopped because the editor changed.");
      clearRunnerTimeout();
      clearPhaseTimeout();
      setIsBridgeReady(false);
      setIsRuntimeWarm(false);
      setWebViewKey(key => key + 1);
    }
  };

  const persistDraft = (nextCode: string): void => {
    editedRef.current = true;
    void saveEditorDraft(draftId, nextCode).then((result) => {
      setDraftStatus(
        result === "saved"
          ? null
          : result === "session_only"
            ? "Draft kept for this session only. Device storage is unavailable, so it will not survive a restart."
            : "Draft could not be saved on this device. Copy your code before leaving."
      );
    });
  };

  useEffect(() => {
    return () => {
      clearRunnerTimeout();
      clearPhaseTimeout();
    };
  }, []);

  const clearRunnerTimeout = (): void => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    activeRequestIdRef.current = null;
    activeRequestRef.current = null;
  };

  const clearPhaseTimeout = (): void => {
    if (phaseTimeoutRef.current) {
      clearTimeout(phaseTimeoutRef.current);
      phaseTimeoutRef.current = null;
    }
  };

  const buildFailedAttempt = (
    message: string,
    now = new Date().toISOString(),
    runtimeMs = 0,
    runMode: CodeRunMode = activeRunMode,
    codeSnapshot = code
  ): CodeRunAttempt => {
    const command = codeRunCommand(runnerSpec.language, runMode);
    const diagnostics = buildProblemDiagnostics({ language: runnerSpec.language, stderr: message, errorMessage: message });
    const testResults = runMode === "run_checks" ? [
      {
        id: "native-webview-runner",
        name: "Native WebView runner",
        passed: false,
        visible: true,
        message
      }
    ] : [];

    return normalizeCodeRunAttempt({
      id: `code-run-${lessonId}-${now.replace(/[^0-9]/g, "")}`,
      lessonId,
      language: runnerSpec.language,
      runMode,
      sandboxDisclosureVersion: CURRENT_SANDBOX_DISCLOSURE_VERSION,
      command,
      // Bind the snapshot that was actually submitted for this request, not the
      // live editor value (which the learner may have changed during a long boot).
      codeSnapshot,
      stdout: "",
      stderr: message,
      passed: false,
      score: 0,
      runtimeMs,
      testResults,
      hiddenCheckSummary: emptyHiddenCheckSummary(),
      diagnostics,
      terminalTranscript: buildTerminalTranscript({
        command,
        diagnostics,
        hiddenCheckSummary: emptyHiddenCheckSummary(),
        language: runnerSpec.language,
        passed: false,
        runMode,
        runtimeMs,
        stderr: message,
        stdout: "",
        testResults
      }),
      createdAt: now
    });
  };

  const runCode = async (runMode: CodeRunMode): Promise<void> => {
    const generation = ++runGenerationRef.current;
    const now = new Date().toISOString();
    const policyViolations = validateSandboxSubmission(runnerSpec, code);

    setRunError(null);
    setIsRunning(true);
    setActiveRunMode(runMode);
    setActivePhaseIndex(0);
    await waitForRunPhase();
    if (generation !== runGenerationRef.current) return;

    if (policyViolations.length > 0) {
      setActivePhaseIndex(runMode === "run_checks" ? 2 : 1);
      await waitForRunPhase(160);
      if (generation !== runGenerationRef.current) return;
      const command = codeRunCommand(runnerSpec.language, runMode);
      const stderr = policyViolations.map((violation) => formatPolicyViolationFeedback(violation, runnerSpec.language)).join("\n\n");
      const diagnostics = buildProblemDiagnostics({ language: runnerSpec.language, policyViolations });
      const testResults = policyViolations.map((violation) => ({
        id: `policy-${violation.rule}`,
        name: "Sandbox policy",
        passed: false,
        visible: true,
        message: formatPolicyViolationFeedback(violation, runnerSpec.language)
      }));
      const attempt: CodeRunAttempt = {
        ...normalizeCodeRunAttempt({
          id: `code-run-${lessonId}-${now.replace(/[^0-9]/g, "")}`,
          lessonId,
          language: runnerSpec.language,
          runMode,
          sandboxDisclosureVersion: CURRENT_SANDBOX_DISCLOSURE_VERSION,
          command,
          codeSnapshot: code,
          stdout: "",
          stderr,
          passed: false,
          score: 0,
          runtimeMs: 0,
          testResults: runMode === "run_checks" ? testResults : [],
          hiddenCheckSummary: emptyHiddenCheckSummary(),
          diagnostics,
          terminalTranscript: buildTerminalTranscript({
            command,
            diagnostics,
            hiddenCheckSummary: emptyHiddenCheckSummary(),
            language: runnerSpec.language,
            passed: false,
            runMode,
            runtimeMs: 0,
            stderr,
            stdout: "",
            testResults: runMode === "run_checks" ? testResults : []
          }),
          createdAt: now
        })
      };
      onRunPassed(attempt);
      setIsRunning(false);
      return;
    }

    if (nativeCheckReady) {
      setActivePhaseIndex(1);
      try {
        await waitForRunPhase(160);
        if (generation !== runGenerationRef.current) return;
        setActivePhaseIndex(runMode === "run_checks" ? 2 : 1);
        onRunPassed(runMode === "run_file" ? runNativePythonFile(lessonId, code, now) : runNativePythonProof(runnerSpec, lessonId, code, now));
      } finally {
        if (generation === runGenerationRef.current) setIsRunning(false);
      }
      return;
    }

    if (!isBridgeReady || !webViewRef.current) {
      setRunError("Native sandbox is still starting. Try again in a moment.");
      setIsRunning(false);
      return;
    }

    startBridgeRun(runMode, code, now);
  };

  const startBridgeRun = (
    runMode: CodeRunMode, source: string, now: string, practice?: (output: string) => void
  ): void => {
    const nativeTimeoutMs = nativeRunTimeoutMs(runnerSpec.timeoutMs, runnerSpec.language, isRuntimeWarm);
    const requestId = `req-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    activeRequestIdRef.current = requestId;

    const request: NativeWebViewRunnerRequest = {
      requestId,
      lessonId: practice ? `${lessonId}-practice` : lessonId,
      spec: practice
        ? { ...runnerSpec, starterCode: source, visibleTests: [], hiddenTests: [], expectedOutput: [] }
        : runnerSpec,
      code: source,
      now,
      runMode
    };
    // The callback stays on the native side and is bound to this exact request.
    activeRequestRef.current = { ...request, practice };
    const payload = JSON.stringify({ type: "run", request });

    phaseTimeoutRef.current = setTimeout(() => {
      setActivePhaseIndex(1);
      phaseTimeoutRef.current = setTimeout(() => {
        setActivePhaseIndex(runMode === "run_checks" ? 2 : 1);
      }, 420);
    }, 160);
    timeoutRef.current = setTimeout(() => {
      const timedOutRequest = activeRequestRef.current;
      activeRequestIdRef.current = null;
      clearRunnerTimeout();
      clearPhaseTimeout();
      setIsRunning(false);
      setIsBridgeReady(false);
      // The WebView is recreated below, so the runtime is cold again on the new
      // bridge; re-grant the startup allowance for its first run.
      setIsRuntimeWarm(false);
      setWebViewKey((current) => current + 1);
      if (practice) {
        practice(formatNativeTimeoutFeedback(runnerSpec.language, nativeTimeoutMs));
        return;
      }
      onRunPassed(
        buildFailedAttempt(
          formatNativeTimeoutFeedback(runnerSpec.language, nativeTimeoutMs),
          now,
          nativeTimeoutMs,
          runMode,
          timedOutRequest?.code ?? source
        )
      );
    }, nativeTimeoutMs);

    webViewRef.current?.injectJavaScript(
      `window.ProofPathSandbox && window.ProofPathSandbox.run(${JSON.stringify(payload)}); true;`
    );
  };

  const handleRunnerMessage = (event: WebViewMessageEvent): void => {
    const message = parseNativeWebViewRunnerMessage(event.nativeEvent.data);

    if (message?.type === "sandbox-ready") {
      setIsBridgeReady(true);
      // Warm the bundled runtime (the TypeScript compiler is ~9 MB) before the
      // first timed run so the cold parse does not count against the allowance.
      webViewRef.current?.injectJavaScript(
        `window.ProofPathSandbox && window.ProofPathSandbox.preload(${JSON.stringify({ language: runnerSpec.language })}); true;`
      );
      return;
    }

    if (message?.type === "sandbox-warm") {
      // The preload finished, so the runtime no longer needs the cold-start
      // allowance on later runs.
      setIsRuntimeWarm(true);
      return;
    }

    if (message?.type === "sandbox-result") {
      const activeRequest = activeRequestRef.current;
      if (!activeRequest || !activeRequestIdRef.current || message.requestId !== activeRequestIdRef.current) {
        // Discard: no run is currently active, or the result does not match the active run request ID.
        return;
      }

      const attempt = normalizeCodeRunAttempt(message.attempt);
      const integrity = validateNativeWebViewResult(attempt, activeRequest, message.requestId);
      clearRunnerTimeout();
      clearPhaseTimeout();
      setIsRunning(false);

      if (!integrity.ok) {
        // A structurally valid message that does not describe the code we asked
        // the runner to execute must never become proof. Recreate the bridge so
        // a confused runtime cannot keep answering the same request.
        setIsBridgeReady(false);
        setIsRuntimeWarm(false);
        setWebViewKey((current) => current + 1);
        if (activeRequest.practice) {
          activeRequest.practice("Discarded an inconsistent practice result. Run again.");
          return;
        }
        setRunError(`Discarded an inconsistent sandbox result (${integrity.reason}). Run again to produce a verifiable result.`);
        return;
      }

      if (activeRequest.practice) {
        activeRequest.practice([attempt.stdout, attempt.stderr].filter(Boolean).join("\n"));
        return;
      }
      onRunPassed(attempt);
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
    },
    runFile(source, finish) {
      const violations = validateSandboxSubmission(runnerSpec, source);
      if (violations.length > 0) {
        finish(violations.map(v => formatPolicyViolationFeedback(v, runnerSpec.language)).join("\n\n"));
        return;
      }
      // Practice edits can outgrow a beginner lesson's restricted interpreter.
      // Keep the instant path for supported examples and let full Python
      // handle unfamiliar expressions and report real interpreter errors.
      if (canRunNativePythonProof(runnerSpec, source)) {
        const attempt = runNativePythonFile(`${lessonId}-practice`, source);
        if (attempt.passed) {
          finish(attempt.stdout);
          return;
        }
      }
      if (isSaving || isRunning || activeRequestRef.current || !isBridgeReady || !webViewRef.current) {
        finish("The sandbox is busy or starting. Try again in a moment.");
        return;
      }
      setIsRunning(true);
      setActiveRunMode("run_file");
      setActivePhaseIndex(0);
      startBridgeRun("run_file", source, new Date().toISOString(), finish);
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

    const copied = await copyTextToClipboard(formatTerminalTranscript(latestRun.terminalTranscript));
    setCopyStatus(copied ? "Output copied." : "Output is selectable. Long-press the output block to copy it.");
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
    setCopyStatus(copied ? "Check summary copied." : "Check summary is visible below.");
  };

  const learnerAttemptHistory = attemptHistory;
  // Only the exact snapshot that was checked is verified. A previous pass on
  // different text is a historical achievement, not proof for this draft.
  const currentDraftMatchesLastRun = code === latestRun?.codeSnapshot;
  const restored = Boolean(latestRun?.importedAt);
  const verifiedRun = currentDraftMatchesLastRun && !restored ? latestRun : undefined;
  const draftUnverified = Boolean(latestRun) && !currentDraftMatchesLastRun;
  const historicalPass = !practiceLabel && (historicalAchievement
    || learnerAttemptHistory.some((attempt) => !attempt.importedAt && attempt.runMode === "run_checks" && attempt.passed)
    || (latestRun?.runMode === "run_checks" && latestRun.passed));
  const proofCaptured = verifiedRun?.runMode === "run_checks" && verifiedRun.passed;
  const fileRan = verifiedRun?.runMode === "run_file" && verifiedRun.passed;
  const runtimeCapabilities = runtimeCapabilitiesFor(runnerSpec.language);
  // Keep the last executed terminal/diagnostics visible after the learner edits.
  // Only verified badges require a byte-matched draft; failure clues must survive.
  const terminalEvents: TerminalEvent[] = isRunning
    ? buildRunningTerminalEvents(runnerSpec.language, activeRunMode, activePhaseIndex)
    : latestRun?.terminalTranscript ?? buildRunningTerminalEvents(runnerSpec.language, "run_checks", -1);
  const diagnostics = latestRun?.diagnostics ?? [];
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
              : isBridgeReady
                ? "Ready to run"
                : "Starting runner";

  return (
    <View style={styles.codeLab}>
      <WebView
        ref={webViewRef}
        {...NATIVE_SANDBOX_WEBVIEW_SECURITY_PROPS}
        cacheEnabled={false}
        incognito
        javaScriptCanOpenWindowsAutomatically={false}
        javaScriptEnabled
        key={webViewKey}
        mixedContentMode="never"
        onError={() => {
          setIsBridgeReady(false);
          setIsRuntimeWarm(false);
          setRunError("Native sandbox WebView failed to load.");
        }}
        onMessage={handleRunnerMessage}
        originWhitelist={["*"]}
        setSupportMultipleWindows={false}
        allowFileAccess
        source={{ html: runnerHtml, baseUrl: NATIVE_ANDROID_SANDBOX_BASE_URL }}
        style={styles.runnerFrame}
      />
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
            // Persist a reset tombstone so a remount or app restart does not
            // resurrect the last executed snapshot.
            void resetEditorDraft(draftId).then((result) => {
              setDraftStatus(
                result === "saved"
                  ? null
                  : result === "session_only"
                    ? "Reset applied for this session only; device storage is unavailable, so it may not survive a restart."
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
      <View accessibilityLiveRegion="polite" aria-live="polite" style={[styles.statusCard, proofCaptured ? styles.statusPass : verifiedRun && !verifiedRun.passed ? styles.statusFail : null]}>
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
      {runnerSpec.visibleTests.map((test) => (
        <MutedText key={test.id}>{test.name}{formatVisibleTestExpectation(test.expectedOutputIncludes)}</MutedText>
      ))}
      {latestRun ? (
        <CodeRunResult
          practiceLabel={practiceLabel}
          copyStatus={copyStatus}
          latestRun={latestRun}
          onCopyOutput={copyRunOutput}
          onCopyProofSummary={copyProofSummary}
          onCopyStderr={copyStderr}
          onCopyStdout={copyStdout}
        />
      ) : null}
      {scaffoldNotice && failedGradedRun ? <ScaffoldStarterCard notice={scaffoldNotice} /> : null}
      {attemptHistory.length > 1 ? <RunHistory attempts={attemptHistory.slice(0, 5)} /> : null}
      <Row>
        <Badge tone="blue">{runnerSpec.language}</Badge>
        <Badge tone="amber">{runnerSpec.timeoutMs}ms limit</Badge>
        <Badge tone="teal">network off</Badge>
        {runnerSpec.language === "typescript" ? <Badge tone="ink">{runtimeCapabilities.workflowLabel}</Badge> : null}
        <Badge tone={nativeCheckReady || isBridgeReady ? "green" : "amber"}>
          {nativeCheckReady ? "native check ready" : isBridgeReady ? "native ready" : "native starting"}
        </Badge>
      </Row>
      {runtimeCapabilities.beginnerNote ? <MutedText>{runtimeCapabilities.beginnerNote}</MutedText> : null}

    </View>
  );
}

function waitForRunPhase(durationMs = 260): Promise<void> {
  return runPhaseDelay(durationMs);
}

function formatNativeTimeoutFeedback(language: CodeLabProps["runnerSpec"]["language"], timeoutMs: number): string {
  const runtimeName = language === "python" ? "Python" : language === "sql" ? "SQL" : "sandbox";

  return [
    `The native ${runtimeName} sandbox did not return a result within ${timeoutMs}ms.`,
    language === "python" || language === "sql"
      ? "On the first offline run, the lesson runtime may still be starting. Try once more; later runs should be faster."
      : "The code may be waiting or repeating longer than this lesson allows.",
    "If it keeps happening, remove input(), infinite loops, recursion, or repeated work that continues after the answer is already known."
  ].join("\n");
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

function CodeRunResult({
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

export function formatProofSummary(latestRun: NonNullable<CodeLabProps["latestRun"]>): string {
  return [
    `command: ${latestRun.command}`,
    `mode: ${latestRun.runMode}`,
    `language: ${latestRun.language}`,
    `result: ${latestRun.passed ? "passed" : "failed"}`,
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

const styles = StyleSheet.create({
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
  runnerFrame: {
    height: 1,
    left: -10,
    opacity: 0.01,
    position: "absolute",
    top: -10,
    width: 1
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
