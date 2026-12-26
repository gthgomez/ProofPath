import { rehearsals } from "@/content/python/rehearsals";
import { PythonRehearsal } from "@/ui/python-rehearsal";
import { Coach, IndependentPractice } from "@/ui/python-coach";
import { PythonTrace } from "@/components/PythonTrace";
import { introductions } from "@/content/python/teaching";
import { currentLabAttempt, needsFreshProof } from "@/domain/lab-language";
import { Link, Redirect, router, useLocalSearchParams } from "expo-router";
import type { ReactElement } from "react";
import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, useWindowDimensions, Platform, StyleSheet, Text, TextInput, View } from "react-native";
import { contentPack } from "@/content/seed";
import { findLesson } from "@/domain/content";
import { CodeLab } from "@/ui/code-lab";
import type { PracticeAction } from "@/ui/code-lab.shared";
import { ConceptCapsuleList } from "@/ui/concept-capsule";
import { CodeWalkthrough } from "@/ui/code-walkthrough";
import { GuidedEditList } from "@/ui/guided-edit-list";
import { ErrorClinic } from "@/ui/error-clinic";
import { CodeLabBridge } from "@/ui/code-lab-bridge";
import { Badge, BodyText, ButtonShell, MutedText, Panel, ProgressBar, Row, Screen, SectionTitle, StickyActionBar, SubPanel } from "@/ui/primitives";
import { useOnboardingGate } from "@/ui/onboarding-guard";
import { useProgress } from "@/state/progress-provider";
import { colors, radius, spacing } from "@/ui/theme";
import { preloadSandbox, runLessonSandbox } from "@/sandbox/runner";
import { deriveLessonWorkflow, type LessonWorkflowStep, STEPS } from "@/domain/lesson-workflow";
import { firstScriptRepair, firstScriptRetry, firstScriptTransfer } from "@/content/python/first-script-practice";
import type { CodeRunAttempt } from "@/domain/types";
import { getContentForRole } from "@/domain/role-routing";
import { getCurrentQuizAttempt, getMissionProofChecklist, getMissionSupportedLessonIds, isLessonSatisfied } from "@/domain/progress";

const beginnerPythonSupportLessonIds = new Set([
  "lesson-python-values",
  "lesson-python-collections",
  "lesson-python-decisions",
  "lesson-python-loops",
  "lesson-python-foundation-capstone",
  "lesson-python-strings-cleanup",
  "lesson-python-functions"
]);

export default function LessonDetailScreen(): ReactElement {
  const { lessonId, resume } = useLocalSearchParams<{ lessonId: string; resume?: string }>();
  const lessonIdValue = typeof lessonId === "string" ? lessonId : "";
  const { progress } = useProgress();
  // Never apply a pending practice copy, answer, or result to another lesson or restore.
  return <Lesson key={lessonIdValue + ":" + (progress.restoreTransactionId ?? "")} lessonId={lessonIdValue} resume={resume} />;
}

