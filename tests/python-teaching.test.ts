import { createProofArtifactFromAttempt } from "@/domain/code-run";
import { currentLabAttempt, labDraftId } from "@/domain/lab-language";
import { afterAll, beforeAll, expect, it } from "vitest";
import { contentPack } from "@/content/seed";
import { introductions, teachingNotes } from "@/content/python/teaching";
import { challenges, independentSpec } from "@/content/python/independent";
import { runLessonSandbox } from "@/sandbox/runner";
import { getLessonsForModule } from "@/domain/content";
import type { Lesson } from "@/domain/types";

const lessons = contentPack.modules.filter(m => m.trackId === "track-python")
  .sort((a,b) => a.sortOrder - b.sortOrder).flatMap(m => getLessonsForModule(contentPack, m.id));

function auditOrder(path: Lesson[]) {
  const available = new Set<string>();
  const issues: string[] = [];
  let position = -1;
  for (const lesson of path) {
    const { level, sequence, teaches, requires } = lesson.curriculum!;
    if (level * 100 + sequence <= position) issues.push(lesson.id);
    position = level * 100 + sequence;
    for (const concept of requires) if (!available.has(concept)) issues.push(lesson.id + " needs " + concept);
    teaches.forEach(c => available.add(c));
  }
  return issues;
}
it("orders the actual module routes by prerequisites and detects premature guards", () => {
  expect(auditOrder(lessons)).toEqual([]);
  const guard = lessons.find(l => l.id === "lesson-python-module-guard")!;
  expect(guard.curriculum?.requires).toEqual(expect.arrayContaining(["py.function.def","py.return","py.import"]));
  expect(auditOrder([guard, ...lessons.filter(l => l !== guard)])).toContain(guard.id + " needs py.import");
});

it("provides a usable teaching guide for every active Python lesson", () => {
  expect(lessons.length).toBe(71);
  expect(Object.keys(introductions).sort()).toEqual(lessons.map(l => l.id.slice(14)).sort());
  for (const lesson of lessons) {
    for (const [key, value] of Object.entries(teachingNotes(lesson))) {
      expect(value?.trim(), lesson.id + " " + key).toBeTruthy();
    }
  }
});

const examples: Record<string, string> = {
  numbers: "price = 4\nquantity = 3\ncost = price * quantity\nprint(cost)",
  "strings-cleanup": "raw = ' 12 '\ntickets = int(raw.strip())\nprint(tickets + 1)",
  lists: "bag = ['map','rope']\nbag[1] = 'key'\nprint(bag[0])",
  decisions: "age = 12\nmember = True\nallowed = age >= 12 and member\nprint(allowed)",
  loops: "coins = 0\nfor i in range(1, 5):\n    coins += i\nprint(coins)",
  "foundation-capstone": "savings = 0\nwhile savings < 15:\n    savings += 4\nprint(savings)",
  return: "def damage(hit, shield):\n    return max(0, hit - shield)",
  "try-except": "def amount(text):\n    try:\n        return int(text)\n    except ValueError:\n        return None",
  "json-reports": "import json\ndef report(celsius):\n    return json.dumps(dict(celsius=celsius))",
  "oop-service": "class Pet:\n    def __init__(self): self.energy = 0\n    def feed(self, n): self.energy += n",
  "api-caching": "def fresh(age, limit): return 0 <= age < limit",
  "monitoring-basics": "def alert(failures, total): return failures*2 >= total if total else None"
};
beforeAll(() => { globalThis.__proofpathImportRuntimeModuleForTests = name => import(name); });
afterAll(() => { globalThis.__proofpathImportRuntimeModuleForTests = undefined; });
it.each(Object.keys(challenges))("checks a blank-editor solution and rejects output alone in %s", async key => {
  const spec = { ...independentSpec(key), timeoutMs: 30000 };
  expect(spec.starterCode).toBe("");
  const result = await runLessonSandbox(spec, key, examples[key]!);
  expect(result.passed, result.stderr + JSON.stringify(result.testResults)).toBe(true);
  const wrong = await runLessonSandbox(spec, key, "print(" + JSON.stringify(spec.expectedOutput[0] ?? "passed") + ")");
  expect(wrong.passed).toBe(false);
}, 35000);

it.each(["loops", "pytest-ci"])("retains old %s drafts separately and requires a current check for proof", async slug => {
  const lessonId = "lesson-python-" + slug;
  const lesson = lessons.find(l => l.id === lessonId)!;
  const spec = lesson.workshop.miniProject.runnerSpec;
  const solution = slug === "loops"
    ? spec.starterCode.replace("total_minutes + 0", 'total_minutes + session["minutes"]')
    : "def test_summary_totals(summary):\n    assert summary([30, 15])['total'] == 45\ndef test_rejected_report(summary):\n    assert summary([20, None])['rejected'] == 1";
  const run = await runLessonSandbox({ ...spec, timeoutMs: 30000 }, lessonId, solution);
  expect(run.passed).toBe(true);
  expect(currentLabAttempt(run)).toBe(true);
  expect(currentLabAttempt(createProofArtifactFromAttempt(run)!)).toBe(true);
  const old = { ...run, testResults: run.testResults.map(t => ({ ...t, id: t.id.replace("-v2-", "-") })) };
  expect(currentLabAttempt(old)).toBe(false);
  expect(currentLabAttempt(createProofArtifactFromAttempt(old)!)).toBe(false);
  expect(labDraftId(lessonId, "python")).not.toEqual(lessonId);
}, 35000);

it.each(["zero-files-folders", "zero-terminal", "zero-change-rerun", "zero-first-error", "lists", "dicts",
  "list-of-dicts", "strings-cleanup", "return", "core-review",
  "professional-review", "integration-review"])("keeps %s drafts but requires current results and artifacts", slug => {
  const lessonId = "lesson-python-" + slug;
  const spec = lessons.find(l => l.id === lessonId)!.workshop.miniProject.runnerSpec;
  expect(labDraftId(lessonId, "python")).toBe(lessonId);
  const run = { lessonId, language: spec.language, runMode: "run_checks", passed: true };
  for (const current of [false, true]) {
    const checks = [{ id: current ? spec.visibleTests[0].id : "python-" + slug + "-visible-check", passed: true }];
    expect(currentLabAttempt({ ...run, testResults: checks })).toBe(current);
    expect(currentLabAttempt({ ...run, visibleCheckResults: checks })).toBe(current);
  }
});

it.each(["decisions", "foundation-capstone", "functions-capstone", "api-caching",
  "why-functions", "def-call", "parameters", "print-vs-return"])(
  "separates earlier %s drafts and receipts from current checks", slug => {
    const lessonId = "lesson-python-" + slug;
    const spec = lessons.find(l => l.id === lessonId)!.workshop.miniProject.runnerSpec;
    expect(labDraftId(lessonId, "python")).toBe(["decisions", "foundation-capstone", "api-caching"].includes(slug) ? lessonId + ":v2" : lessonId);
    const run = { lessonId, language: spec.language, runMode: "run_checks", passed: true };
    const currentId = "python-" + slug + "-v3-visible-check";
    expect(spec.visibleTests[0].id).toBe(currentId);
    for (const version of ["", "-v2", "-v3"]) {
      const checks = [{ id: "python-" + slug + version + "-visible-check", passed: true }];
      expect(currentLabAttempt({ ...run, testResults: checks })).toBe(version === "-v3");
      expect(currentLabAttempt({ ...run, visibleCheckResults: checks })).toBe(version === "-v3");
    }
    expect(currentLabAttempt({ ...run, testResults: [{ id: currentId, passed: false }] })).toBe(false);
  }
);
