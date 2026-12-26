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

// This is a draft-key version, distinct from the assessment version below.
// The old drafts remain available in the previous-work panel and backups.
const changedStarter = new Set([
  "lesson-python-loops", "lesson-python-pytest-ci", "lesson-python-decisions",
  "lesson-python-foundation-capstone", "lesson-python-api-caching"
]);

// The two earlier decision labs already have v2 receipts. Treat all new
// checks as one revision, including the compatible functions draft.
const currentChecks = new Set([
  "lesson-python-assignment", "lesson-python-numbers", "lesson-python-strings",
  "lesson-python-fstrings", "lesson-python-sqlite-persistence",
  "lesson-python-why-functions", "lesson-python-def-call", "lesson-python-parameters", "lesson-python-print-vs-return",
  "lesson-python-decisions", "lesson-python-foundation-capstone",
  "lesson-python-functions-capstone", "lesson-python-api-caching"
]);

// Keep compatible drafts editable. Every changed same-language grading
// contract needs a new receipt even when the editor and lesson ID stay put.
const revised = new Set([
  ...changedStarter,
  ...currentChecks,
  ...[
    "zero-files-folders", "zero-terminal", "zero-change-rerun", "zero-first-error",
    "lists", "dicts", "list-of-dicts",
    "strings-cleanup", "return", "core-review", "professional-review", "integration-review"
  ].map(slug => "lesson-python-" + slug)
]);

export function visibleCheckId(lessonId: string, slug: string): string {
  const version = currentChecks.has(lessonId) ? "-v3" : revised.has(lessonId) ? "-v2" : "";
  return slug + version + "-visible-check";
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
