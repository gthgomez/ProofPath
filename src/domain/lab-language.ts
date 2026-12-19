import type { RunnerLanguage } from "./types";

// Before the Python lab conversion these IDs stored JavaScript, even when no
// run existed. Never infer the draft language by inspecting a beginner's code.
const convertedLabs = new Set([
  "lesson-python-portfolio-proof",
  "lesson-python-env-config",
  "lesson-python-ci-workflow",
  "lesson-python-secrets-management",
  "lesson-python-deployment-strategies",
  "lesson-python-monitoring-basics"
]);

/** Leave the previous key intact so both editions survive portable backup. */
export function labDraftId(lessonId: string, language: RunnerLanguage): string {
  if (language !== "python") return lessonId;
  if (changedStarter.has(lessonId)) return lessonId + ":v2";
  return convertedLabs.has(lessonId) ? lessonId + ":python" : lessonId;
}

export function isCurrentLabLanguage(run: { lessonId: string; language: RunnerLanguage }): boolean {
  return !convertedLabs.has(run.lessonId) || run.language === "python";
}

// Earlier checks accepted a constant total or a list of test names. Keep
// those achievements in history without describing them as current proof.
const changedStarter = new Set(["lesson-python-loops", "lesson-python-pytest-ci"]);

// Keep compatible drafts editable. Every changed same-language grading
// contract needs a new receipt even when the editor and lesson ID stay put.
const revised = new Set([
  ...changedStarter,
  ...[
    "zero-files-folders", "zero-terminal", "zero-change-rerun", "zero-first-error",
    "lists", "dicts", "list-of-dicts", "decisions", "foundation-capstone",
    "strings-cleanup", "return", "core-review", "professional-review", "integration-review"
  ].map(slug => "lesson-python-" + slug)
]);

export function visibleCheckId(lessonId: string, slug: string): string {
  return slug + (revised.has(lessonId) ? "-v2" : "") + "-visible-check";
}

export function needsFreshProof(lessonId: string): boolean {
  return revised.has(lessonId) || convertedLabs.has(lessonId);
}

type CheckSummary = { id: string; passed: boolean };
export function currentLabAttempt(run: {
  lessonId: string; language: RunnerLanguage; passed: boolean; runMode: string;
  testResults?: CheckSummary[]; visibleCheckResults?: CheckSummary[];
}): boolean {
  if (!isCurrentLabLanguage(run)) return false;
  if (!revised.has(run.lessonId) || run.runMode !== "run_checks" || !run.passed) return true;
  const id = visibleCheckId(run.lessonId, run.lessonId.slice("lesson-".length));
  return (run.testResults ?? run.visibleCheckResults ?? []).some(check => check.id === id && check.passed);
}
