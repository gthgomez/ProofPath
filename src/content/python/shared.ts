import type { CurriculumMetadata, Difficulty, Lesson, LessonMiniProject, LessonMiniProjectTester, LessonMisconceptionCheck, LessonPracticeBlock, LessonRecallCard, LessonRunnerSpec, LessonWorkshop, MissionEvidenceRequirements, Quiz, QuizQuestion, RunnerLanguage } from "@/domain/types";

export const foundationEvidence: MissionEvidenceRequirements = {
  repoUrl: true,
  commitHash: false,
  passingVerifierOutput: true,
  readmeStatus: "basic",
  artifactOrDeployment: false,
  reflection: true
};

export const noviceEvidence: MissionEvidenceRequirements = {
  repoUrl: false,
  commitHash: false,
  passingVerifierOutput: true,
  readmeStatus: "missing",
  artifactOrDeployment: false,
  reflection: true
};

export const portfolioEvidence: MissionEvidenceRequirements = {
  repoUrl: true,
  commitHash: true,
  passingVerifierOutput: true,
  readmeStatus: "complete",
  artifactOrDeployment: true,
  reflection: true
};

export type LessonMiniProjectInput = Omit<LessonMiniProject, "tester" | "runnerSpec"> & {
  tester?: Partial<LessonMiniProjectTester>;
  runnerSpec?: Partial<LessonRunnerSpec> & Pick<LessonRunnerSpec, "language" | "starterCode" | "visibleTests">;
};

export function defaultRunnerSpec(
  language: RunnerLanguage,
  starterCode: string,
  instructions: string,
  visibleTestCode: string,
  expectedOutput: string[] = ["passed"]
): LessonRunnerSpec {
  return {
    language,
    instructions,
    starterCode,
    visibleTests: [
      {
        id: "visible-check",
        name: "Visible lesson check",
        code: visibleTestCode,
        expectedOutputIncludes: expectedOutput
      }
    ],
    hiddenTests: [],
    expectedOutput,
    timeoutMs: 4000,
    memoryLimitMb: 128,
    allowNetwork: false
  };
}

export function miniProjectWithTester(miniProject: LessonMiniProjectInput): LessonMiniProject {
  const defaultTester: LessonMiniProjectTester = {
    codeLabel: "Code or artifact",
    outputLabel: "Terminal output or check result",
    requiredCodeIncludes: [],
    requiredOutputIncludes: ["passed"],
    forbiddenOutputIncludes: ["traceback", "exception", "syntaxerror", "error:", "failed"],
    successMessage: "Mini-project check passed. The lesson can count this hands-on work.",
    failureMessage: "The tester needs code or notes plus clean check output before this can be marked done."
  };

  return {
    ...miniProject,
    runnerSpec: miniProject.runnerSpec ? {
      instructions: miniProject.runnerSpec.instructions ?? miniProject.goal,
      setupCode: miniProject.runnerSpec.setupCode,
      language: miniProject.runnerSpec.language,
      starterCode: miniProject.runnerSpec.starterCode,
      visibleTests: miniProject.runnerSpec.visibleTests,
      hiddenTests: miniProject.runnerSpec.hiddenTests ?? [],
      expectedOutput: miniProject.runnerSpec.expectedOutput ?? miniProject.tester?.requiredOutputIncludes ?? defaultTester.requiredOutputIncludes,
      timeoutMs: miniProject.runnerSpec.timeoutMs ?? 4000,
      memoryLimitMb: miniProject.runnerSpec.memoryLimitMb ?? 128,
      allowNetwork: false
    } : defaultRunnerSpec("javascript", "// Write your proof function here.", miniProject.goal, "console.log('passed')"),
    tester: {
      ...defaultTester,
      ...miniProject.tester,
      requiredCodeIncludes: miniProject.tester?.requiredCodeIncludes ?? defaultTester.requiredCodeIncludes,
      requiredOutputIncludes: miniProject.tester?.requiredOutputIncludes ?? defaultTester.requiredOutputIncludes,
      forbiddenOutputIncludes: miniProject.tester?.forbiddenOutputIncludes ?? defaultTester.forbiddenOutputIncludes
    }
  };
}

