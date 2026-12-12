// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, screen } from "@testing-library/react";
import { getEditorDraft, saveEditorDraft } from "@/storage/draft-store";
import { __setSandboxOutcome } from "./mocks/sandbox-runner";
import {
  answerQuiz,
  clearStoredProgress,
  clickRunChecks,
  continueForward,
  getQuizForLesson,
  getQuizSubmitButton,
  renderLessonScreen,
  readStoredProgress,
  seedOnboardingComplete
} from "./journey-helpers";

vi.mock("expo-router", () => import("./mocks/expo-router"));
vi.mock("@/sandbox/runner", () => import("./mocks/sandbox-runner"));
vi.mock("react-native-safe-area-context", () => import("./mocks/safe-area-context"));

const LESSON_ID = "lesson-python-zero-files-folders";

describe("lesson stepper journey", () => {
  beforeEach(() => {
    clearStoredProgress();
    seedOnboardingComplete();
    __setSandboxOutcome("pass");
  });

  it("walks the full five-step workflow from Understand to Evidence", { timeout: 20000 }, async () => {
    renderLessonScreen(LESSON_ID);

    // Step 1: Understand — later steps are locked until prerequisites complete.
    expect(screen.getByText("Step 1 of 5: UNDERSTAND")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Understand step" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Checkpoint step" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Evidence step" })).toBeDisabled();

    // Step 2: Experiment (practice).
    await continueForward();
    expect(screen.getByText("Step 2 of 5: EXPERIMENT")).toBeInTheDocument();

    // Step 3: Apply (Code Lab). Checkpoint stays locked until the check passes.
    await continueForward();
    expect(screen.getByText("Step 3 of 5: CODE LAB")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Checkpoint step" })).toBeDisabled();

    // Run the Code Lab check (sandbox test double passes).
    await clickRunChecks();
    expect(await screen.findByText("Add evidence now")).toBeInTheDocument();
    expect(screen.getByText(/Local check saved/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Take checkpoint" })).toBeEnabled();

    // Step 4: Checkpoint — answer the quiz and submit.
    fireEvent.click(screen.getByRole("button", { name: "Take checkpoint" }));
    expect(screen.getByText("Step 4 of 5: CHECKPOINT")).toBeInTheDocument();

    const quiz = getQuizForLesson(LESSON_ID);
    expect(getQuizSubmitButton()).toBeDisabled();
    await answerQuiz(quiz);
    const submitButton = getQuizSubmitButton();
    expect(submitButton).toBeEnabled();
    fireEvent.click(submitButton);

    expect(await screen.findByText("Checkpoint passed", { selector: "h1" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save evidence" })).toBeEnabled();

    // Step 5: Evidence — the lesson is complete, so the CTA offers the next lesson.
    fireEvent.click(screen.getByRole("button", { name: "Save evidence" }));
    expect(screen.getByText("Step 5 of 5: EVIDENCE")).toBeInTheDocument();
    expect(await screen.findByRole("button", { name: "Next lesson" })).toBeInTheDocument();
  });

  it("unlocks the Checkpoint stepper tab only after the Code Lab check passes", async () => {
    renderLessonScreen(LESSON_ID);

    expect(screen.getByRole("button", { name: "Checkpoint step" })).toBeDisabled();

    await continueForward();
    await continueForward();
    await clickRunChecks();

    expect(await screen.findByText("Add evidence now")).toBeInTheDocument();
    expect(screen.getByText(/Local check saved/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Checkpoint step" })).toBeEnabled();
  });

  it("hands edited practice code to the Code Lab without grading it", async () => {
    renderLessonScreen(LESSON_ID);
    await continueForward();

    const practiceInput = await screen.findByLabelText("Practice code editor");
    fireEvent.change(practiceInput, { target: { value: "print('practice transfer')" } });
    fireEvent.click(screen.getByRole("button", { name: "Open this code in Code Lab" }));

    expect(await screen.findByText("Step 3 of 5: CODE LAB")).toBeInTheDocument();
    expect(screen.getByLabelText("python code editor")).toHaveValue("print('practice transfer')");
    // Handoff only moves code; it must not fabricate a passing check.
    expect(screen.queryByText("Check passed")).not.toBeInTheDocument();
  });

  it("renders fluency reps on a depth-bearing lesson's practice step", async () => {
    // This lesson has a `depth` block and two practice reps. The reps used to
    // render only in the non-depth branch, so depth lessons never saw them.
    renderLessonScreen(LESSON_ID);
    await continueForward();

    expect(await screen.findByText("Fluency reps")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Show 2 reps" })).toBeInTheDocument();
  });

  it("keeps an existing draft during practice and asks before replacing it", async () => {
    const saved = "print('existing')";
    const example = "print('practice')";
    await saveEditorDraft(LESSON_ID, saved);
    renderLessonScreen(LESSON_ID);
    await continueForward();
    const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
    const input = await screen.findByLabelText("Practice code editor");
    fireEvent.change(input, { target: { value: example } });
    click("Run starter code");
    await screen.findByText("Starter output");
    expect(readStoredProgress()?.codeRunAttempts ?? []).toEqual([]);
    click("Open this code in Code Lab");
    expect(screen.getByRole("alert")).toHaveTextContent(/discard/);
    expect(screen.getByRole("button", { name: "Keep my draft" })).toHaveFocus();
    click("Keep my draft");
    expect(screen.getByLabelText("python code editor")).toHaveValue(saved);
    expect(await getEditorDraft(LESSON_ID)).toEqual({ status: "draft", code: saved });
    click("Experiment step");
    click("Open this code in Code Lab");
    click("Replace draft with practice");
    expect(screen.getByLabelText("python code editor")).toHaveValue(example);
    expect(await getEditorDraft(LESSON_ID)).toEqual({ status: "draft", code: example });
    expect(readStoredProgress()?.codeRunAttempts ?? []).toEqual([]);
  });

  it("clears stale rep feedback on edits, including edits during a run", async () => {
    renderLessonScreen(LESSON_ID);
    await continueForward();
    fireEvent.click(screen.getByRole("button", { name: "Show 2 reps" }));
    const editor = screen.getByLabelText("Rep 1 code editor");
    const run = () => fireEvent.click(screen.getByRole("button", { name: /Run rep 1 code/ }));
    run();
    expect(await screen.findByText("Rep output")).toBeInTheDocument();
    fireEvent.change(editor, { target: { value: "print(1)" } });
    expect(screen.queryByText("Rep output")).toBeNull();
    await act(async () => {
      run();
      fireEvent.change(editor, { target: { value: "print(2)" } });
    });
    expect(screen.queryByText("Rep output")).toBeNull();
  });
});
