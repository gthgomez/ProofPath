// @vitest-environment jsdom
import { createContext, runInContext } from "node:vm";
import { createRef } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { CodeLab } from "@/ui/code-lab.native";
import type { PracticeAction } from "@/ui/code-lab.shared";
import { getEditorDraft, saveEditorDraft } from "@/storage/draft-store";
import { createNativeWebViewRunnerHtml, type NativeWebViewRunnerRequest } from "@/sandbox/native-webview-runner";

const bridge = vi.hoisted(() => ({
  injectJavaScript: vi.fn(),
  deliver: (_message: unknown) => {}
}));

vi.mock("expo-router", () => import("./mocks/expo-router"));
vi.mock("react-native-safe-area-context", () => import("./mocks/safe-area-context"));
// Exercise the actual native request, message parser and editor state with a
// host double. This does not run an Android WebView or its bundled interpreter.
vi.mock("react-native-webview", async () => {
  const { useImperativeHandle } = await import("react");
  return {
    WebView({ ref, onMessage }: { ref: React.Ref<typeof bridge>; onMessage: (event: unknown) => void }) {
      useImperativeHandle(ref, () => bridge);
      bridge.deliver = message => onMessage({ nativeEvent: { data: JSON.stringify(message) } });
      return null;
    }
  };
});

it("keeps native practice separate through success, duplicate delivery and stale result rejection", async () => {
  const lessonId = "lesson-practice-probe";
  const practiceAction = createRef<PracticeAction>();
  const graded = vi.fn();
  const finish = vi.fn();
  const draft = "SELECT 'saved draft';";
  const source = "SELECT 'example';";
  await saveEditorDraft(lessonId, draft);
  render(<CodeLab lessonId={lessonId} isSaving={false} onRunPassed={graded}
    practiceAction={practiceAction}
    runnerSpec={{
      language: "sql", instructions: "Query a table.", starterCode: "SELECT 1;",
      timeoutMs: 1000, allowNetwork: false, expectedOutput: ["private"],
      visibleTests: [], hiddenTests: [{ id: "private", name: "private", code: "SELECT 2;" }]
    }} />);
  const editor = await screen.findByDisplayValue(draft);
  await act(async () => bridge.deliver({ type: "sandbox-ready", assets: {} }));
  expect(bridge.injectJavaScript).toHaveBeenCalledWith(expect.stringContaining("ProofPathSandbox.preload"));
  const request = () => {
    act(() => practiceAction.current!.runFile!(source, finish));
    const payload = bridge.injectJavaScript.mock.calls.at(-1)![0].split(".run(")[1].split("); true;")[0];
    const { request } = JSON.parse(JSON.parse(payload)) as { request: NativeWebViewRunnerRequest };
    expect(request.code).toBe(source);
    expect(request.runMode).toBe("run_file");
    expect(request.lessonId).not.toBe(lessonId);
    expect(payload).not.toContain("private");
    return {
      type: "sandbox-result", requestId: request.requestId,
      attempt: {
        id: "practice-result", lessonId: request.lessonId, language: "sql", runMode: "run_file",
        codeSnapshot: source, stdout: "example", stderr: "", passed: true, score: 100,
        runtimeMs: 3, testResults: [], createdAt: request.now
      }
    };
  };
  const success = request();
  act(() => bridge.deliver(success));
  act(() => bridge.deliver(success));
  expect(finish).toHaveBeenCalledExactlyOnceWith("example");
  const stale = request();
  stale.attempt.codeSnapshot = draft;
  act(() => bridge.deliver(stale));
  expect(finish).toHaveBeenLastCalledWith(expect.stringMatching(/inconsistent/));
  expect(graded).not.toHaveBeenCalled();
  expect(editor).toHaveValue(draft);
  expect(await getEditorDraft(lessonId)).toEqual({ status: "draft", code: draft });
});

