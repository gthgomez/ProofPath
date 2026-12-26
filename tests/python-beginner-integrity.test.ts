import { afterAll, beforeAll, expect, it } from "vitest";
import { contentPack } from "@/content/seed";
import { createInitialProgress, recordCodeRunAttempt } from "@/domain/progress";
import { runLessonSandbox } from "@/sandbox/runner";
import { canRunNativePythonProof, runNativePythonProof } from "@/sandbox/native-python-proof-runner";

beforeAll(() => { globalThis.__proofpathImportRuntimeModuleForTests = name => import(name); });
afterAll(() => { globalThis.__proofpathImportRuntimeModuleForTests = undefined; });

function lab(slug: string) {
  const id = "lesson-python-" + slug;
  const { workshop } = contentPack.lessons.find(item => item.id === id)!;
  const spec = { ...workshop.miniProject.runnerSpec, timeoutMs: 30000 };
  return {
    id, workshop,
    starter: spec.starterCode,
    run: (code: string) => runLessonSandbox(spec, id, code),
    practice: (code: string) => runLessonSandbox(spec, id, code, undefined, "run_file")
  };
}

const decision = lab("decisions");
const decide = decision.starter.replace("minutes > 30", "minutes >= 30");
const tracker = lab("foundation-capstone");
const tally = tracker.starter
  .replace("total_minutes + 0", 'total_minutes + session["minutes"]')
  .replace("focus_count + 0", "focus_count + 1");
const helpers = lab("functions-capstone");
const report = helpers.starter + `
def parse_row(row):
    return f"{row['topic']}: {row['minutes']} min"

def total_minutes(records):
    return sum(row["minutes"] for row in records)

def focus_sessions(records):
    return sum(row["minutes"] >= 30 for row in records)

def format_summary(n, t, f):
    return f"{n} {noun(n, 'session')}, {t} {noun(t, 'minute')}, {f} focus {noun(f, 'session')}"

print(format_summary(len(sessions), total_minutes(sessions), focus_sessions(sessions)))`;

it.each([
  [decision, decide],
  [tracker, tally],
  [helpers, report]
] as const)("keeps Practice and the graded starter aligned for $0.id", async (exercise, solved) => {
  expect(exercise.workshop.practice.starterCode).toBe(exercise.starter);
  expect((await exercise.run(exercise.starter)).passed).toBe(false);
  const result = await exercise.run(solved);
  expect(result.passed, result.stderr + JSON.stringify(result.testResults)).toBe(true);
  expect(result.stdout.trim()).toBe(exercise.workshop.practice.expectedOutput);
  const saved = recordCodeRunAttempt(createInitialProgress(), result);
  expect(saved.completedLessonMiniProjectIds).toContain(exercise.id);
  const extra = await exercise.run(solved + '\nprint("another line")');
  expect(extra.passed).toBe(false);
}, 35000);

it("accepts a reversed decision, and rejects common boundary errors", async () => {
  const reversed = decide.replace("minutes >= 30", "minutes < 30")
    .replace('"focus"', '"pending"').replace('"quick"', '"focus"').replace('"pending"', '"quick"');
  expect((await decision.run(reversed)).passed).toBe(true);
  for (const rule of ["minutes == 30", "True", "minutes >= 29", "minutes > 30"]) {
    expect((await decision.run(decide.replace("minutes >= 30", rule))).passed, rule).toBe(false);
  }
}, 35000);

it("checks both changing counters and the guided edit", async () => {
  const changed = await tracker.practice(tally.replace('"minutes": 15', '"minutes": 35'));
  expect(changed.stdout.trim()).toBe("3 sessions, 90 minutes, 2 focus sessions");
  const alternate = tally.replace('total_minutes = total_minutes + session["minutes"]', 'total_minutes += session["minutes"]')
    .replace("focus_count = focus_count + 1", "focus_count += 1");
  expect((await tracker.run(alternate)).passed).toBe(true);
  for (const faulty of [
    tally.replace("return total_minutes, focus_count", "return 70, 1"),
    tally.replace(">= 30", "> 30"),
    tally.replace("focus_count + 1", "True")
  ]) {
    expect((await tracker.run(faulty)).passed).toBe(false);
  }
}, 35000);

it("accepts the taught loop solution and rejects helpers that fail on fresh data", async () => {
  const rep = helpers.workshop.practiceReps![0]!;
  const worked = await helpers.practice(rep.starterCode);
  expect(worked.stdout.trim()).toBe(rep.expectedOutput);
  expect((await helpers.run(rep.starterCode.replace("print(parse_row(sessions[0]))", ""))).passed).toBe(true);
  for (const faulty of [
    report.replace('return sum(row["minutes"] for row in records)', "return 70 if records else 0"),
    report.replace(">= 30", "== 30"),
    report.replace("return f\"{row['topic']}: {row['minutes']} min\"", "return 'art: 10 min'"),
    report.replace("noun(f, 'session')", "noun(min(1, f), 'session')")
  ]) {
    expect(faulty).not.toBe(report);
    expect((await helpers.run(faulty)).passed).toBe(false);
  }
}, 35000);

