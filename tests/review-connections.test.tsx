// @vitest-environment jsdom
import { expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { reviewConnections } from "@/content/python/review-connections";
import { contentPack } from "@/content/seed";
import { createInitialProgress } from "@/domain/progress";
import { createReviewItem } from "@/domain/review";
import { getReviewConnection } from "@/domain/review-connections";
import { getReviewCards } from "@/domain/review-queue";
import { getContentForRole } from "@/domain/role-routing";
import ReviewQueueScreen from "../app/review";
import { getQuizForLesson, readStoredProgress, renderWithProviders, seedStoredProgress } from "./journey-helpers";

vi.mock("expo-router", () => import("./mocks/expo-router"));
vi.mock("@/sandbox/runner", () => import("./mocks/sandbox-runner"));
vi.mock("react-native-safe-area-context", () => import("./mocks/safe-area-context"));

const content = getContentForRole(contentPack, "path-software-foundations");
const start = "2024-01-01T00:00:00.000Z";
const later = "2024-01-10T00:00:00.000Z";
const earlier = "lesson-python-decisions";
const current = "lesson-python-loops";
const item = { ...createReviewItem("lesson", current, start), repetitions: 1 };
const progress = { ...createInitialProgress(start), completedLessonIds: [earlier, current], reviewItems: [item] };

it("pairs every challenge with a completed earlier lesson in the actual path", () => {
  const levels = new Set<number>();
  for (const pair of reviewConnections) {
    const lesson = "lesson-python-" + pair.lesson;
    const state = { ...progress, completedLessonIds: [lesson, "lesson-python-" + pair.earlier], reviewItems: [{ ...item, targetId: lesson }] };
    const [card] = getReviewCards(content, state, later);
    expect(getReviewConnection(content, state, card), lesson).toMatchObject({ prompt: pair.prompt, hint: pair.hint });
    levels.add(content.lessons.find(candidate => candidate.id === lesson)!.curriculum!.level);
  }
  expect(levels.size).toBe(10);
});

it("avoids future reviews, first recall, repair, unearned prerequisites and lessons outside the current path", () => {
  const [card] = getReviewCards(content, progress, later);
  expect(getReviewConnection(content, progress, { ...card, isDue: false })).toBeUndefined();
  for (const lapses of [0, 1]) {
    expect(getReviewConnection(content, progress, { ...card, item: { ...item, repetitions: 0, lapses } })).toBeUndefined();
  }
  expect(getReviewConnection(content, { ...progress, completedLessonIds: [current], placedOutLessonIds: [earlier] }, card)).toBeUndefined();
  expect(getReviewConnection({ ...content, lessons: content.lessons.filter(lesson => lesson.id !== earlier) }, progress, card)).toBeUndefined();
});

it.each([true, false])("applies assistance %s to this review alone and keeps the scratchpad private", async assisted => {
  const completed = [earlier, current];
  const previous = { ...createReviewItem("lesson", earlier, start), dueAt: "2099-01-01T00:00:00.000Z" };
  seedStoredProgress({
    completedLessonIds: completed,
    durableLessonMiniProjectIds: completed,
    durableQuizIds: completed.map(id => getQuizForLesson(id).id),
    reviewItems: [previous, item]
  });
  renderWithProviders(<ReviewQueueScreen />);
  expect(await screen.findByText(/A delivery list/)).toBeInTheDocument();
  expect(screen.queryByText(/Both 6 and 5 qualify/)).toBeNull();
  fireEvent.change(screen.getByLabelText("Recall scratchpad"), { target: { value: "scratchpad-only" } });
  if (assisted) {
    fireEvent.click(screen.getByRole("button", { name: "Reveal answer hint" }));
    expect(await screen.findByText(/Both 6 and 5 qualify/)).toBeInTheDocument();
    await waitFor(() => expect(readStoredProgress()?.reviewItems.find(i => i.targetId === current)?.hintRevealed).toBe(true));
  }
  fireEvent.click(screen.getByRole("button", { name: "Rate recall Easy" }));
  await waitFor(() => expect(readStoredProgress()?.reviewEvents[0]?.intervalDays).toBe(assisted ? 1 : 7));
  const saved = readStoredProgress()!;
  expect(saved.reviewEvents).toHaveLength(1);
  expect(saved.reviewEvents[0].targetId).toBe(current);
  expect(Boolean(saved.reviewEvents[0].assisted)).toBe(assisted);
  expect(saved.reviewItems.find(i => i.targetId === earlier)).toEqual(previous);
  expect(JSON.stringify(saved)).not.toContain("scratchpad-only");
});
