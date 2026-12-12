// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { SafeAreaProvider } from "react-native-safe-area-context";
import LearningPathScreen from "../app/path";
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