function Lesson({ lessonId, resume }: { lessonId: string; resume?: string }): ReactElement {
  const opensBeginnerPythonSupport = beginnerPythonSupportLessonIds.has(lessonId);
  const lesson = findLesson(contentPack, lessonId);
  const { isCheckingOnboarding, needsOnboarding } = useOnboardingGate();
  const { isSaving, progress, recordCodeRun, submitQuiz } = useProgress();
  const [selectedChoiceIndexes, setSelectedChoiceIndexes] = useState<number[]>([]);
  const [showConceptNotes, setShowConceptNotes] = useState(opensBeginnerPythonSupport);
  const [showCommonMistakes, setShowCommonMistakes] = useState(false);
  const [showFluencyReps, setShowFluencyReps] = useState(opensBeginnerPythonSupport);
  const [currentStep, setCurrentStep] = useState<LessonWorkflowStep>(resume === "lab" ? "apply" : "understand");
  const [visitedSteps, setVisitedSteps] = useState<LessonWorkflowStep[]>(["understand"]);
  const [practiceOutputs, setPracticeOutputs] = useState<Record<string, { output: string; running: boolean }>>({});
  const [practiceCodes, setPracticeCodes] = useState<Record<string, string>>({});
  const practiceAction = useRef<PracticeAction>(null);
  const copyChoices = useRef<View>(null);
  const [copyState, setCopyState] = useState<"conflict" | "busy" | null>(null);

  const pilot = lessonId === "lesson-python-zero-first-script";
  const [prediction, setPrediction] = useState<number | null>(null);
  const [labBusy, setLabBusy] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [showRequirements, setShowRequirements] = useState(false);
  const [showTransfer, setShowTransfer] = useState(false);
  const checkAction = useRef<{ runChecks(): void }>(null);
  const firstUnanswered = useRef<Text>(null);
  const { width, height, fontScale } = useWindowDimensions();
  const compactLab = currentStep === "apply" && width >= 610 && height <= 500 && fontScale < 1.4;
  const split = width >= 1140 && fontScale < 1.5;
  const practiceRequests = useRef<Record<string, number>>({});

  useEffect(() => {
    if (currentStep !== "checkpoint") return;
    if (Platform.OS !== "web") {
      AccessibilityInfo.announceForAccessibility("Checkpoint");
      return;
    }
    const frame = requestAnimationFrame(() => {
      const prompt = firstUnanswered.current as unknown as HTMLElement | null;
      prompt?.focus({ preventScroll: true });
      prompt?.scrollIntoView?.({ block: "nearest" });
    });
    return () => cancelAnimationFrame(frame);
  }, [currentStep, retrying]);

  useEffect(() => {
    if (currentStep !== "experiment") setCopyState(null);
  }, [currentStep]);

  useEffect(() => {
    if (copyState !== "conflict" || Platform.OS !== "web") return;
    const panel = copyChoices.current as unknown as HTMLElement | null;
    panel?.querySelector<HTMLElement>('button, [role="button"]')?.focus({ preventScroll: true });
    panel?.scrollIntoView?.({ block: "nearest" });
  }, [copyState]);

  const editPractice = (key: string, text: string) => {
    practiceRequests.current[key] = (practiceRequests.current[key] ?? 0) + 1;
    setPracticeOutputs(previous => {
      const next = { ...previous };
      delete next[key];
      return next;
    });
    if (key === "main") setCopyState(null);
    setPracticeCodes(previous => ({ ...previous, [key]: text }));
  };

  const openInLab = (replace: boolean) => {
    const result = practiceAction.current?.open(practiceCodes.main ?? "", replace) ?? "busy";
    if (result === "loaded") setCurrentStep("apply");
    else setCopyState(result);
  };

  const handleRunPractice = async (key: string, code: string) => {
    if (!lesson?.workshop.miniProject.runnerSpec) return;
    const runnerSpec = lesson.workshop.miniProject.runnerSpec;
    const request = (practiceRequests.current[key] ?? 0) + 1;
    practiceRequests.current[key] = request;
    const finish = (output: string): void => {
      if (request !== practiceRequests.current[key]) return;
      setPracticeOutputs((prev) => ({
        ...prev,
        [key]: { output: output || "(No output printed)", running: false }
      }));
    };
    setPracticeOutputs((prev) => ({ ...prev, [key]: { output: "Executing code in sandbox...", running: true } }));

    // Keep even WebView-only practice in Experiment. Only an explicit copy
    // can move text into the graded editor.
    if (Platform.OS !== "web") {
      if (practiceAction.current?.runFile) practiceAction.current.runFile(code, finish);
      else finish("The sandbox is starting. Try again in a moment.");
      return;
    }

    try {
      const attempt = await runLessonSandbox(
        {
          language: runnerSpec.language,
          instructions: "",
          starterCode: code,
          setupCode: runnerSpec.setupCode ?? "",
          visibleTests: [],
          hiddenTests: [],
          expectedOutput: [],
          timeoutMs: 5000,
          allowNetwork: false
        },
        `${lesson.id}-practice-${key}`,
        code,
        new Date().toISOString(),
        "run_file"
      );
      finish(attempt.stdout + (attempt.stderr ? "\n" + attempt.stderr : ""));
    } catch (err) {
      finish(String(err));
    }
  };

  useEffect(() => {
    setShowConceptNotes(opensBeginnerPythonSupport);
    setShowFluencyReps(opensBeginnerPythonSupport);
    setVisitedSteps(["understand"]);
    if (lesson?.workshop.miniProject.runnerSpec.language) {
      preloadSandbox(lesson.workshop.miniProject.runnerSpec.language);
    }
  }, [lessonId, opensBeginnerPythonSupport, lesson?.workshop.miniProject.runnerSpec.language]);

  useEffect(() => {
    if (!lesson) return;
    const initialCodes: Record<string, string> = {
      main: lesson.workshop.practice.starterCode,
    };
    lesson.workshop.practiceReps?.forEach((practiceRep, repIndex) => {
      initialCodes[`rep-${repIndex}`] = practiceRep.starterCode;
    });
    setPracticeCodes(initialCodes);
  }, [lesson]);

  // Hook order must be stable: this effect previously sat after the early
  // returns below, so the hook count changed when native SQLite hydration
  // finished and React could throw "rendered more hooks than during the
  // previous render". Keep every hook above the conditional returns.
  useEffect(() => {
    setVisitedSteps((prev) => (prev.includes(currentStep) ? prev : [...prev, currentStep]));
  }, [currentStep]);

  if (isCheckingOnboarding) {
    return (
      <Screen eyebrow="Path setup" title="Loading lesson">
        <Panel accessibilityLabel="Loading lesson" accessibilityState={{ busy: true }}>
          <SectionTitle>Reading local profile</SectionTitle>
          <MutedText>Checking SQLite before opening the lesson.</MutedText>
        </Panel>
      </Screen>
    );
  }

  if (needsOnboarding && lessonId !== "lesson-python-zero-first-script" && lessonId !== "lesson-python-zero-files-folders") {
    return <Redirect href="/onboarding" />;
  }

  if (!lesson) {
    return (
      <Screen eyebrow="Lesson" title="Lesson not found">
        <Panel>
          <BodyText>The requested lesson is not in the local content pack.</BodyText>
        </Panel>
      </Screen>
    );
  }

  const quiz = contentPack.quizzes.find((candidate) => candidate.id === lesson.quizId);
  const lessonDone = progress.completedLessonIds.includes(lesson.id);
  const miniProjectDone = progress.completedLessonMiniProjectIds.includes(lesson.id);
  const quizDone = quiz ? progress.completedQuizIds.includes(quiz.id) : false;
  const lessonProgressPercent = (miniProjectDone ? 50 : 0) + (quizDone ? 50 : 0);
  const prior = quiz ? progress.quizAttempts.find(attempt => attempt.quizId === quiz.id) : undefined;
  const latestQuizAttempt = quiz && !retrying ? getCurrentQuizAttempt(progress, quiz) : undefined;
  const firstMissed = pilot && latestQuizAttempt
    ? quiz?.questions.find((question, index) => latestQuizAttempt.selectedChoiceIndexes[index] !== question.correctChoiceIndex)
    : undefined;
  const firstOpen = quiz?.questions.findIndex((_, i) => selectedChoiceIndexes[i] === undefined);
  const opening = lesson.id.startsWith("lesson-python-") ? introductions[lesson.id.slice("lesson-python-".length)] : undefined;
  const rehearsal = opening ? rehearsals[lesson.id.slice("lesson-python-".length)] : undefined;
  const lessonCodeRunHistory = progress.codeRunAttempts.filter((attempt) => attempt.lessonId === lesson.id && currentLabAttempt(attempt));
  const latestCodeRun = lessonCodeRunHistory[0];
  const latestPassingCheckRun = lessonCodeRunHistory.find((attempt) => (
    attempt.lessonId === lesson.id
    && !attempt.importedAt
    && attempt.runMode === "run_checks"
    && attempt.passed
  ));
  const historicalOnly = lessonDone && needsFreshProof(lesson.id) && !latestPassingCheckRun;
  // Auto-captured Code Lab proofs have ids prefixed `evidence-proof-`; a saved
  // portfolio artifact is a separate, learner-authored evidence record.
  const portfolioEvidenceSaved = progress.evidenceItems.some((item) => (
    item.linkedLessonId === lesson.id && !item.id.startsWith("evidence-proof-")
  ));
  const autoProofRecorded = progress.evidenceItems.some((item) => (
    !item.importedAt && item.linkedLessonId === lesson.id && item.id.startsWith("evidence-proof-")
    && (!needsFreshProof(lesson.id) || (item.proofArtifact && currentLabAttempt(item.proofArtifact)))
  ));
  const allQuestionsAnswered = quiz ? quiz.questions.every((_, index) => selectedChoiceIndexes[index] !== undefined) : false;
  const answeredCount = quiz ? quiz.questions.filter((_, index) => selectedChoiceIndexes[index] !== undefined).length : 0;
  const moduleItem = contentPack.modules.find((candidate) => candidate.id === lesson.moduleId);
  const moduleLessonIds = moduleItem?.lessonIds ?? [];
  const lessonPosition = moduleLessonIds.indexOf(lesson.id);
  const nextLessonId = lessonPosition >= 0
    ? moduleLessonIds.slice(lessonPosition + 1).find(id => !isLessonSatisfied(progress, id)) : undefined;
  const previousLessonId = lessonPosition > 0
    ? moduleLessonIds.slice(0, lessonPosition).find(id => !isLessonSatisfied(progress, id)) : undefined;
  const previousLesson = previousLessonId ? findLesson(contentPack, previousLessonId) : undefined;
  const hasUnfinishedPrerequisites = Boolean(previousLessonId);
  const prerequisite = opening && lesson.curriculum?.requires.length
    ? moduleLessonIds.slice(0, Math.max(lessonPosition, 0)).reverse()
        .map(id => findLesson(contentPack, id))
        .find(item => item?.curriculum?.teaches.some(concept => lesson.curriculum?.requires.includes(concept)))
    : undefined;
  const fluencyRepTone = opensBeginnerPythonSupport ? "green" : "teal";
  const fluencyRepLabel = opensBeginnerPythonSupport ? "guided reps" : "optional reps";

  // A sample lesson runs before a career path is chosen. The lesson is fully
  // playable, so we surface an explanation and route the terminal action to
  // path setup rather than a redirect the learner did not ask for.
  const isPreview = needsOnboarding;

  const workflow = deriveLessonWorkflow({
    currentStep,
    visitedSteps,
    experimentAttempted: Object.keys(practiceOutputs).length > 0,
    miniProjectDone,
    quizDone,
    lessonDone,
    hasQuiz: !!quiz,
    nextLessonId,
    allQuestionsAnswered,
    portfolioEvidenceSaved,
    previewMode: isPreview
  });

  const handleStickyPress = () => {
    const cta = workflow.cta;
    if (cta.disabled) return;

    if (cta.action === "navigate") {
      setCurrentStep(cta.targetStep);
    } else if (cta.action === "submit-quiz") {
      if (quiz) {
        setRetrying(false);
        submitQuiz(quiz, selectedChoiceIndexes);
      }
    } else if (cta.action === "choose-path") {
      router.push("/onboarding");
    } else if (cta.action === "next-lesson") {
      router.push({ pathname: "/lesson/[lessonId]", params: { lessonId: cta.lessonId } });
      setCurrentStep("understand");
    } else if (cta.action === "module-complete") {
      router.push("/path");
    }
  };

  const transfer = latestPassingCheckRun && pilot ? (
    <>
      <ButtonShell variant="secondary" accessibilityState={{ expanded: showTransfer }}
        onPress={() => setShowTransfer(value => !value)}>
        {showTransfer ? "Close transfer challenge" : "Try a two-line challenge"}
      </ButtonShell>
      {showTransfer ? <PracticeLab id="transfer" /> : null}
    </>
  ) : null;
  const pendingCheck = currentStep === "apply" && !miniProjectDone;
  const reviewing = currentStep === "checkpoint" && !!latestQuizAttempt;
  const beginRetry = () => {
    setSelectedChoiceIndexes([]);
    setRetrying(true);
  };

  // In landscape, keep navigation beside the title so the starter is visible
  // above the fixed run action, without shrinking the five touch targets.
  const stepper = (
    <Panel style={[styles.tabContainer, compactLab && styles.compactTabs]}>
      <Row style={styles.tabRow}>
        {STEPS.map((step, idx) => {
          const isCompleted = workflow.completedSteps.includes(step);
          const isCurrent = workflow.currentStep === step;
          const isUnlocked = workflow.unlockedSteps.includes(step);
          const stepNum = idx + 1;
          const stepLabel = step === "apply" ? "Code Lab" : step.charAt(0).toUpperCase() + step.slice(1);

          return (
            <ButtonShell
              key={step}
              disabled={!isUnlocked}
              onPress={() => setCurrentStep(step)}
              selected={isCurrent}
              size="compact"
              style={styles.tabButton}
              tone={isCurrent ? "blue" : isCompleted ? "green" : "ink"}
              variant={isCurrent ? "primary" : "secondary"}
              accessibilityLabel={`${stepLabel} step`}
              accessibilityHint={isUnlocked ? `Go to step ${stepNum}: ${stepLabel}` : `Step ${stepNum} is locked.`}
            >
              {isCompleted ? "✓" : stepNum}
            </ButtonShell>
          );
        })}
      </Row>
    </Panel>
  );

  return (
    <Screen
      action={compactLab ? stepper : undefined}
      wide={currentStep === "apply"}
      resetKey={`${lesson.id}-${currentStep}-${reviewing}`}
      stickyAction={(
        <StickyActionBar accessibilityLabel="Persistent lesson action">
          {currentStep === "experiment" && copyState === "conflict" ? (
            <ButtonShell variant="secondary" onPress={() => setCopyState(null)}>Return to practice</ButtonShell>
          ) : pendingCheck ? (
            <ButtonShell disabled={labBusy || isSaving} onPress={() => checkAction.current?.runChecks()}>
              {labBusy ? "Running…" : "Run checks"}
            </ButtonShell>
          ) : currentStep === "checkpoint" && !latestQuizAttempt ? (
            <ButtonShell
              disabled={isSaving || !allQuestionsAnswered}
              accessibilityHint="Answer every question before submitting."
              onPress={() => {
                if (!quiz) return;
                setRetrying(false);
                submitQuiz(quiz, selectedChoiceIndexes);
              }}
            >
              Submit checkpoint
            </ButtonShell>
          ) : reviewing && !quizDone ? (
            <ButtonShell onPress={beginRetry}>Try again</ButtonShell>
          ) : (
            <ButtonShell
              disabled={workflow.cta.disabled || isSaving}
              onPress={handleStickyPress}
              tone={workflow.cta.tone}
              variant={workflow.cta.disabled ? "secondary" : "primary"}
            >
              {workflow.cta.label}
            </ButtonShell>
          )}
        </StickyActionBar>
      )}
      title={lesson.title}
    >
      {compactLab ? null : stepper}

      <Text accessibilityLiveRegion="polite" style={styles.stepTitle}>
        Step {workflow.stepIndex + 1} of 5: {currentStep === "apply" ? "CODE LAB" : currentStep.toUpperCase()}
      </Text>

      {/* Understand Step Content */}
      {currentStep === "understand" && (
        <Panel>
          <Row>
            <Badge tone="teal">{lesson.estimatedMinutes} min</Badge>
            <Badge>{lesson.workshop.language}</Badge>
            {historicalOnly ? <Badge tone="amber">Earlier achievement · Python check pending</Badge> : lessonDone ? <Badge tone="green">Lesson complete</Badge> : null}
          </Row>
          <SectionTitle>{lesson.workshop.objective}</SectionTitle>
          {pilot ? (
            <>
              <BodyText>A script runs from top to bottom. Here, print sends a greeting to the terminal.</BodyText>
              <Text selectable style={styles.codeBlock}>print("hello")</Text>
              <MutedText>Output</MutedText>
              <Text selectable style={styles.codeBlock}>hello</Text>
              <BodyText>The quotes tell Python where the message starts and ends.</BodyText>
            </>
          ) : (
            <>
              {opening && lesson.curriculum?.level !== 0 ? <BodyText>{opening}</BodyText> : null}
              <BodyText>{lesson.bodyMarkdown}</BodyText>
              <Text selectable style={styles.codeBlock}>{lesson.workshop.workedExample.replace(/```\w*\n?/g, "")}</Text>
            </>
          )}
          <PythonTrace lessonId={lesson.id} />
          {isPreview ? (
            <MutedText>You are previewing a sample lesson</MutedText>
          ) : hasUnfinishedPrerequisites && previousLesson ? (
            <Link href={{ pathname: "/lesson/[lessonId]", params: { lessonId: previousLesson.id } }} asChild>
              <ButtonShell variant="tertiary">Review first · {previousLesson.title}</ButtonShell>
            </Link>
          ) : null}
          <ButtonShell
            variant="tertiary"
            accessibilityState={{ expanded: showConceptNotes }}
            onPress={() => setShowConceptNotes(value => !value)}
          >
            {showConceptNotes ? "Hide concept notes" : "Why this works"}
          </ButtonShell>
          {showConceptNotes ? (
            <>
              {lesson.depth ? <ConceptCapsuleList capsules={lesson.depth.conceptCapsules} /> : null}
              <BodyText>{lesson.workshop.whyItMatters}</BodyText>
              <BodyText>{lesson.workshop.coreConcept}</BodyText>
              <BodyText>{lesson.workshop.guidedExercise}</BodyText>
              <MutedText>{lesson.workshop.missionConnection}</MutedText>
              {lesson.workshop.prerequisites.map(item => <MutedText key={item}>• {item}</MutedText>)}
            </>
          ) : null}
          {opening && <Coach lesson={lesson} instructor />}
        </Panel>
      )}

      {/* Experiment Step Content */}
      {currentStep === "experiment" && (
        <Panel>
          {pilot ? (
            <>
              <SectionTitle>What will appear in the terminal?</SectionTitle>
              <Text style={styles.codeBlock}>print("lake")</Text>
              <Row>
                {["lake", '"lake"', "print"].map((answer, index) => (
                  <ButtonShell key={answer} selected={prediction === index} variant={prediction === index ? "primary" : "secondary"} onPress={() => setPrediction(index)}>
                    {answer}
                  </ButtonShell>
                ))}
              </Row>
              {prediction !== null ? (
                <BodyText accessibilityLiveRegion="polite">
                  {prediction === 0 ? "Exactly. Only the text inside the quotes appears." :
                    prediction === 1 ? "The quotes delimit the message. Python prints just lake." :
                    "print is the instruction. Its argument, lake, is the message."}
                </BodyText>
              ) : null}
              <PracticeLab id="repair" />
            </>
          ) : null}
          <SectionTitle>Try the example</SectionTitle>
          <BodyText>Predict the result, edit one line and compare the output.</BodyText>
          <MutedText>Ungraded practice. Running a file leaves your Code Lab draft untouched.</MutedText>
          <TextInput
            multiline autoCapitalize="none" autoCorrect={false}
            accessibilityLabel="Practice code editor"
            style={[styles.codeBlock, styles.practiceInput]}
            value={practiceCodes.main ?? ""}
            onChangeText={(text) => editPractice("main", text)}
          />
          {copyState !== "conflict" ? <Row>
            <ButtonShell disabled={practiceOutputs.main?.running} onPress={() => handleRunPractice("main", practiceCodes.main ?? lesson.workshop.practice.starterCode)} variant="secondary">
              {practiceOutputs.main?.running ? "Running..." : "Run starter code"}
            </ButtonShell>
            <ButtonShell variant="tertiary" disabled={labBusy} onPress={() => openInLab(false)}>
              Open this code in Code Lab
            </ButtonShell>
          </Row> : null}
          {copyState === "conflict" ? (
            <View ref={copyChoices}>
              <SubPanel>
                <BodyText accessibilityRole="alert">Replacing your Code Lab draft will discard existing edits.</BodyText>
                <ButtonShell onPress={() => setCurrentStep("apply")}>Keep my draft</ButtonShell>
                <ButtonShell variant="secondary" disabled={labBusy} onPress={() => openInLab(true)}>Replace draft with practice</ButtonShell>
              </SubPanel>
            </View>
          ) : copyState === "busy" ? (
            <MutedText accessibilityRole="alert">Your draft is unavailable. Try again or open Code Lab to check your work.</MutedText>
          ) : null}
          {opening && <Coach lesson={lesson} previous={prerequisite ?? previousLesson} />}
          {practiceOutputs.main?.output ? (
            <View accessibilityLiveRegion="polite">
              <SectionTitle>Starter output</SectionTitle>
              <Text selectable style={styles.codeBlock}>{practiceOutputs.main.output}</Text>
              <MutedText>{lesson.workshop.practice.checkYourAnswer}</MutedText>
            </View>
          ) : null}
          <ButtonShell variant="tertiary" onPress={() => setShowCommonMistakes(value => !value)} accessibilityState={{ expanded: showCommonMistakes }}>
            {showCommonMistakes ? "Hide tips" : "Walk through the code"}
          </ButtonShell>
          {showCommonMistakes ? (
            <>
              {lesson.depth ? (
                <>
                  <CodeWalkthrough notes={lesson.depth.codeWalkthrough} />
                  <GuidedEditList steps={lesson.depth.guidedEdits} />
                  <ErrorClinic clinicItems={lesson.depth.errorClinic} />
                </>
              ) : null}
              <Text selectable style={styles.codeBlock}>{lesson.workshop.practice.expectedOutput}</Text>
              {lesson.workshop.commonMistakes.map(item => <MutedText key={item}>{item}</MutedText>)}
            </>
          ) : null}

          {opening && <IndependentPractice lessonId={lesson.id} />}
          {lesson.workshop.practiceReps && lesson.workshop.practiceReps.length > 0 ? (
            <SubPanel style={styles.repsPanel}>
              <Row>
                <Badge tone={fluencyRepTone}>{fluencyRepLabel}</Badge>
              </Row>
              <SectionTitle>Fluency reps</SectionTitle>
              <BodyText>
                {opensBeginnerPythonSupport
                  ? "Do these small variations before the checkpoint so the syntax becomes familiar instead of one copied answer."
                  : "Do these small variations when you want more confidence before the checkpoint."}
              </BodyText>
              <ButtonShell
                accessibilityHint={showFluencyReps ? "Hides fluency reps." : "Shows fluency reps."}
                accessibilityState={{ expanded: showFluencyReps }}
                onPress={() => setShowFluencyReps((current) => !current)}
                size="compact"
                tone="ink"
                variant="tertiary"
              >
                {showFluencyReps ? "Hide reps" : `Show ${lesson.workshop.practiceReps.length} reps`}
              </ButtonShell>
              {showFluencyReps ? lesson.workshop.practiceReps.map((practiceRep, repIndex) => {
                const repKey = `rep-${repIndex}`;
                return (
                  <View key={`${lesson.id}-practice-rep-${repIndex}`} style={styles.repBlock}>
                    <Row>
                      <Badge tone="teal">rep {repIndex + 1}</Badge>
                      <Badge tone="blue">same idea, new data</Badge>
                    </Row>
                    <SectionTitle>Starter code</SectionTitle>
                    <TextInput
                      multiline
                      autoCapitalize="none"
                      autoCorrect={false}
                      style={[styles.codeBlock, styles.practiceInput]}
                      value={practiceCodes[repKey] ?? ""}
                      accessibilityLabel={`Rep ${repIndex + 1} code editor`}
                      onChangeText={(text) => editPractice(repKey, text)}
                    />
                    
                    {/* Run example button */}
                    <ButtonShell
                      accessibilityHint={`Runs fluency rep ${repIndex + 1} starter code in the sandbox.`}
                      disabled={practiceOutputs[repKey]?.running}
                      onPress={() => handleRunPractice(repKey, practiceCodes[repKey] ?? practiceRep.starterCode)}
                      size="compact"
                      tone="teal"
                      variant="secondary"
                      style={{ alignSelf: "flex-start", marginVertical: spacing.xs }}
                    >
                      {practiceOutputs[repKey]?.running ? "Running..." : `▶ Run rep ${repIndex + 1} code`}
                    </ButtonShell>
                    {practiceOutputs[repKey]?.output ? (
                      <View accessibilityLiveRegion="polite">
                        <SectionTitle>Rep output</SectionTitle>
                        <Text style={styles.codeBlock}>{practiceOutputs[repKey].output}</Text>
                      </View>
                    ) : null}
                    
                    <SectionTitle>Expected output</SectionTitle>
                    <Text selectable style={styles.codeBlock}>{practiceRep.expectedOutput}</Text>
                    <SectionTitle>Check your answer</SectionTitle>
                    <BodyText>{practiceRep.checkYourAnswer}</BodyText>
                  </View>
                );
              }) : null}
            </SubPanel>
          ) : null}


        </Panel>
      )}

      {/* Keep the graded editor mounted when stepping back. */}
      <View style={{ display: currentStep === "apply" ? "flex" : "none", flexDirection: split ? "row" : "column", gap: spacing.md }}>
        <Panel style={split ? { flex: 1, minWidth: 0 } : undefined}>
          <CodeLab
            afterStatus={!split ? transfer : null}
            attemptHistory={lessonCodeRunHistory}
            practiceAction={practiceAction}
            footerAction={pendingCheck ? checkAction : undefined}
            onBusyChange={setLabBusy}
            historicalAchievement={(progress.durableLessonMiniProjectIds ?? []).includes(lesson.id)}
            isSaving={isSaving}
            latestRun={latestCodeRun}
            lessonId={lesson.id}
            onRunPassed={recordCodeRun}
            runnerSpec={lesson.workshop.miniProject.runnerSpec}
          />
        </Panel>
        <Panel style={split ? { width: 340, alignSelf: "flex-start" } : undefined}>
          <SectionTitle>{lesson.workshop.miniProject.title}</SectionTitle>
          <BodyText>{lesson.workshop.miniProject.goal}</BodyText>
          {latestPassingCheckRun ? (
            <>
              <MutedText>Local check saved · {new Date(latestPassingCheckRun.createdAt).toLocaleDateString()}</MutedText>
              {split ? transfer : null}
              {!isPreview ? (
                <Link href={{ pathname: "/evidence", params: { lessonId: lesson.id, prefill: "codelab" } }} asChild>
                  <ButtonShell variant="tertiary">Add evidence now</ButtonShell>
                </Link>
              ) : null}
            </>
          ) : null}
          <ButtonShell variant="tertiary" onPress={() => setShowGuide(value => !value)} accessibilityState={{ expanded: showGuide }}>
            {showGuide ? "Hide guide" : "Show a hint"}
          </ButtonShell>
          {showGuide ? (
            <>
              {lesson.depth ? <CodeLabBridge bridge={lesson.depth.codeLabBridge} /> : null}
              {lesson.workshop.miniProject.steps.map(item => <MutedText key={item}>{item}</MutedText>)}
              <MutedText>{lesson.workshop.testingFocus}</MutedText>
              <MutedText>{lesson.workshop.miniProject.expectedEvidence}</MutedText>
            </>
          ) : null}
        </Panel>
      </View>

      {currentStep === "checkpoint" && (
        <View style={{ gap: spacing.md }}>
          {/* Quiz (Checkpoints) */}
          {quiz ? (
            <Panel>
              <Row>
                <Badge tone="blue">Checkpoint</Badge>
                <Badge tone="blue">{quizDone && !latestQuizAttempt?.passed ? "Passed previously" : `${quiz.passingScore}% target`}</Badge>
                {latestQuizAttempt ? <Badge tone={latestQuizAttempt.passed ? "green" : "rose"}>{latestQuizAttempt.score}% last</Badge> : null}
                {!latestQuizAttempt ? <Badge tone="blue">{answeredCount}/{quiz.questions.length} answered</Badge> : null}
              </Row>
              <SectionTitle>After coding: {quiz.title}</SectionTitle>
              {prior && !latestQuizAttempt && !retrying ? (
                <MutedText>{prior.importedAt ? "Imported history" : "Earlier version"} · {prior.score}% recorded. These questions start fresh.</MutedText>
              ) : null}
              {latestQuizAttempt ? (
                <View accessibilityLiveRegion="polite" style={styles.statusBlock}>
                  <SectionTitle>{latestQuizAttempt.passed ? "Checkpoint passed" : "Checkpoint needs review"}</SectionTitle>
                  <BodyText>
                    {latestQuizAttempt.passed
                      ? "Your latest attempt passed. You can still retry to strengthen recall before building."
                      : "Review the marked explanations, revisit Step 1, then submit another attempt."}
                  </BodyText>
                  {quizDone ? <ButtonShell onPress={beginRetry} variant="secondary">Start a fresh attempt</ButtonShell> : null}
                </View>
              ) : null}
              {firstMissed ? (
                <View style={styles.questionBlock}>
                  <SectionTitle>Use the feedback</SectionTitle>
                  <BodyText>{firstMissed.explanation}</BodyText>
                  <PracticeLab id="retry" />
                </View>
              ) : null}
              {quiz.questions.map((question, questionIndex) => (
                <View key={question.id} style={styles.questionBlock}>
                  <Row>
                    <Badge tone="teal">Question {questionIndex + 1}/{quiz.questions.length}</Badge>
                    {latestQuizAttempt ? (
                      <Badge tone={latestQuizAttempt.selectedChoiceIndexes[questionIndex] === question.correctChoiceIndex ? "green" : "rose"}>
                        {latestQuizAttempt.selectedChoiceIndexes[questionIndex] === question.correctChoiceIndex ? "correct" : "review"}
                      </Badge>
                    ) : null}
                  </Row>
                  <Text ref={!latestQuizAttempt && questionIndex === firstOpen ? firstUnanswered : undefined}
                    {...(Platform.OS === "web" ? { tabIndex: -1 } : {})} style={styles.prompt}>
                    {question.prompt.replace(/```\w*\n?/g, "").trim()}
                  </Text>
                  {question.choices.map((choice, choiceIndex) => {
                    const submittedChoiceIndex = latestQuizAttempt?.selectedChoiceIndexes[questionIndex];
                    const selected = (selectedChoiceIndexes[questionIndex] ?? submittedChoiceIndex) === choiceIndex;
                    const submittedCorrect = latestQuizAttempt && choiceIndex === question.correctChoiceIndex;
                    const submittedWrongSelection = latestQuizAttempt && submittedChoiceIndex === choiceIndex && choiceIndex !== question.correctChoiceIndex;
                    const tone = submittedCorrect ? "green" : submittedWrongSelection ? "rose" : selected ? "ink" : "blue";

                    return (
                      <ButtonShell
                        accessibilityHint={`Selects answer ${choiceIndex + 1} for question ${questionIndex + 1}.`}
                        accessibilityLabel={choice}
                        key={choice}
                        disabled={Boolean(latestQuizAttempt)}
                        variant={selected || submittedCorrect ? "primary" : "secondary"}
                        onPress={() => {
                          setSelectedChoiceIndexes((currentSelections) => {
                            const nextSelections = [...currentSelections];
                            nextSelections[questionIndex] = choiceIndex;
                            return nextSelections;
                          });
                        }}
                        selected={selected}
                        tone={tone}
                      >
                        {choice}
                      </ButtonShell>
                    );
                  })}
                  {latestQuizAttempt ? (
                    <MutedText>
                      {latestQuizAttempt.selectedChoiceIndexes[questionIndex] === question.correctChoiceIndex ? "Why this works: " : "Review: "}
                      {question.explanation}
                    </MutedText>
                  ) : null}
                </View>
              ))}
            </Panel>
          ) : null}
          {reviewing ? (
            <Panel>
              <ProgressBar label="Lesson progress" value={lessonProgressPercent} />
              <SectionTitle>Recall without the answer choices</SectionTitle>
              {lesson.workshop.recallCards.map(card => <BodyText key={card.id}>{card.prompt}</BodyText>)}
              {lesson.workshop.misconceptionChecks.map(item => <MutedText key={item.checkPrompt}>{item.checkPrompt}</MutedText>)}
            </Panel>
          ) : null}
        </View>
      )}

      {/* Evidence Step Content */}
      {currentStep === "evidence" && (() => {
        const role = getContentForRole(contentPack, progress.profile.roleTargetId);
        const linkedMission = role.projectMissions.find(mission =>
          getMissionSupportedLessonIds(mission, role.lessons, role).includes(lesson.id));
        const checklist = linkedMission ? getMissionProofChecklist(progress, linkedMission) : [];

        return (
          <Panel>
            <Row style={{ flexWrap: "wrap", gap: spacing.xs }}>
              <Badge tone="blue">Step 5</Badge>
              <Badge tone={historicalOnly ? "amber" : lessonDone ? "green" : "blue"}>{historicalOnly ? "Earlier achievement · Python check pending" : lessonDone ? "Lesson achievement complete" : "Lesson in progress"}</Badge>
              <Badge tone={portfolioEvidenceSaved ? "green" : "amber"}>
                {portfolioEvidenceSaved
                  ? "Portfolio evidence saved"
                  : autoProofRecorded
                    ? "Code Lab proof recorded — portfolio artifact not saved"
                    : "Portfolio evidence not saved"}
              </Badge>
            </Row>
            {rehearsal && <PythonRehearsal key={lesson.id} id={lesson.id + "-rehearsal"} task={rehearsal} />}
            <SectionTitle>Explain your work</SectionTitle>
            <BodyText>{lesson.workshop.reflectionPrompt}</BodyText>
            <MutedText>Describe the first mistake, what you changed and how you checked the repair.</MutedText>
            {isPreview ? (
              <ButtonShell
                accessibilityHint="Opens career path setup. Portfolio evidence needs a chosen path."
                onPress={() => router.push("/onboarding")}
                variant="secondary"
                style={{ marginVertical: spacing.sm }}
              >
                Choose a career path to save portfolio evidence
              </ButtonShell>
            ) : (
              <Link href={{ pathname: "/evidence", params: { lessonId: lesson.id, prefill: "codelab" } }} asChild>
                <ButtonShell accessibilityHint="Add your own explanation of a saved Code Lab run." variant="secondary" style={{ marginVertical: spacing.sm }}>
                  Go to Evidence Screen
                </ButtonShell>
              </Link>
            )}

            {!isPreview && linkedMission ? (
              <>
                <SectionTitle>Apply it in Build</SectionTitle>
                <BodyText>{linkedMission.title}</BodyText>
                <Link href={{ pathname: "/mission/[missionId]", params: { missionId: linkedMission.id } }} asChild>
                  <ButtonShell variant="secondary">Open project requirements</ButtonShell>
                </Link>
              </>
            ) : null}
            <ButtonShell variant="tertiary" accessibilityState={{ expanded: showRequirements }}
              onPress={() => setShowRequirements(value => !value)}>
              {showRequirements ? "Hide evidence guide" : "Show evidence guide"}
            </ButtonShell>
            {showRequirements ? (
              <SubPanel>
                <BodyText>{lesson.desktopTask}</BodyText>
                <MutedText>{lesson.evidencePrompt}</MutedText>
                {checklist.map(item => <MutedText key={item.id}>{item.complete ? "Done" : "Needed"} · {item.label}</MutedText>)}
              </SubPanel>
            ) : null}
          </Panel>
        );
      })()}
    </Screen>
  );
}

