import { execFileSync } from "node:child_process";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { level8Lessons } from "@/content/python/level-8";
import { currentLabAttempt, labDraftId } from "@/domain/lab-language";
import { runLessonSandbox } from "@/sandbox/runner";

const lesson = level8Lessons.find(item => item.id === "lesson-python-api-caching")!;
const spec = { ...lesson.workshop.miniProject.runnerSpec, timeoutMs: 30000 };
const complete = (body: string) => spec.starterCode.replace(
  '    raise NotImplementedError("Add the cache lookup and refresh")',
  body
);
const timestamps = `    if url in cache:
        saved, value = cache[url]
        if now - saved < ttl:
            return value
    response = client.get(url, timeout=5)
    if response.status_code != 200:
        raise ApiError()
    value = response.json()
    cache[url] = (now, value)
    return value`;
const deadlines = `    entry = cache.get(url)
    if entry is None or entry["until"] <= now:
        result = client.get(url)
        if result.status_code != 200:
            raise ApiError("unavailable")
        cache[url] = {"until": now + ttl, "value": result.json()}
    return cache[url]["value"]`;

beforeAll(() => { globalThis.__proofpathImportRuntimeModuleForTests = name => import(name); });
afterAll(() => { globalThis.__proofpathImportRuntimeModuleForTests = undefined; });

describe("cache behavior under a controlled clock", () => {
  it.each([["timestamps", timestamps], ["deadlines", deadlines]])("accepts %s and records current evidence", async (_, body) => {
    const run = await runLessonSandbox(spec, lesson.id, complete(body));
    expect(run.passed, run.stderr).toBe(true);
    expect(currentLabAttempt(run)).toBe(true);
    expect(labDraftId(lesson.id, "python")).not.toBe(lesson.id);
    expect(currentLabAttempt({
      ...run,
      testResults: [{ id: "python-api-caching-visible-check", passed: true }]
    })).toBe(false);
  }, 35000);

  it.each([
    ["no expiry", timestamps.replace("now - saved < ttl", "True")],
    ["late expiry", timestamps.replace("saved < ttl", "saved <= ttl")],
    ["fixed lifetime", timestamps.replace("saved < ttl", "saved < 5")],
    ["sliding expiry", timestamps.replace("return value", "cache[url] = (now, value)\n            return value")],
    ["unchecked first error", timestamps.replace("status_code != 200", "status_code != 200 and url in cache")],
    ["failed response cached", timestamps.replace("raise ApiError()", "cache[url] = (now, response.json())\n        raise ApiError()")],
    ["zero not reusable", timestamps.replace("saved < ttl", "saved < ttl and value != 0")],
    ["wrong key", timestamps.replace("    if url", "    url = 'sessions'\n    if url")],
    ["output alone", '    print("api cache passed")']
  ])("rejects %s", async (_, body) => {
    const run = await runLessonSandbox(spec, lesson.id, complete(body));
    expect(run.passed).toBe(false);
  }, 35000);
});

it("exercises the reference service over loopback against a temporary SQLite file", () => {
  execFileSync(process.env.PYTHON ?? "python3", ["-B", "checks.py", "--reference"], {
    cwd: "learning/python/service",
    timeout: 20000,
    stdio: "pipe"
  });
}, 25000);
