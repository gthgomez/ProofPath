// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { SafeAreaProvider } from "react-native-safe-area-context";
import LearningPathScreen from "../app/path";
import { contentPack } from "@/content/seed";
import { buildPlacement } from "@/domain/placement";
import { createInitialProgress } from "@/domain/progress";
import { getContentForRole } from "@/domain/role-routing";
import { ProgressProvider } from "@/state/progress-provider";
import { readStoredProgress, seedOnboardingComplete } from "./journey-helpers";

vi.mock("expo-router", () => import("./mocks/expo-router"));
vi.mock("@/sandbox/runner", () => import("./mocks/sandbox-runner"));
vi.mock("react-native-safe-area-context", () => import("./mocks/safe-area-context"));

it("keeps choices when going back and lets Escape cancel without granting placement", async () => {
  seedOnboardingComplete();
  render(<SafeAreaProvider><ProgressProvider><LearningPathScreen /></ProgressProvider></SafeAreaProvider>);
  const trigger = (await screen.findAllByRole("button", { name: /Placement:/ }))[0];
  trigger.focus();
  fireEvent.click(trigger);
  const dialog = await screen.findByRole("dialog", { name: "Placement test" });
  const question = within(dialog).getByText(/Question 1 of/);
  await waitFor(() => expect(question).toHaveFocus());
  const option = within(dialog).getAllByRole("button")[1];
  const choice = option.textContent!;
  fireEvent.click(option);
  fireEvent.click(within(dialog).getByRole("button", { name: "Submit Answer" }));
  fireEvent.click(within(dialog).getByRole("button", { name: "Previous question" }));
  expect(within(dialog).getByRole("button", { name: choice })).toHaveAttribute("aria-pressed", "true");
  fireEvent.keyUp(document, { key: "Escape" });
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(trigger).toHaveFocus();
  expect(readStoredProgress()?.placedOutLessonIds ?? []).toEqual([]);
});

it("submits the actual selections and places out only the tested skills", async () => {
  seedOnboardingComplete();
  const role = getContentForRole(contentPack);
  const questions = buildPlacement(role, role.tracks[0].id, createInitialProgress());
  render(<SafeAreaProvider><ProgressProvider><LearningPathScreen /></ProgressProvider></SafeAreaProvider>);
  fireEvent.click((await screen.findAllByRole("button", { name: /Placement:/ }))[0]);
  const dialog = within(await screen.findByRole("dialog", { name: "Placement test" }));
  for (const question of questions) {
    fireEvent.click(dialog.getByRole("button", { name: question.choices[question.correctIndex] }));
    fireEvent.click(dialog.getByRole("button", { name: /Submit Answer|Finish Test/ }));
  }
  expect(await dialog.findByText(/These lessons are marked placed out/)).toBeInTheDocument();
  const progress = readStoredProgress();
  expect(progress?.placedOutLessonIds).toEqual(questions.map(q => q.lessonId));
  expect(progress?.placedOutQuizIds).toEqual(questions.map(q => q.quizId));
  expect(progress?.completedLessonIds).toEqual([]);
  expect(progress?.codeRunAttempts).toEqual([]);
});