export function lowerFirst(value: string): string {
  return value.length === 0 ? value : `${value[0]?.toLowerCase()}${value.slice(1)}`;
}

export function professorSynopsis(synopsis: string, objective: string, projectGoal: string): string {
  return `Start here: ${synopsis} By the end, you will be able to ${lowerFirst(objective)} You will practice it by making this small result: ${lowerFirst(projectGoal)}`;
}

export function professorTestingFocus(testingFocus: string): string {
  return `What the check confirms: ${testingFocus} If the sandbox prints passed, that means the app confirmed the result; it is usually not a word you type yourself.`;
}

export function professorCoreConcept(coreConcept: string): string {
  return `Mental model: ${coreConcept}`;
}

export function professorGuidedExercise(guidedExercise: string): string {
  return `First do this: ${lowerFirst(guidedExercise)} Work one line at a time, run the code, then compare the result with the expected output.`;
}

export function professorReflectionPrompt(reflectionPrompt: string): string {
  return `${reflectionPrompt} A strong answer names the decision you made, the evidence you used, and one remaining uncertainty.`;
}

export function retentionSlug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48) || "lesson";
}

export function lessonRecallCards(objective: string, coreConcept: string, guidedExercise: string, missionConnection: string): LessonRecallCard[] {
  const slug = retentionSlug(objective);

  return [
    {
      id: `${slug}-explain`,
      type: "explain",
      prompt: `Explain the lesson idea without opening the notes: ${lowerFirst(objective)}`,
      answerHint: coreConcept
    },
    {
      id: `${slug}-debug`,
      type: "debug",
      prompt: `Name one mistake that would make this practice fail, then say how you would notice it: ${lowerFirst(guidedExercise)}`,
      answerHint: "Look for the wrong output, missing value, skipped branch, or unchecked failure case before changing more code."
    },
    {
      id: `${slug}-transfer`,
      type: "transfer",
      prompt: "Where does this idea show up in the larger project or portfolio mission?",
      answerHint: missionConnection
    }
  ];
}

export function lessonMisconceptionChecks(
  commonMistakes: string[],
  /** Optional map from mistake text to custom repair guidance. If omitted, generates a mistake-specific repair. */
  customRepairs?: Record<string, string>
): LessonMisconceptionCheck[] {
  return commonMistakes.slice(0, 2).map((mistake) => ({
    mistake,
    repair: customRepairs?.[mistake]
      ?? `The mistake is: ${lowerFirst(mistake)}. Fix it, re-run the smallest check, and confirm the output changes as expected.`,
    checkPrompt: `How would you catch this mistake before claiming the lesson is done: ${lowerFirst(mistake)}?`
  }));
}

