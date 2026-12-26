import { afterAll, beforeAll, expect, it } from "vitest";
import { projects, skillEvidence } from "@/content/python/fieldwork";
import { retrievalTasks } from "@/content/python/retrieval";
import { rehearsalSpec } from "@/content/python/rehearsals";
import { contentPack } from "@/content/seed";
import { pythonReviewDate } from "@/domain/python-review";
import { createInitialProgress, getLocallyCheckedLessonIds, recordCodeRunAttempt } from "@/domain/progress";
import { runLessonSandbox } from "@/sandbox/runner";

beforeAll(() => { globalThis.__proofpathImportRuntimeModuleForTests = name => import(name); });
afterAll(() => { globalThis.__proofpathImportRuntimeModuleForTests = undefined; });
it("keeps all six projects linked to current lessons and covers the nine review criteria", () => {
  const ids = contentPack.projectMissions.filter(m => m.trackId === "track-python").map(m => m.id);
  expect(Object.keys(projects).sort()).toEqual(ids.sort());
  const active = new Set(contentPack.modules.filter(m => m.trackId === "track-python").flatMap(m => m.lessonIds));
  for (const brief of Object.values(projects)) {
    expect(brief.prepare.length).toBeGreaterThan(0);
    for (const slug of brief.prepare) expect(active.has("lesson-python-" + slug),slug).toBe(true);
  }
  expect(projects["mission-cli-study-tracker"]!.prepare).toEqual(expect.arrayContaining(["file-input", "parser-tests", "cli-polish"]));
  expect(new Set(skillEvidence.map(([name]) => name)).size).toBe(9);
});
it("starts a week at a current local pass and keeps history without reclassifying it", async () => {
  const id = "lesson-python-decisions";
  const spec = contentPack.lessons.find(l => l.id === id)!.workshop.miniProject.runnerSpec;
  const at = "2026-12-29T09:05:00Z";
  const run = await runLessonSandbox({ ...spec, timeoutMs: 30000 }, id, spec.starterCode.replace("> 30", ">= 30"),at);
  expect(run.passed).toBe(true);
  const initial = createInitialProgress(at);
  const old = { ...run, testResults: run.testResults.map(t => ({ ...t, id: t.id.replace("-v3-", "-v2-") })) };
  const historical = recordCodeRunAttempt(initial, old, at);
  expect(historical.completedLessonMiniProjectIds).toContain(id);
  expect(getLocallyCheckedLessonIds(historical)).not.toContain(id);
  const time = Date.parse("2027-01-05T09:05:00Z");
  const current = recordCodeRunAttempt(initial, run,at);
  expect(pythonReviewDate(current, id)).toBe(time);
  expect(pythonReviewDate({ ...current, codeRunAttempts: [] }, id)).toBe(time);
  expect(pythonReviewDate({ ...current, codeRunAttempts: [{...run, createdAt: "2027-01-08T11:20:00Z"},run] }, id)).toBe(time);
  for (const progress of [historical, { ...initial, placedOutLessonIds: [id] },
    recordCodeRunAttempt(initial, { ...run, importedAt: at }, at),
    recordCodeRunAttempt(initial, { ...run, passed: false }, at),
    recordCodeRunAttempt(initial, { ...run, runMode: "run_file" }, at),
    { ...current, codeRunAttempts: [], evidenceItems: current.evidenceItems.map(i => ({...i, importedAt: at})) }
  ]) expect(pythonReviewDate(progress,id)).toBeUndefined();
},35000);
it.each([
  ["decisions", "def low(quantity,minimum): return quantity <= minimum", "def low(quantity, minimum): return quantity == minimum"],
  ["foundation-capstone", "def delays(minutes): return sum(minutes), sum(v > 5 for v in minutes)", "def delays(minutes): return sum(minutes), sum(v >= 5 for v in minutes)"],
  ["functions-capstone", "def risky(gap,minimum): return gap < minimum\ndef count_risks(gaps,minimum): return sum(risky(g,minimum) for g in gaps)", "def risky(gap,minimum): return gap <= minimum\ndef count_risks(gaps,minimum): return sum(risky(g,minimum) for g in gaps)"]
])("checks the new rule for %s", async (slug, good, bad) => {
  const id = "lesson-python-" + slug;
  const spec = { ...rehearsalSpec(retrievalTasks[id]!), timeoutMs: 30000 };
  expect((await runLessonSandbox(spec,id,good)).passed).toBe(true);
  expect((await runLessonSandbox(spec,id,bad)).passed).toBe(false);
},35000);