it("round-trips actual graded and ungraded JS through the generated bridge script", async () => {
  const lessonId = "lesson-native-js-probe";
  const lab = createRef<PracticeAction>();
  const graded = vi.fn();
  const practice = vi.fn();
  const draft = "console.log('draft')";
  await saveEditorDraft(lessonId, draft);
  render(<CodeLab lessonId={lessonId} isSaving={false} onRunPassed={graded} practiceAction={lab}
    runnerSpec={{
      language: "javascript", instructions: "Print draft.", starterCode: "console.log('starter')",
      timeoutMs: 1000, allowNetwork: false, expectedOutput: ["draft"],
      visibleTests: [{ id: "public", name: "Output", code: "", expectedOutputIncludes: ["draft"] }],
      hiddenTests: [{ id: "hidden", name: "Hidden", code: "console.log('private marker')" }]
    }} />);
  // Use only fixed test inputs in a separate VM. No JS from a profile or external source.
  const context = createContext({
    window: {
      ReactNativeWebView: { postMessage: (data: string) => bridge.deliver(JSON.parse(data)) },
      addEventListener: () => {}
    },
    document: { addEventListener: () => {} }
  });
  bridge.injectJavaScript.mockImplementation((source: string) => runInContext(source, context));
  const script = createNativeWebViewRunnerHtml().split("<script>")[1].split("</script>")[0];
  await screen.findByDisplayValue(draft);
  await act(async () => { runInContext(script, context); });
  await act(async () => lab.current!.runFile!("console.log('example')", practice));
  expect(practice).toHaveBeenCalledExactlyOnceWith("example");
  expect(graded).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Run checks" }));
  await waitFor(() => expect(graded).toHaveBeenCalledTimes(1));
  expect(graded.mock.calls[0][0]).toMatchObject({ codeSnapshot: draft, lessonId, passed: true, stdout: "draft" });
  expect(JSON.stringify(graded.mock.calls[0][0])).not.toContain("private marker");
  expect(await getEditorDraft(lessonId)).toEqual({ status: "draft", code: draft });
  bridge.injectJavaScript.mockReset();
});

it("uses full Python when an ungraded edit exceeds the beginner interpreter", async () => {
  const lab = createRef<PracticeAction>();
  const graded = vi.fn();
  const finish = vi.fn();
  render(<CodeLab lessonId="lesson-native-python-probe" isSaving={false} onRunPassed={graded} practiceAction={lab}
    runnerSpec={{
      language: "python", instructions: "Print one word.", starterCode: "print('hello')",
      timeoutMs: 1000, allowNetwork: false, expectedOutput: ["hello"], visibleTests: [], hiddenTests: []
    }} />);
  await screen.findByDisplayValue("print('hello')");
  await act(async () => bridge.deliver({ type: "sandbox-ready", assets: {} }));
  bridge.injectJavaScript.mockClear();
  act(() => lab.current!.runFile!("print('quick')", finish));
  expect(finish).toHaveBeenCalledExactlyOnceWith("quick");
  expect(bridge.injectJavaScript).not.toHaveBeenCalled();
  act(() => lab.current!.runFile!("for word in ['quick']:\n    print(word)", finish));
  expect(bridge.injectJavaScript).toHaveBeenCalledWith(expect.stringContaining("ProofPathSandbox.run"));
  expect(finish).toHaveBeenCalledTimes(1);
  expect(graded).not.toHaveBeenCalled();
});

it("opens Python without loading or overwriting the old JavaScript draft on native", async () => {
  const lessonId = "lesson-python-portfolio-proof";
  const js = "const readme = 'keep';";
  await saveEditorDraft(lessonId, js);
  render(<CodeLab lessonId={lessonId} isSaving={false} onRunPassed={vi.fn()}
    runnerSpec={{
      language: "python", instructions: "Write a README.", starterCode: "readme = ''",
      timeoutMs: 1000, allowNetwork: false, expectedOutput: [], visibleTests: [], hiddenTests: []
    }} />);
  const editor = await screen.findByDisplayValue("readme = ''");
  fireEvent.click(await screen.findByRole("button", { name: "Show previous JavaScript draft" }));
  expect(screen.getByText(js)).toBeInTheDocument();
  fireEvent.change(editor, { target: { value: "readme = 'current'" } });
  expect(await getEditorDraft(lessonId)).toEqual({ status: "draft", code: js });
  expect(await getEditorDraft(lessonId + ":python")).toEqual({ status: "draft", code: "readme = 'current'" });
});