export function workshop(
  objective: string,
  whyItMatters: string,
  coreConcept: string,
  workedExample: string,
  guidedExercise: string,
  missionConnection: string,
  reflectionPrompt: string,
  commonMistakes = ["Skipping the failure case", "Recording completion without check output"],
  customRepairs?: Record<string, string>,
  beginnerContext: Pick<LessonWorkshop, "language" | "tools" | "synopsis" | "prerequisites" | "testingFocus"> & { codeShape?: string } = {
    language: "Career skill",
    tools: ["ProofPath"],
    synopsis: objective,
    prerequisites: ["No prior setup required beyond opening this lesson."],
    testingFocus: "You will test the idea with a small task and a short evidence note."
  },
  practice: LessonPracticeBlock = {
    starterCode: "Start with the smallest example from the guided exercise.",
    expectedOutput: "A result you can inspect without guessing.",
    checkYourAnswer: "Compare your result with the expected output, then explain one thing you would test next."
  },
  miniProject: LessonMiniProjectInput = {
    title: "Lesson practice slice",
    goal: "Turn the lesson idea into one small artifact you can inspect.",
    steps: ["Build the smallest working version", "Run one lesson check or manual check", "Write what the result confirms"],
    deliverables: ["Working result", "Check result", "Short reflection"],
    verifierCommand: "Run the smallest command or check that confirms the result works.",
    expectedEvidence: "A note with the result path, check output, and one limitation.",
    projectConnection: "This mini project is a small rehearsal for the larger portfolio mission."
  },
  practiceReps: LessonPracticeBlock[] = []
): LessonWorkshop {
  const completedMiniProject = miniProjectWithTester(miniProject);

  return {
    ...beginnerContext,
    synopsis: professorSynopsis(beginnerContext.synopsis, objective, completedMiniProject.goal),
    testingFocus: professorTestingFocus(beginnerContext.testingFocus),
    codeShape: beginnerContext.codeShape,
    practice,
    practiceReps,
    miniProject: completedMiniProject,
    objective,
    whyItMatters,
    coreConcept: professorCoreConcept(coreConcept),
    workedExample,
    commonMistakes,
    misconceptionChecks: lessonMisconceptionChecks(commonMistakes, customRepairs),
    recallCards: lessonRecallCards(objective, coreConcept, guidedExercise, missionConnection),
    guidedExercise: professorGuidedExercise(guidedExercise),
    missionConnection,
    reflectionPrompt: professorReflectionPrompt(reflectionPrompt)
  };
}

export interface ProofLessonInput {
  id: string;
  moduleId: string;
  slug: string;
  title: string;
  summary: string;
  bodyMarkdown: string;
  estimatedMinutes: number;
  difficulty: Difficulty;
  skillIds: string[];
  quizId: string;
  desktopTask: string;
  evidencePrompt: string;
  language: string;
  tools: string[];
  synopsis: string;
  prerequisites: string[];
  testingFocus: string;
  objective: string;
  whyItMatters: string;
  coreConcept: string;
  workedExample: string;
  guidedExercise: string;
  missionConnection: string;
  reflectionPrompt: string;
  practiceStarter: string;
  practiceExpected: string;
  practiceCheck: string;
  practiceReps?: LessonPracticeBlock[];
  miniTitle: string;
  miniGoal: string;
  miniSteps: string[];
  miniDeliverables: string[];
  verifierCommand: string;
  expectedEvidence: string;
  projectConnection: string;
  requiredCodeIncludes: string[];
  requiredOutputIncludes: string[];
  /** Optional override for the tester's forbidden output terms. Falls back to the shared default list when omitted. */
  forbiddenOutputIncludes?: string[];
  runnerLanguage?: RunnerLanguage;
  runnerStarterCode: string;
  runnerTestCode: string;
  /**
   * Optional privileged schema/seed SQL for SQL lessons. Runs directly against
   * SQLite before the learner query (like the inline SQL lessons' setupCode) and
   * is only permitted for lessons on the validator's setupCode allow-list.
   */
  runnerSetupCode?: string;
  /** Exact whole-line expectations for the visible check (conceptual identification activities). */
  runnerExpectedExactLines?: string[];
  runnerExpectedExact?: string;
  /** When true, the visible check requires exactly runnerExpectedExactLines and no extra rows. */
  runnerExpectedExactSet?: boolean;
  hiddenTests?: any[]; // optional hidden tests override
  curriculum?: CurriculumMetadata;
  codeShape?: string;
  /** Optional map from mistake text to custom repair guidance for misconception checks */
  customRepairs?: Record<string, string>;
  /** Lesson-specific misconceptions for the misconception checks (defaults to two generic proof-hygiene mistakes). */
  commonMistakes?: string[];
}

