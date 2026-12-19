// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PythonTrace } from "@/components/PythonTrace";

vi.mock("expo-router", () => import("./mocks/expo-router"));
vi.mock("react-native-safe-area-context", () => import("./mocks/safe-area-context"));

const button = (name: string) => screen.getByRole("button", { name });
const click = (name: string) => fireEvent.click(button(name));

describe("Worked trace controls", () => {
  afterEach(() => { vi.useRealTimers(); });

  it("shows the learner's prediction and resets position when changing lesson", () => {
    const view = render(<PythonTrace lessonId="lesson-python-return" />);
    click("Show worked trace");
    click("Predict 4");
    click("Next line");
    click("Next line");
    click("Next line");
    expect(screen.getByText(/Inside double/)).toBeInTheDocument();
    expect(screen.getByText("n")).toBeInTheDocument();
    click("Next line");
    expect(screen.queryByText("n")).toBeNull();
    expect(screen.getByText("score")).toBeInTheDocument();
    click("Next line");
    expect(screen.getByText(/Compare your prediction/)).toBeInTheDocument();
    click("Start over");
    expect(screen.queryByText(/Your prediction/)).toBeNull();
    view.rerender(<PythonTrace lessonId="lesson-python-assignment" />);
    expect(button("Show worked trace")).toHaveAttribute("aria-expanded", "false");
    view.rerender(<PythonTrace lessonId="unrelated" />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("pauses, steps back, changes speed and cancels timers on collapse", () => {
    vi.useFakeTimers();
    const tick = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });
    render(<PythonTrace lessonId="lesson-python-loops" />);
    click("Show worked trace");
    click("Predict 60");
    click("Play trace");
    tick(3000);
    click("Pause trace");
    tick(10000);
    expect(screen.getByText(/Step 1 of 9/)).toBeInTheDocument();
    click("Speed 1×");
    click("Play trace");
    tick(1500);
    expect(screen.getByText(/Step 2 of 9/)).toBeInTheDocument();
    click("Previous line");
    tick(6000);
    expect(screen.getByText(/Step 1 of 9/)).toBeInTheDocument();
    click("Play trace");
    for (let i = 0; i < 8; i++) tick(1500);
    expect(screen.getByText(/You predicted it/)).toBeInTheDocument();
    expect(button("Next line")).toHaveAttribute("aria-disabled", "true");
    click("Start over");
    click("Play trace");
    click("Hide worked trace");
    tick(6000);
    click("Show worked trace");
    expect(screen.queryByText(/Step 1 of 9/)).toBeNull();
    expect(button("Previous line")).toHaveAttribute("aria-disabled", "true");
  });
});
