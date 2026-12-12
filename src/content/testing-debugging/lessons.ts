import type { Lesson, LessonPracticeBlock, Quiz } from "@/domain/types";
import { checkpointQuiz, proofLesson } from "../python/shared";

// Testing and Debugging track. Mirrors the python/level-N.ts split: this file owns the
// track's lessons and quizzes, and the shared builders in
// src/content/python/shared.ts do the rest.

const regressionPracticeReps: LessonPracticeBlock[] = [
  {
    tier: "diagnose",
    starterCode: "function parseMinutes(value) {\n  return Number(value);\n}\n\n// Old bug: parseMinutes('') returned 0 instead of invalid.\nconsole.log(parseMinutes('') === 'invalid');",
    expectedOutput: "The harness needs a blank-input case that expects 'invalid', because returning 0 silently accepts bad data.",
    checkYourAnswer: "Name the exact old-bug input. A regression case should fail if someone removes the blank check."
  },
  {
    tier: "transfer",
    starterCode: "const cases = [\n  { input: { minutes: 45 }, expected: 45 },\n  { input: { minutes: -5 }, expected: 'invalid' },\n  { input: { minutes: 0 }, expected: 'invalid' },\n  { input: { minutes: 1 }, expected: 1 }\n];\nfunction parse(value) {\n  // Only positive durations count. Which comparison misses the boundary?\n  return Number(value) < 0 ? 'invalid' : Number(value);\n}\nfor (const test of cases) console.log(test.input, parse(test.input.minutes) === test.expected);",
    expectedOutput: "Only the zero case fails at first. Reject zero while keeping one minute valid.",
    checkYourAnswer: "Compare the smallest valid duration with its neighbor. A strictly negative check lets zero slip through."
  }
];

const failureLogPracticeReps: LessonPracticeBlock[] = [
  {
    tier: "diagnose",
    starterCode: "const log = {\n  \"symptom\": \"app crashes\",\n  \"hypothesis\": \"the code is bad\",\n  \"fix\": \"changed several files\",\n  \"verifier\": \"none\",\n  \"residualRisk\": \"unknown\"\n};\nconsole.log('What supports this fix?', log.fix, log.verifier);",
    expectedOutput: "This log is not reviewable: the hypothesis is vague, the fix is unbounded, and there is no verifier.",
    checkYourAnswer: "A useful hypothesis names a cause. A useful fix is small enough to inspect, and a verifier proves one behavior."
  },
  {
    tier: "transfer",
    starterCode: "const log = {\n  \"symptom\": \"progress resets on reload\",\n  \"hypothesis\": \"write before hydration\",\n  \"fix\": \"wait for load\",\n  \"verifier\": \"reload test passes\",\n  \"residualRisk\": \"slow phones untested\"\n};\nconsole.log('What supports this fix?', log.fix, log.verifier);",
    expectedOutput: "This is a reviewable log: each field is concrete and the residual risk is honest.",
    checkYourAnswer: "The same five fields work for a different bug. Which new risk would you test next?"
  }
];