export function proofLesson(input: ProofLessonInput): Lesson {
  const baseLesson: Lesson = {
    id: input.id,
    moduleId: input.moduleId,
    slug: input.slug,
    title: input.title,
    summary: input.summary,
    bodyMarkdown: input.bodyMarkdown,
    estimatedMinutes: input.estimatedMinutes,
    difficulty: input.difficulty,
    skillIds: input.skillIds,
    quizId: input.quizId,
    desktopTask: input.desktopTask,
    evidencePrompt: input.evidencePrompt,
    curriculum: input.curriculum,
    workshop: workshop(
      input.objective,
      input.whyItMatters,
      input.coreConcept,
      input.workedExample,
      input.guidedExercise,
      input.missionConnection,
      input.reflectionPrompt,
      input.commonMistakes ?? ["Skipping the negative case", "Claiming completion without check output"],
      input.customRepairs,
      {
        language: input.language,
        tools: input.tools,
        synopsis: input.synopsis,
        prerequisites: input.prerequisites,
        testingFocus: `${input.testingFocus} This test keeps the result tied to observable behavior.`,
        codeShape: input.codeShape
      },
      {
        starterCode: input.practiceStarter,
        expectedOutput: input.practiceExpected,
        checkYourAnswer: input.practiceCheck
      },
      {
        title: input.miniTitle,
        goal: input.miniGoal,
        steps: input.miniSteps,
        deliverables: input.miniDeliverables,
        verifierCommand: input.verifierCommand,
        expectedEvidence: input.expectedEvidence,
        projectConnection: input.projectConnection,
        tester: {
          codeLabel: "Paste your project note or code",
          outputLabel: "Paste check output",
          requiredCodeIncludes: input.requiredCodeIncludes,
          requiredOutputIncludes: input.requiredOutputIncludes,
          forbiddenOutputIncludes: input.forbiddenOutputIncludes,
          successMessage: `${input.title} check passed.`,
          failureMessage: "The tester needs the required fields plus clean check output."
        },
        runnerSpec: {
          language: input.runnerLanguage ?? "javascript",
          starterCode: input.runnerStarterCode,
          setupCode: input.runnerSetupCode,
          visibleTests: [
            {
              id: `${input.slug}-visible-check`,
              name: `${input.title} visible check`,
              code: input.runnerTestCode,
              expectedOutputIncludes: input.requiredOutputIncludes,
              expectedOutputExactLines: input.runnerExpectedExactLines,
              expectedOutputExact: input.runnerExpectedExact,
              expectedOutputExactSet: input.runnerExpectedExactSet
            }
          ],
          hiddenTests: input.hiddenTests ?? [],
          expectedOutput: input.requiredOutputIncludes
        }
      },
      input.practiceReps
    )
  };
  return baseLesson;
}

/**
 * Avalanche finalizer (murmur3 fmix32). Quiz seeds within one quiz differ only
 * in a trailing character ("-cp-1/2/3", "-cr-1..5"), which leaves near-identical
 * DJB2 states; without a mixing step the derived permutations collapse onto a
 * single position. This bijection spreads each state over the full 32-bit range.
 */
