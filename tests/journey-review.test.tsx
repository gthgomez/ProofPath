// @vitest-environment jsdom
import { expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { createReviewItem } from "@/domain/review";
import ReviewQueueScreen from "../app/review";
import { getQuizForLesson, readStoredProgress, renderWithProviders, seedStoredProgress } from "./journey-helpers";

vi.mock("expo-router", () => import("./mocks/expo-router"));
vi.mock("@/sandbox/runner", () => import("./mocks/sandbox-runner"));
vi.mock("react-native-safe-area-context", () => import("./mocks/safe-area-context"));

it.each([true, false])("schedules a due question with hint usage %s", async assisted => {
  const quiz = getQuizForLesson("lesson-python-zero-first-script");
  seedStoredProgress({
    completedQuizIds: [quiz.id],
    durableQuizIds: [quiz.id],
    reviewItems: [createReviewItem("quiz", quiz.id, "2024-01-01T12:00:00.000Z")]
  });
  const first = renderWithProviders(<ReviewQueueScreen />);
  const reveal = await screen.findByRole("button", { name: "Reveal answer hint" });
  expect(screen.queryByText("Assisted recall")).toBeNull();
  if (assisted) {
    fireEvent.click(reveal);
    expect(screen.getByText("Assisted recall")).toBeInTheDocument();
    await waitFor(() => expect(readStoredProgress()?.reviewItems[0]?.hintRevealed).toBe(true));
    first.unmount();
    renderWithProviders(<ReviewQueueScreen />);
    expect(await screen.findByText("Assisted recall")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Reveal answer hint" })).toBeNull();
  }
  fireEvent.click(screen.getByRole("button", { name: "Rate recall Easy" }));
  await waitFor(() => expect(readStoredProgress()?.reviewEvents[0]?.intervalDays).toBe(assisted ? 1 : 3));
  expect(Boolean(readStoredProgress()?.reviewEvents[0]?.assisted)).toBe(assisted);
  expect(readStoredProgress()?.reviewItems[0]?.hintRevealed).toBeUndefined();
  expect(screen.getByText("Nothing due yet")).toBeInTheDocument();
});