export const testingDebuggingLessons: Lesson[] = [
    proofLesson({
      id: "lesson-testing-regression-harness",
      moduleId: "module-testing-debugging-core",
      slug: "testing-regression-harness",
      title: "Regression Harnesses Catch Repeat Bugs",
      summary: "Turn a fixed bug into a tiny check that fails if the bug returns.",
      bodyMarkdown: "A regression test is a promise that a known bug stays fixed. The smallest useful harness names the input, expected result, and check output.",
      estimatedMinutes: 10,
      difficulty: "foundation",
      skillIds: ["skill-testing-debugging", "skill-regression-testing"],
      quizId: "quiz-testing-regression-harness",
      desktopTask: "Write a tiny function plus two cases: one normal case and one case that used to fail.",
      evidencePrompt: "Capture the cases, the check output, and the bug that would return if the check were removed.",
      language: "Testing",
      tools: ["JavaScript", "test cases", "terminal"],
      synopsis: "You are learning how to preserve a bug fix with a tiny repeatable check instead of trusting memory or a manual click path.",
      prerequisites: ["Know that code can be run more than once.", "Know that a test compares actual behavior with expected behavior."],
      testingFocus: "The check confirms that the normal case passes and that invalid input is rejected without pretending the result is valid.",
      objective: "Create a regression harness with one happy path and one old-bug path.",
      whyItMatters: "Employers value beginners who can prevent solved problems from coming back.",
      coreConcept: "A regression harness is a repeatable check for behavior that must not break again.",
      workedExample: "If a minutes parser once accepted empty input, the harness should include an empty-input case that expects invalid.",
      guidedExercise: "First add cases for 0 and 1 minutes. Run the starter and observe the failure. Then accept only positive whole numbers and rerun the same cases.",
      missionConnection: "This starts the Regression Proof Pack mission.",
      reflectionPrompt: "Which case would catch the bug fastest if someone changed this code next week?",
      practiceStarter: "const cases = [{ input: { minutes: 30 }, expected: 30 }, { input: { minutes: '' }, expected: 'invalid' }];\nfunction parse(value) {\n  // What does Number('') do? Try rejecting blank input first.\n  return Number(value) < 0 ? 'invalid' : Number(value);\n}\nfor (const test of cases) console.log(test.input, parse(test.input.minutes) === test.expected);",
      practiceExpected: "The 30-minute case passes. The blank input fails because Number converts it to zero. Reject blanks and rerun both cases.",
      practiceCheck: "Check that your harness proves both what should work and what should fail.",
      miniTitle: "Test both sides of the minutes boundary",
      miniGoal: "Create a tiny verifier that preserves one fixed behavior and one rejected bad input.",
      miniSteps: ["Name the behavior that must stay fixed", "Add one normal case", "Keep the blank case. Add 0 (invalid) and 1 (valid) at the boundary", "Run checks and compare the first failure with the repaired result"],
      miniDeliverables: ["Harness code", "Four named cases", "Check output", "Short bug note"],
      verifierCommand: "Run the Code Lab check or node regression_harness.js.",
      expectedEvidence: "Harness code, four named cases, passing check output, and one note describing the bug the harness prevents from returning.",
      projectConnection: "This is the first artifact in the Regression Proof Pack.",
      requiredCodeIncludes: ["summarizeMinutes", "cases"],
      requiredOutputIncludes: ["passed"],
      runnerStarterCode: "const cases = [{ input: { minutes: 30 }, expected: 30 }, { input: { minutes: '' }, expected: 'invalid' }];\n\n// Add cases for 0 and 1. Only positive integer numbers are valid.\nfunction summarizeMinutes(input) {\n  return input.minutes;\n}",
      runnerTestCode: "for (const [minutes, expected] of [[30,30],['','invalid'],[0,'invalid'],[1,1]]) {\n  if (!cases.some(c => c.input.minutes === minutes && c.expected === expected)) throw new Error('Include named inputs for 30, blank, 0 and 1 with their correct expected results.');\n  if (summarizeMinutes({minutes}) !== expected) throw new Error('Check the boundary between zero and one minute.');\n}\nfor (const minutes of [-4, 2.5, '15', null, 17]) if (summarizeMinutes({minutes}) !== (minutes === 17 ? 17 : 'invalid')) throw new Error('Require a positive integer with no conversion from text.');\nconsole.log('passed');",
      practiceReps: regressionPracticeReps
    }),
    proofLesson({
      id: "lesson-debugging-failure-log",
      moduleId: "module-testing-debugging-core",
      slug: "debugging-failure-log",
      title: "Failure Logs Make Debugging Reviewable",
      summary: "Capture symptom, hypothesis, fix, verifier, and residual risk for one bug.",
      bodyMarkdown: "A debugging log turns a messy fix into evidence. It helps a reviewer see what failed, what changed, and what still might be untested.",
      estimatedMinutes: 9,
      difficulty: "foundation",
      skillIds: ["skill-debugging-log", "skill-testing-debugging"],
      quizId: "quiz-debugging-failure-log",
      desktopTask: "Write a five-field failure log for a bug you can reproduce with a small input.",
      evidencePrompt: "Capture the failure log and the check output that proves the fix.",
      language: "Debugging",
      tools: ["failure log", "check output", "terminal"],
      synopsis: "You are learning to make debugging visible by recording the symptom, hypothesis, fix, verifier, and remaining risk in one compact artifact.",
      prerequisites: ["Know that a bug has an observed symptom.", "Know that a verifier can prove one narrow behavior."],
      testingFocus: "The check confirms that a useful log includes every field needed for another person to inspect the fix.",
      objective: "Create a debugging log that connects a symptom to a verified fix.",
      whyItMatters: "A clear failure log shows judgment, not just trial-and-error editing.",
      coreConcept: "Debugging evidence ties an observed failure to a hypothesis, a change, and a check result.",
      workedExample: "Symptom: empty minutes crash. Hypothesis: parser trusts blank strings. Fix: reject blanks. Check: empty case returns invalid.",
      guidedExercise: "Fill each log field with one concrete sentence, then check that no field is empty.",
      missionConnection: "This completes the evidence pattern for the Regression Proof Pack mission.",
      reflectionPrompt: "Which remaining risk would you test next if you had another hour?",
      practiceStarter: "const log = { symptom: '', hypothesis: '', fix: '', verifier: '', residualRisk: '' };\nconsole.log('Still missing', Object.keys(log).filter(key => !log[key]));",
      practiceExpected: "All five fields are missing at first. Reproduce a failure and fill the log until the missing list is empty.",
      practiceCheck: "If another person cannot reproduce what failed, the log is not reviewable yet.",
      miniTitle: "Write a reviewable failure log",
      miniGoal: "Create a complete debugging log that explains one verified fix.",
      miniSteps: ["Name the symptom", "Write the hypothesis", "Record the fix", "Attach check output", "Name one residual risk"],
      miniDeliverables: ["Failure log", "Check output", "Residual-risk note"],
      verifierCommand: "Run the Code Lab check or inspect the five-field log.",
      expectedEvidence: "A five-field failure log with symptom, hypothesis, fix, verifier, residual risk, and passing check output.",
      projectConnection: "This becomes the narrative section of the Regression Proof Pack.",
      requiredCodeIncludes: ["symptom", "hypothesis", "verifier"],
      requiredOutputIncludes: ["passed"],
      runnerStarterCode: "const failureLog = { symptom: '', hypothesis: '', fix: '', verifier: '', residualRisk: '' };\n\n// Require nonblank strings for all five fields.\nfunction isUsefulLog(log) {\n  return false;\n}",
      runnerTestCode: "const good = { symptom: 'blank minutes crash', hypothesis: 'parser trusts blanks', fix: 'reject blank minutes', verifier: 'empty case returns invalid', residualRisk: 'timezone formats not tested' };\nif (!isUsefulLog(good)) throw new Error('complete log should pass');\nfor (const key of Object.keys(good)) {\n  for (const value of ['', '  ', null]) if (isUsefulLog({ ...good, [key]: value })) throw new Error('Every field needs meaningful text, including residual risk.');\n}\nconsole.log('passed');",
      practiceReps: failureLogPracticeReps
    }),
];

export const testingDebuggingQuizzes: Quiz[] = [
  checkpointQuiz("quiz-testing-regression-harness", "lesson-testing-regression-harness", "Regression harness checkpoint", "a regression harness", "Preventing a fixed bug from returning with repeatable checks", "Recording failures in a log without assertions", "Testing the fixed example once and closing the issue", "A regression harness preserves known behavior with a repeatable verifier."),
  checkpointQuiz("quiz-debugging-failure-log", "lesson-debugging-failure-log", "Failure log checkpoint", "a debugging failure log", "Linking a symptom to a hypothesis, repair, check and residual risk", "Keeping only the final console output and the commit that made it green", "Listing the changes made during each debugging session", "A failure log lets another person understand the debugging path and remaining risk."),
];
