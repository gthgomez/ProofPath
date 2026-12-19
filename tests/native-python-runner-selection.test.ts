import { describe, expect, it } from "vitest";
import { challenges, independentSpec } from "@/content/python/independent";
import { contentPack } from "@/content/seed";
import { canRunNativePythonProof, runNativePythonProof } from "@/sandbox/native-python-proof-runner";
import type { LessonRunnerSpec } from "@/domain/types";

/**
 * Regression: comment-only verifier checks (the level-0 teaching style) were
 * rejected by canRunNativePythonProof, so the first lessons a beginner meets —
 * including the sample lesson — silently fell to the WebView Pyodide runner.
 * On offline devices whose Pyodide cold boot exceeds the startup allowance,
 * every check timed out (observed three consecutive 24000ms timeouts on an
 * offline Android emulator, 2026-10-11).
 *
 * Both the authored starter and edited source must fit the offline grammar.
 */
describe("native python runner selection", () => {
  // Lessons whose specs deliberately require the WebView Pyodide runner:
  // control flow, is/is not identity checks, method-chain assertions —
  // anything the offline regex runner cannot execute or evaluate. Move a
  // lesson into or out of this set only after confirming its checks still
  // pass and fail honestly on the offline runner.
  const WEBVIEW_PYTHON_LESSONS = new Set([
    "lesson-python-literals",
    "lesson-python-strings",
    "lesson-python-lists",
    "lesson-python-dicts",
    "lesson-python-decisions",
    "lesson-python-ci-precommit",
    "lesson-python-list-of-dicts",
    "lesson-python-loops",
    "lesson-python-foundation-capstone",
    "lesson-python-strings-cleanup",
    "lesson-python-module-guard",
    "lesson-python-def-call",
    "lesson-python-parameters",
    "lesson-python-return",
    "lesson-python-print-vs-return",
    "lesson-python-functions-capstone",
    "lesson-python-functions",
    "lesson-python-read-traceback",
    "lesson-python-nameerror",
    "lesson-python-valueerror",
    "lesson-python-try-except",
    "lesson-python-breakpoint-debugger",
    "lesson-python-assertions",
    "lesson-python-debugging-capstone",
    "lesson-python-import",
    "lesson-python-file-input",
    "lesson-python-parser-tests",
    "lesson-python-cli-arguments",
    "lesson-python-file-backed-cli",
    "lesson-python-cli-polish",
    "lesson-python-output-file",
    "lesson-python-rejected-row-report",
    "lesson-python-core-review",
    "lesson-python-project-structure",
    "lesson-python-dataclass-models",
    "lesson-python-json-reports",
    "lesson-python-logging-errors",
    "lesson-python-pyproject-metadata",
    "lesson-python-pytest-ci",
    "lesson-python-installable-cli",
    "lesson-python-virtual-env",
    "lesson-python-config-files",
    "lesson-python-professional-review",
    "lesson-python-type-hints",
    "lesson-python-regex-validation",
    "lesson-python-oop-service",
    "lesson-python-api-client",
    "lesson-python-testing-mocks",
    "lesson-python-integration-capstone",
    "lesson-python-integration-review",
    "lesson-python-api-retry",
    "lesson-python-rate-limiting",
    "lesson-python-api-caching",
    "lesson-python-circuit-breaker",
    "lesson-python-portfolio-proof",
    "lesson-python-env-config",
    "lesson-python-ci-workflow",
    "lesson-python-secrets-management",
    "lesson-python-deployment-strategies",
    "lesson-python-monitoring-basics"
  ]);

  it("selects the offline regex runner for every runnable python lesson at level 0", () => {
    const lessons = contentPack.lessons.filter((candidate) => (
      candidate.curriculum
      && candidate.curriculum.level === 0
      && candidate.workshop.miniProject.runnerSpec?.language === "python"
    ));

    expect(lessons.length).toBeGreaterThan(0);
    for (const lesson of lessons) {
      const spec = lesson.workshop.miniProject.runnerSpec as LessonRunnerSpec;
      expect(canRunNativePythonProof(spec), lesson.id).toBe(true);
    }
  });

  it("pins the runner selection for every runnable python lesson at every level (no silent flips)", () => {
    const lessons = contentPack.lessons.filter((candidate) => (
      candidate.workshop.miniProject.runnerSpec?.language === "python"
    ));

    expect(lessons.length).toBeGreaterThan(WEBVIEW_PYTHON_LESSONS.size);
    for (const lesson of lessons) {
      const spec = lesson.workshop.miniProject.runnerSpec as LessonRunnerSpec;
      const expectedNative = !WEBVIEW_PYTHON_LESSONS.has(lesson.id);
      expect(
        canRunNativePythonProof(spec),
        `${lesson.id} runner selection changed — if intended, update WEBVIEW_PYTHON_LESSONS deliberately`
      ).toBe(expectedNative);
    }
  });

  it("keeps the sample lesson runnable end to end on the offline runner: shipped fails, solved passes", () => {
    const lesson = contentPack.lessons.find((candidate) => candidate.id === "lesson-python-zero-first-script");
    expect(lesson).toBeDefined();
    const spec = lesson!.workshop.miniProject.runnerSpec as LessonRunnerSpec;

    const shipped = runNativePythonProof(spec, lesson!.id, spec.starterCode, "2026-10-11T12:00:00.000Z");
    expect(shipped.passed).toBe(false);

    const solved = runNativePythonProof(spec, lesson!.id, 'print("first run")', "2026-10-11T12:00:00.000Z");
    expect(solved.passed).toBe(true);
  });

  it("reports the syntax-error lesson's shipped starter as a Python syntax error, not an unsupported expression", () => {
    const lesson = contentPack.lessons.find((candidate) => candidate.id === "lesson-python-zero-first-error");
    expect(lesson).toBeDefined();
    const spec = lesson!.workshop.miniProject.runnerSpec as LessonRunnerSpec;

    const shipped = runNativePythonProof(spec, lesson!.id, spec.starterCode, "2026-10-11T12:00:00.000Z");
    expect(shipped.passed).toBe(false);
    expect(shipped.stderr).toContain("SyntaxError: unterminated string literal");
    expect(shipped.diagnostics.some((diagnostic) => diagnostic.id === "python-syntax-error")).toBe(true);

    const fixed = runNativePythonProof(spec, lesson!.id, 'print("fixed syntax")', "2026-10-11T12:00:00.000Z");
    expect(fixed.passed).toBe(true);
  });

  it.each(Object.entries(challenges))("uses the full interpreter for open-ended %s challenges", (key, task) => {
    expect(canRunNativePythonProof(independentSpec(key), task.example)).toBe(false);
  });

  it("checks edited code even when the original lesson fits the fast path", () => {
    const spec = contentPack.lessons.find(l => l.id === "lesson-python-zero-first-script")!.workshop.miniProject.runnerSpec;
    expect(canRunNativePythonProof(spec, 'print("first run")')).toBe(true);
    expect(canRunNativePythonProof(spec, 'print("[hello]")')).toBe(true);
    for (const source of [
      'values = [1, 2]', 'row = {"minutes": 30}', 'print(values[0])',
      'print("FIRST RUN".lower())', 'print(int("5"))', 'print(f"{1 + 2}")',
      'if True:\n    print("first run")', 'for item in values:\n    print(item)'
    ]) {
      expect(canRunNativePythonProof(spec, source), source).toBe(false);
    }
  });

  it("identifies the type error in the starter and lets full Python handle int conversion", () => {
    const lesson = contentPack.lessons.find(l => l.id === "lesson-python-typeerror")!;
    const spec = lesson.workshop.miniProject.runnerSpec;
    expect(runNativePythonProof(spec, lesson.id, spec.starterCode).stderr).toContain("TypeError");
    expect(canRunNativePythonProof(spec, spec.starterCode.replace("minutes_str +", "int(minutes_str) +"))).toBe(false);
  });

  it("routes lesson-python-strings to the WebView runner because its checks use method chains", () => {
    const lesson = contentPack.lessons.find((candidate) => candidate.id === "lesson-python-strings");
    expect(lesson).toBeDefined();
    const spec = lesson!.workshop.miniProject.runnerSpec as LessonRunnerSpec;
    expect(canRunNativePythonProof(spec)).toBe(false);
  });

  it("fails and awards no proof when learner code references an undefined variable in an f-string", () => {
    const lesson = contentPack.lessons.find((candidate) => candidate.id === "lesson-python-zero-first-script");
    expect(lesson).toBeDefined();
    const spec = lesson!.workshop.miniProject.runnerSpec as LessonRunnerSpec;

    const invalidFStringCode = [
      'message = f"Hello {non_existent_var}"',
      "print(message)"
    ].join("\n");

    const result = runNativePythonProof(spec, lesson!.id, invalidFStringCode, "2026-11-06T12:00:00.000Z");
    expect(result.passed).toBe(false);
    expect(result.score).toBe(0);
    expect(result.stderr).toContain("NameError: name 'non_existent_var' is not defined");
    expect(result.diagnostics.some((d) => d.id === "python-name-error")).toBe(true);
  });
});

it("defers unexpected indentation and preserves Python boolean arithmetic", () => {
  const lesson = contentPack.lessons.find(l => l.id === "lesson-python-zero-files-folders")!;
  const spec = lesson.workshop.miniProject.runnerSpec;
  expect(canRunNativePythonProof(spec, '    print("py")')).toBe(false);
  expect(canRunNativePythonProof(spec, '  # comment\nprint("py")')).toBe(true);
  const result = runNativePythonProof(spec, lesson.id, "print(True + 1)");
  expect(result.stdout.trim()).toBe("2");
});
