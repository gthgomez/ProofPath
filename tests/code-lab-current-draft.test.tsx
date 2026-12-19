// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { CURRENT_SANDBOX_DISCLOSURE_VERSION } from "@/domain/code-run";
import type { CodeRunAttempt, LessonRunnerSpec } from "@/domain/types";
import { contentPack } from "@/content/seed";
import { labDraftId } from "@/domain/lab-language";
import { createInitialProgress, getLocallyCheckedLessonIds, recordCodeRunAttempt } from "@/domain/progress";
import { createProgressBackup, parseProgressBackup, serializeProgressBackup } from "@/domain/progress-backup";
import { chooseActivity } from "@/ui/lesson-resume";
import { editorDraftStore, resetDraftStoreForTests, saveEditorDraft } from "@/storage/draft-store";
import { CodeLab } from "@/ui/code-lab";

vi.mock("expo-router", () => import("./mocks/expo-router"));
vi.mock("react-native-safe-area-context", () => import("./mocks/safe-area-context"));

const LESSON_ID = "lesson-verify-current-draft";
const NOW = "2026-11-07T12:00:00.000Z";

const SPEC: LessonRunnerSpec = {
  language: "python",
  instructions: "Print ok.",
  starterCode: "print('wrong')",
  visibleTests: [{ id: "visible", name: "Prints ok", code: "", expectedOutputIncludes: ["ok"] }],
  hiddenTests: [],
  expectedOutput: ["ok"],
  timeoutMs: 1000,
  allowNetwork: false
};

function passingRun(): CodeRunAttempt {
  return {
    id: "attempt-passing",
    lessonId: LESSON_ID,
    language: "python",
    runMode: "run_checks",
    command: "proofpath checks study_session.py",
    codeSnapshot: "print('ok')",
    stdout: "ok",
    stderr: "",
    passed: true,
    score: 100,
    runtimeMs: 5,
    testResults: [{ id: "visible", name: "Prints ok", passed: true, visible: true, message: "Passed" }],
    hiddenCheckSummary: { total: 0, passed: 0, failed: 0 },
    diagnostics: [],
    terminalTranscript: [
      { type: "stdout", text: "ok" },
      { type: "result", status: "passed", reason: "success", runtimeMs: 5, exitCode: 0 }
    ],
    sandboxDisclosureVersion: CURRENT_SANDBOX_DISCLOSURE_VERSION,
    createdAt: NOW
  };
}

function renderLab(onRunPassed: (attempt: CodeRunAttempt) => void = () => undefined) {
  const run = passingRun();
  return render(
    <CodeLab
      attemptHistory={[run]}
      historicalAchievement
      isSaving={false}
      latestRun={run}
      lessonId={LESSON_ID}
      onRunPassed={onRunPassed}
      runnerSpec={SPEC}
    />
  );
}