it.each([
  [decision, decide.replace("minutes >= 30", "minutes in (30, 31)")],
  [tracker, tally.replace("focus_count + 1", "1")],
  [helpers, report.replace('return sum(row["minutes"] >= 30 for row in records)', 'return min(1, sum(row["minutes"] >= 30 for row in records))')]
] as const)("keeps a sample-only success private and uncredited in $0.id", async (exercise, faulty) => {
  const result = await exercise.run(faulty);
  expect(result.testResults[0]?.passed).toBe(true);
  expect(result.passed).toBe(false);
  const saved = recordCodeRunAttempt(createInitialProgress(), result);
  expect(saved.completedLessonMiniProjectIds).not.toContain(exercise.id);
  expect(saved.evidenceItems).toHaveLength(0);
  const attempt = saved.codeRunAttempts[0]!;
  expect(attempt.diagnostics?.some(d => d.id === "private-verification-failed")).toBe(true);
  expect(attempt.hiddenCheckSummary).toEqual({ total: 0, passed: 0, failed: 0 });
  for (const test of exercise.workshop.miniProject.runnerSpec.hiddenTests) {
    expect(JSON.stringify(attempt)).not.toContain(test.id);
  }
}, 35000);

it("shows exactly what each repaired dictionary exercise prints", async () => {
  const dictionaries = lab("dicts");
  const reps = dictionaries.workshop.practiceReps!;
  for (const [rep, code] of [
    [reps[2]!, reps[2]!.starterCode.replace("session['name']", "session['topic']")],
    [reps[3]!, "session = {'topic': 'python', 'minutes': 30}\nprint(session['topic'])"]
  ] as const) {
    const result = await dictionaries.practice(code);
    expect(result.passed).toBe(true);
    expect(result.stdout.trim()).toBe(rep.expectedOutput);
  }
}, 35000);

// The old checks accepted fragments of the expected transcript, or confirmed
// only that a function existed. These incorrect programs reproduce both cases.
it.each([
  ["why-functions", "minutes_a = 30\nminutes_b = 20\noverage_a = 40\noverage_b = 30\nprint('session a and session b')"],
  ["def-call", "def greet():\n    pass\nprint('hello learner greeting')"],
  ["parameters", "def describe_session(topic, minutes):\n    pass\nprint('session: python took 30 min')\nprint('session: git took 15 min')\nprint('reading 23')"],
  ["print-vs-return", "def bad_total(a, b):\n    pass\ndef good_total(a, b):\n    return a + b\nbad_result = None\ngood_result = 50\nprint(50)\nprint('bad_result is: None')\nprint('good_result is: 50')"]
])("checks the actual teaching example and rejects misleading output for %s", async (slug, misleading) => {
  const exercise = lab(slug);
  const solved = await exercise.run(exercise.workshop.practice.starterCode);
  expect(solved.passed, solved.stderr + JSON.stringify(solved.testResults)).toBe(true);
  expect(solved.stdout.trim()).toBe(exercise.workshop.practice.expectedOutput);
  expect((await exercise.run(exercise.starter)).passed).toBe(false);
  expect((await exercise.run(misleading)).passed).toBe(false);
}, 35000);

it("checks both allowances offline and in Python even when the printed totals look correct", async () => {
  const exercise = lab("why-functions");
  const spec = exercise.workshop.miniProject.runnerSpec;
  const solution = exercise.workshop.practice.starterCode;
  const wrongInput = solution.replace("minutes_b = 20", "minutes_b = 21")
    .replace("minutes_b + 10", "minutes_b + 9");
  const wrongType = solution.replace("minutes_a + 10", "'40'");
  expect(new Set([solution, wrongInput, wrongType]).size).toBe(3);
  for (const code of [solution, wrongInput, wrongType]) {
    const expected = code === solution;
    expect(canRunNativePythonProof(spec, code)).toBe(true);
    expect(runNativePythonProof(spec, exercise.id, code).passed).toBe(expected);
    expect((await exercise.practice(code)).stdout.trim()).toBe(exercise.workshop.practice.expectedOutput);
    expect((await exercise.run(code)).passed).toBe(expected);
  }
}, 35000);

it("checks the same topic twice with different durations and accepts positional inputs", async () => {
  const describe = lab("parameters");
  const valid = describe.workshop.practice.starterCode;
  const repeatedTopic = valid.replace('    print(', '    if topic == "reading":\n        minutes = 23\n    print(');
  const attempt = await describe.run(repeatedTopic);
  expect(attempt.testResults[0]?.passed).toBe(true);
  expect(attempt.passed).toBe(false);
  const alternative = valid.replace('print(f"session: {topic} took {minutes} min")', 'print("session:", topic, "took", minutes, "min")');
  expect(alternative).not.toBe(valid);
  expect((await describe.run(alternative)).passed).toBe(true);
}, 35000);
