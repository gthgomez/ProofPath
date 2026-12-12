// @vitest-environment jsdom
import { expect, it, vi } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import { contentPack } from "@/content/seed";
import { getContentForRole } from "@/domain/role-routing";
import { createInitialProgress } from "@/domain/progress";
import { createReviewItem, recordReviewEvent } from "@/domain/review";
import { chooseActivity } from "@/ui/lesson-resume";
import { recommendedMission } from "@/ui/mission-priority";
import { SessionGoal, SessionProvider, sessionWork } from "@/ui/session-goal";
import { renderWithProviders, seedOnboardingComplete } from "./journey-helpers";

vi.mock("expo-router", () => import("./mocks/expo-router"));
vi.mock("@/sandbox/runner", () => import("./mocks/sandbox-runner"));
vi.mock("react-native-safe-area-context", () => import("./mocks/safe-area-context"));

it("can set and cancel a goal without a pending review", () => {
  seedOnboardingComplete();
  renderWithProviders(<SessionProvider><SessionGoal canReview={false} /></SessionProvider>);
  fireEvent.click(screen.getByRole("button", { name: "Set a session goal" }));
  expect(screen.queryByText("Review one skill")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Pass a Code Lab check" }));
  expect(screen.getByText(/0 of 0 checks passed/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Clear goal" }));
  expect(screen.getByText("Set a session goal")).toBeInTheDocument();
});

it("does not treat older or imported reviews as work in this session", () => {
  const progress = createInitialProgress();
  const now = "2026-05-01T00:00:00.000Z";
  const event = recordReviewEvent(createReviewItem("lesson", "lesson-python-zero-first-script", now), "good", now, true);
  progress.reviewEvents = [event, { ...event, id: "import", importedAt: now }];
  expect(sessionWork(progress, Date.parse(now))).toEqual({ passed: 0, checks: 0, reviews: 1, assisted: 1 });
  expect(sessionWork(progress, Date.parse(now) + 1).reviews).toBe(0);
});

it("prefers prepared missions while preserving the original path order for ties", () => {
  const progress = createInitialProgress();
  const role = getContentForRole(contentPack, progress.profile.roleTargetId);
  const first = role.projectMissions[0];
  const second = role.projectMissions[1];
  const pair = [first, second].map((mission, i) => ({
    ...mission,
    curriculum: { ...mission.curriculum!, supportedLessonIds: [role.lessons[i].id] }
  }));
  const scoped = { ...role, projectMissions: pair };
  expect(recommendedMission(scoped, progress)?.id).toBe(first.id);
  progress.placedOutLessonIds = [role.lessons[1].id];
  expect(recommendedMission(scoped, progress)?.id).toBe(second.id);
  progress.completedProjectMissionIds = [second.id];
  expect(recommendedMission(scoped, progress)?.id).toBe(first.id);
});

it("recommends the same draft on Today and Learn without reopening placed or completed activities", () => {
  const progress = createInitialProgress();
  const role = getContentForRole(contentPack, progress.profile.roleTargetId);
  const [first, completed, placed, pending] = role.lessons;
  progress.completedLessonIds = [completed.id];
  progress.placedOutLessonIds = [placed.id];
  const drafts = [placed.id, completed.id, "unrelated-draft"];
  expect(chooseActivity(role.lessons, progress, drafts)).toMatchObject({ next: first, resume: false });
  expect(chooseActivity(role.lessons, progress, [...drafts, pending.id])).toMatchObject({ next: pending, resume: true });
});
