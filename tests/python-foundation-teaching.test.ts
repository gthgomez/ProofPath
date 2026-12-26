import { afterAll, beforeAll, expect, it } from "vitest";
import { contentPack } from "@/content/seed";
import { createInitialProgress, recordCodeRunAttempt } from "@/domain/progress";
import { userProgressSchema } from "@/domain/schemas";
import { runNativePythonProof } from "@/sandbox/native-python-proof-runner";
import { runLessonSandbox } from "@/sandbox/runner";

beforeAll(() => {
  globalThis.__proofpathImportRuntimeModuleForTests = name => import(name);
});

afterAll(() => {
  globalThis.__proofpathImportRuntimeModuleForTests = undefined;
});

function exercise(slug: string) {
  const id = "lesson-python-" + slug;
  const { workshop } = contentPack.lessons.find(item => item.id === id)!;
  const spec = { ...workshop.miniProject.runnerSpec, timeoutMs: 30000 };
  return {
    spec,
    practice: workshop.practice.starterCode,
    run: (code: string) => runLessonSandbox(spec, id, code),
    runFile: (code: string) => runLessonSandbox(spec, id, code, undefined, "run_file"),
    native: (code: string) => runNativePythonProof(spec, id, code)
  };
}

it("starts with a runnable greeting a beginner can personalize before grading", async () => {
  const { practice, runFile } = exercise("zero-files-folders");
  expect((await runFile(practice)).stdout.trim()).toBe("Hello!");
  expect((await runFile(practice.replace("Hello!", "Good day"))).stdout.trim()).toBe("Good day");
}, 35000);

it.each([
  ["zero-files-folders", "py", ".py"],
  ["zero-terminal", "python hello.py", "$ python hello.py"]
])("%s rejects extra or misleading lines on both Python paths", async (slug, expected, misconception) => {
  const { run, native } = exercise(slug);
  const line = `print("${expected}")`;
  for (const code of [line, `print("${misconception}")`, line + "\n" + line, line + '\nprint("extra")']) {
    expect(native(code).passed).toBe(code === line);
    expect((await run(code)).passed).toBe(code === line);
  }
}, 35000);

it("requires students to print the requested result in collections and decisions", async () => {
  for (const [slug, body, output] of [
    ["lists", 'topics = ["python", "git", "sql"]', "print(topics[1])"],
    ["dicts", 'session = {"minutes": 30, "topic": "python"}', 'print(session["topic"])'],
    ["list-of-dicts", 'sessions = [{"topic":"python", "minutes":30}, {"topic":"git", "minutes":15}]', 'print(sessions[1]["topic"])'],
    ["strings-cleanup", 'raw_topic = "  Python Basics  "\nclean_topic = raw_topic.strip().lower()\nslug = clean_topic.replace(" ", "-")', 'print(clean_topic)\nprint(slug)'],
    ["decisions", 'def label_session(minutes):\n    return "focus" if minutes >= 30 else "quick"\nminutes = 30\nlabel = label_session(minutes)', 'print(f"{label} session planned")']
  ]) {
    const { run } = exercise(slug);
    expect((await run(body)).passed, slug).toBe(false);
    const solved = await run(body + "\n" + output);
    expect(solved.passed, slug + " " + solved.stderr + " " + JSON.stringify(solved.testResults)).toBe(true);
  }
}, 35000);

it("accepts the guided edit and rejects constant answers before saving a pass", async () => {
  const { spec, run, practice } = exercise("loops");
  expect(spec.starterCode).toBe(practice);
  const correct = practice.replace("total_minutes + 0", 'total_minutes + session["minutes"]');
  const third = correct.replace("\n]", '\n    {"topic": "sql", "minutes": 20},\n]');
  for (const [source, expected] of [[correct, "45"], [third, "65"]]) {
    const hardcoded = await run(source.replace('total_minutes + session["minutes"]', expected));
    expect(hardcoded.testResults[0].passed).toBe(true);
    expect(hardcoded.passed).toBe(false);
    const failedProgress = recordCodeRunAttempt(createInitialProgress(), hardcoded);
    expect(failedProgress.completedLessonMiniProjectIds).not.toContain(hardcoded.lessonId);
    const solved = await run(source);
    expect(solved.passed, solved.stderr).toBe(true);
    expect(solved.stdout.split("\n")[0]).toBe(expected);
    const saved = userProgressSchema.parse(JSON.parse(JSON.stringify(recordCodeRunAttempt(failedProgress, solved))));
    expect(saved.completedLessonMiniProjectIds).toContain(solved.lessonId);
  }
  expect((await run(practice)).passed).toBe(false);
  expect((await run(correct.replace('total_minutes + session["minutes"]', 'session["minutes"]'))).passed).toBe(false);
}, 35000);
