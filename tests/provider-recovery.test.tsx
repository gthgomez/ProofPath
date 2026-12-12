// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, it } from "vitest";
import { createProgressBackup } from "@/domain/progress-backup";
import { createInitialProgress } from "@/domain/progress";
import { ProgressProvider, useProgress } from "@/state/progress-provider";
import { RESTORE_JOURNAL_KEY } from "@/storage/draft-store.shared";

let session: ReturnType<typeof useProgress>;
function Probe() {
  session = useProgress();
  return <span>Workspace ready</span>;
}

beforeEach(() => window.localStorage.clear());

it("does not expose editor routes when the journal is unresolved and retries without resetting data", async () => {
  window.localStorage.setItem(RESTORE_JOURNAL_KEY, "broken");
  render(<ProgressProvider><Probe /></ProgressProvider>);
  const retry = await screen.findByRole("button", { name: "Retry recovery" });
  expect(screen.queryByText("Workspace ready")).toBeNull();
  expect(window.localStorage.getItem(RESTORE_JOURNAL_KEY)).toBe("broken");
  window.localStorage.removeItem(RESTORE_JOURNAL_KEY);
  fireEvent.click(retry);
  expect(await screen.findByText("Workspace ready")).toBeInTheDocument();
});

it("excludes competing restores, reset and stale callbacks from the pre-import profile", async () => {
  render(<ProgressProvider><Probe /></ProgressProvider>);
  const old = session;
  const backup = createProgressBackup(createInitialProgress(), { sample: { status: "draft", code: "new" } });
  await act(async () => {
    const operation = old.restoreBackup(backup);
    old.dismissTour();
    await old.resetLocalProgress();
    expect((await old.restoreBackup(backup)).ok).toBe(false);
    expect((await operation).ok).toBe(true);
  });
  await act(async () => old.dismissTour());
  expect(session.progress.profile.dashboardTourDismissed).toBeFalsy();
  expect(session.progress.restoreTransactionId).toBeTruthy();
  await act(async () => session.dismissTour());
  expect(session.progress.profile.dashboardTourDismissed).toBe(true);
});

it("refuses stale saves from a tab opened before another profile was installed", async () => {
  render(<ProgressProvider><Probe /></ProgressProvider>);
  const replacement = { ...createInitialProgress(), restoreTransactionId: "external" };
  window.localStorage.setItem("proofpath.progress.v1", JSON.stringify(replacement));
  await act(async () => session.dismissTour());
  expect(screen.getByRole("button", { name: "Retry recovery" })).toBeInTheDocument();
  expect(JSON.parse(window.localStorage.getItem("proofpath.progress.v1")!)).toEqual(replacement);
  fireEvent.click(screen.getByRole("button", { name: "Retry recovery" }));
  expect(await screen.findByText("Workspace ready")).toBeInTheDocument();
  expect(session.progress.restoreTransactionId).toBe("external");
});

it("migrates legacy web aliases and earned access without replaying imported attempts", async () => {
  const legacy = {
    ...createInitialProgress(),
    profile: { roleTargetId: "role-python-fullstack" },
    completedLessonIds: ["lesson-python-values"],
    completedQuizIds: ["quiz-python-lists"],
    completedLessonMiniProjectIds: ["lesson-python-lists"],
    quizAttempts: [{
      id: "old-claim", quizId: "quiz-python-loops", selectedChoiceIndexes: [0],
      passed: true, score: 100, importedAt: "2026-04-01", attemptedAt: "2026-03-01"
    }]
  };
  window.localStorage.setItem("careerforge.progress.v1", JSON.stringify(legacy));
  const first = render(<ProgressProvider><Probe /></ProgressProvider>);
  expect(session.progress.profile.roleTargetId).toBe("path-backend-api-data");
  expect(session.progress.completedLessonIds).toContain("lesson-python-lists");
  expect(session.progress.placedOutLessonIds).toContain("lesson-python-zero-first-script");
  expect(session.progress.completedQuizIds).not.toContain("quiz-python-loops");
  await act(async () => session.dismissTour());
  const before = session.progress;
  first.unmount();
  render(<ProgressProvider><Probe /></ProgressProvider>);
  expect(session.progress.durableQuizIds).toEqual(before.durableQuizIds);
  expect(session.progress.placedOutLessonIds).toEqual(before.placedOutLessonIds);
  expect(session.progress.completedLessonIds).toEqual(before.completedLessonIds);
});
