import { currentLabAttempt } from "./lab-language";
import type { UserProgress } from "./types";

// Only local, current, successful checks start the clock. Imported artifacts,
// placement and earlier revisions can never trigger a new retention claim.
// Keep the earliest qualifying receipt even after a new practice run.
export function pythonReviewDate(progress: UserProgress, lessonId: string): number | undefined {
  let first = Infinity;
  function include(stamp: string) {
    const time = Date.parse(stamp);
    if (Number.isFinite(time)) first = Math.min(first, time);
  }
  for (const run of progress.codeRunAttempts) {
    if (run.lessonId === lessonId && run.runMode === "run_checks" && run.passed && !run.importedAt
        && run.language === "python" && currentLabAttempt(run)) include(run.createdAt);
  }
  for (const item of progress.evidenceItems) {
    const proof = item.proofArtifact;
    if (item.trust === "auto_verified_code_lab" && !item.importedAt && item.linkedLessonId === lessonId
        && proof && proof.lessonId === lessonId && !proof.importedAt && proof.passed
        && proof.language === "python" && proof.runMode === "run_checks" && currentLabAttempt(proof)) include(proof.createdAt);
  }
  return Number.isFinite(first) ? first + 7 * 24 * 60 * 60 * 1000 : undefined;
}