const practiceLabs = {
  repair: { title: "Fix a broken message", editor: "Repair code editor", spec: firstScriptRepair },
  transfer: { title: "Write your own two-line sign", editor: "Transfer code editor", spec: firstScriptTransfer },
  retry: { title: "Fix one line, write another", editor: "Retry code editor", spec: firstScriptRetry }
};

function PracticeLab({ id }: { id: keyof typeof practiceLabs }): ReactElement {
  const [last, setLast] = useState<CodeRunAttempt>();
  const practice = practiceLabs[id];
  return (
    <View style={{ gap: spacing.sm }}>
      <SectionTitle>{practice.title}</SectionTitle>
      <MutedText>Ungraded practice · Your draft stays on this device.</MutedText>
      <CodeLab
        lessonId={`lesson-python-zero-first-script-${id}`}
        practiceLabel={practice.editor}
        runnerSpec={practice.spec}
        latestRun={last}
        onRunPassed={setLast}
        isSaving={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  prompt: { color: colors.ink, fontSize: 16, lineHeight: 24, fontWeight: "600" },
  tabContainer: {
    padding: spacing.xs,
    marginBottom: spacing.xs
  },
  compactTabs: { width: 268, marginBottom: 0 },
  tabRow: {
    justifyContent: "space-between",
    gap: 4,
    width: "100%"
  },
  tabButton: {
    flex: 1,
    paddingHorizontal: 0,
    minWidth: 48,
    minHeight: 48
  },
  metaPanel: {
    paddingVertical: spacing.sm,
    gap: spacing.xs,
    marginBottom: spacing.xs
  },
  badgeRow: {
    gap: spacing.xs,
    marginVertical: spacing.xs
  },
  questionBlock: {
    borderColor: colors.border,
    borderTopWidth: 1,
    gap: spacing.sm,
    paddingTop: spacing.md,
    marginVertical: spacing.xs
  },
  practiceBlock: {
    gap: spacing.xs,
    marginVertical: spacing.xs
  },
  disclosureBlock: {
    gap: spacing.sm,
    marginTop: spacing.sm
  },
  repsPanel: {
    marginTop: spacing.md
  },
  repBlock: {
    borderColor: colors.border,
    borderTopWidth: 1,
    gap: spacing.xs,
    paddingTop: spacing.md,
    marginTop: spacing.md
  },
  statusBlock: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    gap: spacing.xs,
    padding: spacing.md,
    marginVertical: spacing.sm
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
    padding: spacing.md,
    marginVertical: spacing.xs
  },
  practiceInput: {
    minHeight: 100,
    textAlignVertical: "top"
  },
  stepTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: colors.text,
    textAlign: "center"
  },
  navRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: spacing.md,
    width: "100%"
  },
  navButton: {
    flex: 1,
    marginHorizontal: spacing.xs,
    minHeight: 48
  },
  navButtonPlaceholder: {
    flex: 1,
    marginHorizontal: spacing.xs
  }
});