describe("Code Lab current-draft verification", () => {
  beforeEach(async () => {
    await resetDraftStoreForTests();
    window.localStorage.clear();
  });

  it("keeps a restored matching pass separate from current verification and copied proof", async () => {
    const run = { ...passingRun(), importedAt: NOW };
    render(<CodeLab latestRun={run} attemptHistory={[run]} historicalAchievement isSaving={false}
      lessonId={LESSON_ID} onRunPassed={() => undefined} runnerSpec={SPEC} />);
    expect(await screen.findByDisplayValue(run.codeSnapshot)).toBeInTheDocument();
    expect(screen.getByText("Imported history")).toBeInTheDocument();
    expect(screen.getByText(/Restored from a backup/)).toBeInTheDocument();
    expect(screen.queryByText("Check passed")).toBeNull();
    expect(screen.queryByText("Copy check summary")).toBeNull();
    fireEvent.change(screen.getByLabelText("python code editor"), { target: { value: "print('new')" } });
    expect(await screen.findByText("Unverified changes")).toBeInTheDocument();
  });

  it("shows the checked result only while the editor matches the checked snapshot", async () => {
    renderLab();

    expect(await screen.findByText("Check passed")).toBeInTheDocument();
    expect(screen.getByText(/Check passed for the code currently in the editor/)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("python code editor"), {
      target: { value: "print('wrong')" }
    });

    expect(await screen.findByText("Unverified changes")).toBeInTheDocument();
    expect(screen.getByText("Lesson passed previously")).toBeInTheDocument();
    expect(screen.queryByText(/Check passed for the code currently in the editor/)).toBeNull();
    expect(screen.getByText(/Last executed snapshot/)).toBeInTheDocument();
  });

  it("does not present an incorrect starter as checked after an explicit reset", async () => {
    renderLab();
    expect(await screen.findByText("Check passed")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Reset starter" }));

    expect(await screen.findByText("Unverified changes")).toBeInTheDocument();
    expect(screen.queryByText("Check passed")).toBeNull();
    expect(screen.getByText("Lesson passed previously")).toBeInTheDocument();
  });

  it("keeps historical achievement while a restored draft remains unverified", async () => {
    await saveEditorDraft(LESSON_ID, "print('restored but unchecked')");
    renderLab();

    expect(await screen.findByDisplayValue("print('restored but unchecked')")).toBeInTheDocument();
    expect(await screen.findByText("Unverified changes")).toBeInTheDocument();
    expect(screen.getByText("Lesson passed previously")).toBeInTheDocument();
    expect(screen.queryByText("Check passed")).toBeNull();
  });

  it("archives JavaScript separately from active Python drafts, resume, and local proof", async () => {
    const id = "lesson-python-env-config";
    const previous = { ...passingRun(), lessonId: id, language: "javascript" as const, codeSnapshot: SPEC.starterCode };
    const progress = recordCodeRunAttempt(createInitialProgress(NOW), previous, NOW);
    expect(progress.durableLessonMiniProjectIds).toContain(id);
    expect(progress.evidenceItems[0].proofArtifact?.language).toBe("javascript");
    expect(getLocallyCheckedLessonIds(progress)).toEqual([]);
    const updated = recordCodeRunAttempt(progress, { ...passingRun(), lessonId: id, id: "python-run" }, NOW);
    expect(getLocallyCheckedLessonIds(updated)).toEqual([id]);

    const lesson = contentPack.lessons.find(item => item.id === id)!;
    const archive = "const prior = 'preserve me';";
    const current = "print('edited')";
    await saveEditorDraft(id, archive);
    const draftId = labDraftId(id, "python");
    expect(chooseActivity([lesson], createInitialProgress(), [id]).resume).toBe(false);
    expect(chooseActivity([lesson], createInitialProgress(), [draftId]).resume).toBe(true);
    const mount = () => render(<CodeLab latestRun={previous} attemptHistory={[previous]} historicalAchievement
      isSaving={false} lessonId={id} onRunPassed={() => undefined} runnerSpec={SPEC} />);
    const first = mount();
    const editor = await screen.findByDisplayValue(SPEC.starterCode);
    expect(screen.queryByText("Check passed")).toBeNull();
    fireEvent.click(await screen.findByRole("button", { name: "Show previous JavaScript draft" }));
    expect(screen.getByText(archive)).toBeInTheDocument();
    fireEvent.change(editor, { target: { value: current } });
    first.unmount();

    const backup = createProgressBackup(progress, await editorDraftStore.exportAll(), NOW);
    const parsed = parseProgressBackup(serializeProgressBackup(backup), NOW);
    expect(parsed.backup?.drafts[id]).toEqual({ status: "draft", code: archive });
    expect(parsed.backup?.drafts[draftId]).toEqual({ status: "draft", code: current });
    await editorDraftStore.clearAll();
    expect(await editorDraftStore.importAll(parsed.backup!.drafts)).toEqual({ ok: true });
    mount();
    expect(await screen.findByDisplayValue(current)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reset starter" }));
    expect(await editorDraftStore.load(draftId)).toEqual({ status: "reset" });
    expect(await editorDraftStore.load(id)).toEqual({ status: "draft", code: archive });
  });
});