function avalancheMix32(value: number): number {
  let h = value >>> 0;
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

/**
 * Deterministic shuffle keyed to a seed string. The same seed always produces
 * the same permutation, so quiz choice order is stable across reruns but varies
 * between different quiz IDs (preventing answer position bias).
 */
export function deterministicShuffle<T>(array: T[], seed: string): T[] {
  // DJB2 hash: convert seed string into a 32-bit state, then avalanche-mix it
  let state = 5381;
  for (let i = 0; i < seed.length; i++) {
    state = ((state << 5) + state + seed.charCodeAt(i)) >>> 0;
  }
  state = avalancheMix32(state ^ 0x7feb352d);
  // Fisher-Yates shuffle driven by an xorshift32 generator. Index selection
  // uses a multiply-shift (high 32 bits of state * n) instead of a modulo, so
  // low-entropy bits never decide the swap position — the previous LCG +
  // modulo combination collapsed 3-element permutations onto one swap index
  // and forced the correct answer toward a single position.
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    state ^= state << 13;
    state >>>= 0;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    const j = Math.floor((state * (i + 1)) / 4294967296);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Lower a quiz's passingScore so a learner can miss one question. Scoring is
 * Math.round((correct / total) * 100), so an n-question quiz capped at
 * floor(((n - 1) / n) * 100) still passes with one miss. This never raises the
 * bar; it only lowers a threshold that a one-miss attempt could not reach.
 */
export function normalizeQuizPassingScore(quiz: Quiz): Quiz {
  const n = quiz.questions.length;
  if (n <= 1) return quiz;
  const allowed = Math.floor(((n - 1) / n) * 100);
  return { ...quiz, passingScore: Math.min(quiz.passingScore, allowed) };
}

/**
 * Balance the correct-answer position across an assembled quiz. Independent
 * per-question shuffling cannot guarantee per-quiz balance for small question
 * counts, so this pass assigns each question a target slot drawn from a round
 * robin of the minimum choice count and deterministically shuffles those slots.
 * The choice set and which choice is correct are preserved; only the order and
 * the stored correct index change.
 */
export function balanceQuizChoices(quiz: Quiz): Quiz {
  const questions = quiz.questions;
  const n = questions.length;
  if (n <= 1) return quiz;
  const k = Math.min(...questions.map((q) => q.choices.length));
  if (k <= 1) return quiz;
  const slots = Array.from({ length: n }, (_, i) => i % k);
  const shuffledSlots = deterministicShuffle(slots, `${quiz.id}-balance`);
  const balanced = questions.map((question, i) => {
    const target = shuffledSlots[i];
    const choices = [...question.choices];
    const correct = choices[question.correctChoiceIndex];
    const others = choices.filter((_, index) => index !== question.correctChoiceIndex);
    const rebuilt: string[] = [];
    let cursor = 0;
    for (let position = 0; position < choices.length; position++) {
      if (position === target) rebuilt.push(correct);
      else rebuilt.push(others[cursor++]);
    }
    return { ...question, choices: rebuilt, correctChoiceIndex: target };
  });
  return { ...quiz, questions: balanced };
}

/**
 * Detect snippets that are terminal transcripts or shell/path fragments rather
 * than Python code (for example "$ python hello.py" or a bare workspace path).
 * A "modified version" question is meaningless for those, so the caller drops
 * it instead of mutating text that was never a runnable program.
 */
function isShellOrPathFragment(snippet: string): boolean {
  const firstLine = snippet.split("\n", 1)[0] ?? "";
  return /^\s*\$/.test(firstLine)
    || /^\/[\w.-]+\//.test(firstLine)
    || /^\s*(python|pip|source|mkdir|cd|ls|export)\s+[-\w./]/.test(firstLine);
}

/**
 * Detect unterminated string literals or unmatched (), [], or {} in a snippet.
 * Prepending a valid print to a snippet with unbalanced delimiters leaves the
 * program a SyntaxError, so the "modified version" question would present a
 * false marked answer and must be dropped instead.
 */
function hasUnbalancedDelimiters(code: string): boolean {
  const stack: string[] = [];
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < code.length; i++) {
    const ch = code[i];
    if (ch === "\\") { i++; continue; }
    if (ch === "'" && !inDouble) { inSingle = !inSingle; continue; }
    if (ch === '"' && !inSingle) { inDouble = !inDouble; continue; }
    if (inSingle || inDouble) continue;
    if (ch === "(" || ch === "[" || ch === "{") stack.push(ch);
    else if (ch === ")" || ch === "]" || ch === "}") stack.pop();
  }
  return inSingle || inDouble || stack.length > 0;
}

/**
 * Build the "modified version" snippet for the output-prediction question.
 * Prepends a well-formed top-level print so the modified program is always
 * syntactically valid and always observably different (an extra first output
 * line) — even when the original snippet ends in an error or never finishes.
 * Returns null when the snippet cannot be safely mutated (it is a shell/path
 * fragment or starts indented, so no mutation can produce a genuinely
 * different, valid program), in which case the caller drops the question
 * instead of shipping a snippet that is identical in behavior.
 */
function buildModifiedSnippet(codeSnippet: string): string | null {
  const firstLine = codeSnippet.split("\n", 1)[0] ?? "";
  if (/^\s/.test(firstLine) || isShellOrPathFragment(codeSnippet) || hasUnbalancedDelimiters(codeSnippet)) {
    return null;
  }
  return `print("modified version")\n${codeSnippet}`;
}

/**
 * Generate a quiz with code-reading, scenario, and output-prediction questions.
 * Choices are shuffled deterministically per question ID so correct answer
 * position varies between lessons while remaining stable across reruns.
 */
export function codeReadingQuiz(
  id: string,
  lessonId: string,
  title: string,
  codeSnippet: string,
  concept: string,
  rightAnswer: string,
  wrongAnswerA: string,
  wrongAnswerB: string,
  explanation: string,
  conceptIds?: string[]
): Quiz {
  // Q1: Code-reading — shuffle the 3 answer choices
  const q1Choices = [rightAnswer, wrongAnswerA, wrongAnswerB];
  const q1Shuffled = deterministicShuffle(q1Choices, `${id}-cr-1`);
  const q1CorrectIndex = q1Shuffled.indexOf(rightAnswer);

  // Q2: Output prediction against a genuinely modified snippet. When no safe
  // mutation exists the question is dropped rather than shown against identical
  // code, where the marked-correct choice would be false.
  const modifiedSnippet = buildModifiedSnippet(codeSnippet);
  const q2Shuffled = modifiedSnippet
    ? deterministicShuffle([
      "It would produce the exact same output",
      "It would produce a different output or error",
      "The program would not run at all"
    ], `${id}-cr-2`)
    : [];
  const q2CorrectIndex = q2Shuffled.indexOf("It would produce a different output or error");

  // Q3: Application — shuffle the 3 hardcoded application choices
  const q3Raw = [
    "Never — this is just theory",
    "Only when installing Python on a new computer",
    "When processing or inspecting session data"
  ];
  const q3Shuffled = deterministicShuffle(q3Raw, `${id}-cr-3`);
  const q3CorrectIndex = q3Shuffled.indexOf("When processing or inspecting session data");

  // Q4: Debug — shuffle the 3 generic debug choices
  const q4Raw = [
    "A NameError from an undefined variable",
    "A TypeError from mixing incompatible types",
    "A logic error from misunderstanding what the function returns"
  ];
  const q4Shuffled = deterministicShuffle(q4Raw, `${id}-cr-4`);
  const q4CorrectIndex = q4Shuffled.indexOf("A logic error from misunderstanding what the function returns");

  // Q5: Refactor — shuffle the 3 generic refactor choices
  const q5Raw = [
    "Add more comments to explain each line",
    "Extract a helper function for the repeated logic",
    "Rename all variables to be shorter"
  ];
  const q5Shuffled = deterministicShuffle(q5Raw, `${id}-cr-5`);
  const q5CorrectIndex = q5Shuffled.indexOf("Extract a helper function for the repeated logic");

  const questions: Quiz["questions"] = [
    {
      id: `${id}-cr-1`,
      prompt: `Look at this code:\n\`\`\`python\n${codeSnippet}\n\`\`\`\nWhat does it produce or do?`,
      choices: q1Shuffled,
      correctChoiceIndex: q1CorrectIndex,
      explanation,
      conceptIds
    }
  ];

  if (modifiedSnippet) {
    questions.push({
      id: `${id}-cr-2`,
      prompt: `What would happen if you ran this version of the code?\n\`\`\`python\n${modifiedSnippet}\n\`\`\``,
      choices: q2Shuffled,
      correctChoiceIndex: q2CorrectIndex,
      explanation: "Changing code changes behavior. Always predict the output before running.",
      conceptIds
    });
  }

  questions.push(
    {
      id: `${id}-cr-3`,
      prompt: `In the Study Tracker project, where would you apply ${concept}?`,
      choices: q3Shuffled,
      correctChoiceIndex: q3CorrectIndex,
      explanation: "This concept helps you build the Study Tracker feature that reads, validates, or reports on sessions.",
      conceptIds
    },
    {
      id: `${id}-cr-4`,
      prompt: `What is the most likely bug someone would introduce in this code?`,
      choices: q4Shuffled,
      correctChoiceIndex: q4CorrectIndex,
      explanation: "Logic errors are the most common real-world bug — the code runs but produces wrong results.",
      conceptIds
    },
    {
      id: `${id}-cr-5`,
      prompt: `What single change would most improve this code?`,
      choices: q5Shuffled,
      correctChoiceIndex: q5CorrectIndex,
      explanation: "Extracting a helper function for repeated logic follows the DRY (Don't Repeat Yourself) principle, making code more maintainable.",
      conceptIds
    }
  );

  return {
    id,
    lessonId,
    title,
    passingScore: questions.length > 0 ? Math.floor(((questions.length - 1) / questions.length) * 100) : 0,
    questions
  };
}

/** @deprecated Replaced by codeReadingQuiz(). Shuffle backported to eliminate position bias. Use codeReadingQuiz for all new quizzes. */
export function checkpointQuiz(
  id: string,
  lessonId: string,
  title: string,
  concept: string,
  rightAnswer: string,
  wrongAnswerA: string,
  wrongAnswerB: string,
  explanation: string,
  conceptIds?: string[]
): Quiz {
  // Q1: Concept purpose — shuffle the 3 answer choices
  const q1Choices = deterministicShuffle([rightAnswer, wrongAnswerA, wrongAnswerB], `${id}-cp-1`);
  const q1CorrectIndex = q1Choices.indexOf(rightAnswer);

  // Q2: Review check — shuffle the 3 hardcoded choices
  const q2Raw = ["A private note with no example", "A small result plus check output", "A claim that the idea is obvious"];
  const q2Choices = deterministicShuffle(q2Raw, `${id}-cp-2`);
  const q2CorrectIndex = q2Choices.indexOf("A small result plus check output");

  // Q3: Beginner pitfalls — shuffle the 3 hardcoded choices
  const q3Raw = ["Naming the assumption", "Recording the check command", "Skipping the failure case"];
  const q3Choices = deterministicShuffle(q3Raw, `${id}-cp-3`);
  const q3CorrectIndex = q3Choices.indexOf("Skipping the failure case");

  return {
    id,
    lessonId,
    title,
    passingScore: 80,
    questions: [
      {
        id: `${id}-1`,
        prompt: `What is the main purpose of ${concept}?`,
        choices: q1Choices,
        correctChoiceIndex: q1CorrectIndex,
        explanation,
        conceptIds
      },
      {
        id: `${id}-2`,
        prompt: `Which check makes ${concept} reviewable?`,
        choices: q2Choices,
        correctChoiceIndex: q2CorrectIndex,
        explanation: "ProofPath treats finished work as an inspectable result plus a check result or explicit review note.",
        conceptIds
      },
      {
        id: `${id}-3`,
        prompt: `What should a beginner avoid when practicing ${concept}?`,
        choices: q3Choices,
        correctChoiceIndex: q3CorrectIndex,
        explanation: "The failure case shows whether the work handles real-world mess instead of only the happy path.",
        conceptIds
      }
    ]
  };
}

/**
 * Deterministically spreads the correct answer position for inline quiz
 * questions (Rule Group L). The question id seeds the same shuffle used by the
 * shared quiz builders, so the stored correctChoiceIndex always matches the
 * shuffled choices and no quiz depends on a single answer position.
 */
export function shuffleQuizChoices(question: QuizQuestion): QuizQuestion {
  const indexed = question.choices.map((choice, index) => ({ choice, index }));
  const shuffled = deterministicShuffle(indexed, question.id);
  return {
    ...question,
    choices: shuffled.map((entry) => entry.choice),
    correctChoiceIndex: shuffled.findIndex((entry) => entry.index === question.correctChoiceIndex)
  };
}
