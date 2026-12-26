import { afterAll, beforeAll, expect, it } from "vitest";
import { contentPack } from "@/content/seed";
import { runLessonSandbox } from "@/sandbox/runner";
import { firstScriptRetry } from "@/content/python/first-script-practice";
import { runNativePythonProof } from "@/sandbox/native-python-proof-runner";

beforeAll(() => {
  globalThis.__proofpathImportRuntimeModuleForTests = name => import(name);
});

afterAll(() => {
  globalThis.__proofpathImportRuntimeModuleForTests = undefined;
});

// Index 0 is the opening experiment. Positive indexes address its follow-ups.
// These starters should fail for a teaching reason, then run after a real edit.
type Repair = [
  lesson: string,
  index: number,
  exception: string,
  edits: [before: string, after: string][],
  expectedOutput: string
];

const repairs: Repair[] = [
  ["zero-first-error", 1, "SyntaxError", [['print("sessions saved)', 'print("sessions saved")']], "sessions saved"],
  ["lists", 3, "IndexError", [["items[3]", "items[0]"]], "Item read from list\n10"],
  ["dicts", 3, "KeyError", [["session['name']", "session['topic']"]], "python"],
  ["def-call", 3, "SyntaxError", [["def log_session()", "def log_session():"]], "study session logged"],
  ["parameters", 3, "TypeError", [['log_session("python")', 'log_session("python", 30)']], "logged python for 30 min"],
  ["read-traceback", 0, "NameError", [
    ["print(undefined_variable)", 'undefined_variable = "defined"\nprint(undefined_variable)']
  ], "defined"],
  ["read-traceback", 1, "NameError", [
    ["print(study_topic)", 'study_topic = "defined"\nprint(study_topic)']
  ], "defined"],
  ["read-traceback", 2, "NameError", [["print(undefind_variable)", "print(total)"]], "python 30"],
  ["nameerror", 0, "NameError", [
    ['print(study_topic)\nstudy_topic = "python"', 'study_topic = "python"\nprint(study_topic)']
  ], "python"],
  ["nameerror", 2, "NameError", [["topik", "topic"]], "study session topic: python for 30 min"],
  ["typeerror", 0, "TypeError", [["minutes_str +", "int(minutes_str) +"]], "50"],
  ["typeerror", 2, "TypeError", [["a + b", "a + int(b)"]], "calculated sum total: 15"],
  ["valueerror", 2, "ValueError", [["except TypeError", "except ValueError"]], "Parsed: 45\nRejected: invalid: oops"],
  ["debugging-capstone", 0, "IndentationError", [
    ['      print("Total:', '    print("Total:'],
    ['print("Welcome', 'app_name = "Tracker"\nprint("Welcome'],
    ["mins +", "int(mins) +"],
    ["    return int(raw)", "    try:\n        return int(raw)\n    except ValueError:\n        return None"],
    ["        count = 0\n", ""]
  ], "Total: 70\n70\n3"],
  ["debugging-capstone", 1, "NameError", [["len(sesions)", "len(data)"]], "3\n0"],
  ["debugging-capstone", 2, "TypeError", [['+ entry["minutes"]', '+ int(entry["minutes"])']], "45"]
];

it.each(repairs)("repairs %s practice %i after the intended %s", async (lesson, index, exception, edits, expected) => {
  const id = "lesson-python-" + lesson;
  const workshop = contentPack.lessons.find(item => item.id === id)!.workshop;
  const starter = [workshop.practice, ...(workshop.practiceReps ?? [])][index].starterCode;
  const spec = {
    ...workshop.miniProject.runnerSpec,
    timeoutMs: 30000,
    hiddenTests: [],
    visibleTests: [],
    expectedOutput: []
  };
  const run = (code: string) => runLessonSandbox(spec, id, code, undefined, "run_file");
  const first = await run(starter);
  expect(first.passed).toBe(false);
  expect(first.stderr).toContain(exception + ":");

  let fixed = starter;
  for (const [before, after] of edits) {
    expect(fixed).toContain(before);
    fixed = fixed.replace(before, after);
  }
  const retry = await run(fixed);
  expect(retry.passed, retry.stderr).toBe(true);
  expect(retry.stdout.trim().endsWith(expected), retry.stdout).toBe(true);
}, 35000);

it("exposes the assignment's wrong type before arithmetic and proves the repair works with addition", async () => {
  const id = "lesson-python-assignment";
  const workshop = contentPack.lessons.find(item => item.id === id)!.workshop;
  const rep = workshop.practiceReps![2]!;
  const spec = { ...workshop.miniProject.runnerSpec, timeoutMs: 30000,
    hiddenTests: [], visibleTests: [], expectedOutput: [] };
  const run = (code: string) => runLessonSandbox(spec, id, code, undefined, "run_file");
  const original = await run(rep.starterCode);
  expect(original.passed).toBe(true);
  expect(original.stdout.trim()).toBe("30\n<class 'str'>");
  const repaired = rep.starterCode.replace('minutes = "30"', "minutes = 30");
  const result = await run(repaired);
  expect(result.passed).toBe(true);
  expect(result.stdout.trim()).toBe(rep.expectedOutput);
  const addition = '\nprint("Five more minutes is")\nprint(minutes + 5)';
  const failure = await run(rep.starterCode + addition);
  expect(failure.passed).toBe(false);
  expect(failure.stderr).toContain("TypeError:");
  const success = await run(repaired + addition);
  expect(success.passed).toBe(true);
  expect(success.stdout.trim()).toBe("30\n<class 'int'>\nFive more minutes is\n35");
}, 35000);

it("checks a different repair and ordered output after a first-script explanation", async () => {
  const id = "lesson-python-zero-first-script-retry";
  const spec = { ...firstScriptRetry, timeoutMs: 30000 };
  const cases: [string, boolean][] = [
    [spec.starterCode, false],
    ['print("first run")', false],
    ['print("north")\nprint("south!")', false],
    ['print("Go!")\nprint("Ready?")', false],
    ['print("Ready?")\nprint("Go")', false],
    ['print("Ready? Go!")', false],
    ['print("Ready?")\nprint("Go!")\nprint("extra")', false],
    ['print("Ready?")\nprint("Go!")', true],
    ["print('Ready?')\nprint('Go!')", true]
  ];
  for (const [source, expected] of cases) {
    const result = await runLessonSandbox(spec, id, source);
    expect(result.passed, source).toBe(expected);
    expect(runNativePythonProof(spec, id, source).passed, source).toBe(expected);
  }
}, 35000);
