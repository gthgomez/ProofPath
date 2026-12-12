import { createRequire } from "node:module";
import { afterAll, beforeAll, expect, it } from "vitest";
import { contentPack } from "@/content/seed";
import { runLessonSandbox } from "@/sandbox/runner";
import { canRunNativePythonProof, runNativePythonProof } from "@/sandbox/native-python-proof-runner";

const originalExamples: Record<string, string> = {
  "lesson-python-literals": "print(type(\"python\"))\nprint(type(30))\nprint(type(False))",
  "lesson-python-print-values": "topic = \"python\"\nminutes = 30\nprint(topic)\nprint(minutes)",
  "lesson-python-why-functions": "minutes_a = 30\noverage_a = minutes_a + 10\nprint(f\"session a: {overage_a} minutes\")\n\nminutes_b = 20\noverage_b = minutes_b + 10\nprint(f\"session b: {overage_b} minutes\")",
  "lesson-python-def-call": "def greet():\n    print(\"hello learner greeting\")\n\ngreet()",
  "lesson-python-parameters": "def describe_session(topic, minutes):\n    print(f\"session: {topic} took {minutes} min\")\n\ndescribe_session(\"python\", 30)\ndescribe_session(\"git\", 15)",
  "lesson-python-print-vs-return": "def bad_total(a, b):\n    print(a + b)\n\ndef good_total(a, b):\n    return a + b\n\nbad_result = bad_total(30, 20)\ngood_result = good_total(30, 20)\n\nprint(f\"bad_result is: {bad_result}\")\nprint(f\"good_result is: {good_result}\")",
  "lesson-python-nameerror": "# Fix the NameError: move the assignment above the print.\nstudy_topic = \"python\"  # Move this line above the print.\nprint(study_topic)",
  "lesson-python-valueerror": "def safe_parse(raw):\n    try:\n        return int(raw)\n    except ValueError:\n        return f\"invalid minutes: {raw}\"\n\nprint(safe_parse(\"30\"))\nprint(safe_parse(\"oops\"))",
  "lesson-python-try-except": "safe_minutes = None\nerror_message = \"\"\n\n# Parse \"30\" safely and report \"oops\" without crashing.\ntry:\n    safe_minutes = int(\"30\")\nexcept ValueError:\n    error_message = \"invalid minutes: oops\"\n\nprint(safe_minutes)\nprint(error_message)",
  "lesson-python-breakpoint-debugger": "# After debugging locally, confirm calculate_total works correctly.\ndef calculate_total(values):\n    total = 0\n    for v in values:\n        total = total + v\n    return total\n\nprint(f\"Total: {calculate_total([10, 20, 30])} (expected: 60)\")\nprint(\"breakpoint lesson complete\")",
  "lesson-python-assertions": "def parse_minutes(raw):\n    try:\n        return int(raw)\n    except ValueError:\n        return None\n\nassert parse_minutes('30') == 30, 'valid string should return integer 30'\nassert parse_minutes('soon') is None, 'invalid string should return None'\nprint('assertions passed')",
  "lesson-python-core-review": "review = {\n    'architecture': 'CLI coordinates, parser splits rows, report prints stats.',\n    'commands': ['python study_tracker.py --help', 'python study_tracker.py --input sessions.csv'],\n    'failure_inspection': 'Invalid minutes are rejected with an error key.',\n    'improvement': 'Add parser unit tests for missing columns.',\n}\nprint(review)",
  "lesson-python-type-hints": "from __future__ import annotations\n\ndef format_session(topic: str, minutes: int, notes: str | None = None) -> str:\n    if notes:\n        return f'{topic}: {minutes} min ({notes})'\n    return f'{topic}: {minutes} min'\n\nprint(format_session('python', 30))\nprint(format_session('sql', 20, 'practice joins'))",
  "lesson-typescript-contracts": "type MissionCard = {\n  title: string;\n  proofCount: number;\n  nextAction: string;\n};\n\nconst card: MissionCard = {\n  title: \"CLI Study Tracker\",\n  proofCount: 2,\n  nextAction: \"Add check output\"\n};",
  "lesson-git-evidence": "const readme = `# Practice Repo\n\n## Verification\nnpm run test\n9 passed\n\n## Known gaps\nNo deployment yet.`;",
  "lesson-github-review-flow": "const reviewNote = {\n  commit: 'feat: add evidence status filter',\n  scope: 'filter completed evidence cards only',\n  verification: 'npm run test -> 12 passed',\n  risk: 'no storage or API changes'\n};",
  "lesson-sql-joins": "SELECT m.title\nFROM missions m\nLEFT JOIN evidence e ON e.mission_id = m.id\nWHERE e.id IS NULL;",
  "lesson-sql-constraints": "SELECT m.title, e.status\nFROM missions m\nJOIN evidence e ON e.mission_id = m.id;"
};

beforeAll(() => {
  const wasmPath = createRequire(import.meta.url).resolve("sql.js/dist/sql-wasm.wasm");
  globalThis.__proofpathImportRuntimeModuleForTests = async (name) => {
    const module = await import(name);
    if (name !== "sql.js") return module;
    return { default: () => module.default({ locateFile: () => wasmPath }) };
  };
});
afterAll(() => {
  globalThis.__proofpathImportRuntimeModuleForTests = undefined;
});

const active = new Set(contentPack.modules.flatMap(module => module.lessonIds));
const lessons = contentPack.lessons.filter(l => active.has(l.id));

it.each(lessons)("requires work beyond the shipped starter in $id", async lesson => {
  const spec = { ...lesson.workshop.miniProject.runnerSpec, timeoutMs: 30000 };
  const result = await runLessonSandbox(spec, lesson.id, spec.starterCode);
  expect(result.passed).toBe(false);
  const solution = originalExamples[lesson.id];
  if (solution) {
    const solved = await runLessonSandbox(spec, lesson.id, solution);
    expect(solved.passed, solved.stderr || solved.testResults[0]?.message).toBe(true);
  }
  if (spec.language === "python" && canRunNativePythonProof(spec)) {
    expect(runNativePythonProof(spec, lesson.id, spec.starterCode).passed).toBe(false);
    if (solution) expect(runNativePythonProof(spec, lesson.id, solution).passed).toBe(true);
  }
}, 35000);

it("rejects constant answers to join exercises on a different dataset", async () => {
  for (const [id, sql] of [
    ["lesson-sql-joins", "SELECT 'no evidence';"],
    ["lesson-sql-constraints", "SELECT 'Typed Progress Board', 'verified';"]
  ]) {
    const spec = lessons.find(l => l.id === id)!.workshop.miniProject.runnerSpec;
    const result = await runLessonSandbox(spec, id, sql);
    expect(result.testResults[0].passed).toBe(true);
    expect(result.passed).toBe(false);
    expect(result.diagnostics.some(d => d.id === "private-verification-failed")).toBe(true);
  }
});

it("demonstrates the duplicate enrollment in the join fan-out practice before the repair", async () => {
  const lesson = lessons.find(item => item.id === "lesson-sql-join-fanout")!;
  const spec = lesson.workshop.miniProject.runnerSpec;
  const query = lesson.workshop.practiceReps!.find(rep => rep.tier === "diagnose")!.starterCode;
  const inspect = async (code: string) =>
    (await runLessonSandbox(spec, lesson.id, code, undefined, "run_file")).stdout.trim();
  expect(await inspect(query)).toBe("Ada | 3\nGrace | 1");
  const repair = query.replace("COUNT(enrollments.id)", "COUNT(DISTINCT enrollments.id)");
  expect(await inspect(repair)).toBe("Ada | 2\nGrace | 1");
});

const practiceFaults: Record<string, RegExp> = {
  "lesson-typescript-contracts:2": /TS2353/,
  "lesson-sql-aggregates:2": /misuse of aggregate/,
  "lesson-sql-ctes:2": /no such column: total/
};

it.each(lessons.filter(l => !l.id.startsWith("lesson-python-")))(
  "runs worked examples and variations independently in $id", async ({ id, workshop }) => {
    expect(workshop.practiceReps?.length ?? 0).toBeGreaterThan(0);
    const spec = {
      ...workshop.miniProject.runnerSpec,
      timeoutMs: 30000, visibleTests: [], hiddenTests: [], expectedOutput: []
    };
    for (const [index, block] of [workshop.practice, ...workshop.practiceReps!].entries()) {
      const key = id + ":" + index;
      const result = await runLessonSandbox(spec, id, block.starterCode, undefined, "run_file");
      if (practiceFaults[key]) {
        expect(result.passed).toBe(false);
        expect(result.stderr).toMatch(practiceFaults[key]);
        continue;
      }
      expect(result.passed, key + " " + result.stderr).toBe(true);
      if (key === "lesson-sql-joins:2") {
        expect(result.stdout).toBe(""); // Deliberate empty inner join.
      } else {
        expect(result.stdout.trim(), key).not.toBe("");
      }
      if (key === "lesson-typescript-runtime-validation:0") expect(result.stdout).toBe("true false");
      if (key === "lesson-ai-retrieval-grounding:2") expect(result.stdout).toBe("null");
      if (key === "lesson-typescript-events-state:0") expect(result.stdout).toContain("Before false");
    }
  }, 35000
);

it("isolates Python file names between practice runs", async () => {
  const { id, workshop } = lessons.find(l => l.id === "lesson-python-assignment")!;
  const run = (source: string) => runLessonSandbox(
    { ...workshop.miniProject.runnerSpec, timeoutMs: 30000 }, id, source, undefined, "run_file"
  );
  expect((await run("prior_answer = 42\nprint(prior_answer)")).stdout).toBe("42");
  expect((await run("print(prior_answer)")).stderr).toContain("NameError");
}, 35000);
