import { resolve } from "node:path";
import { afterAll, beforeAll, expect, it } from "vitest";
import { contentPack } from "@/content/seed";
import { runLessonSandbox } from "@/sandbox/runner";
import { canRunNativePythonProof, runNativePythonProof } from "@/sandbox/native-python-proof-runner";

beforeAll(() => {
  globalThis.__proofpathImportRuntimeModuleForTests = async name => {
    const runtime = await import(name);
    if (name !== "sql.js") return runtime;
    // Resolve the same WASM asset as the browser under Node's filesystem.
    return {
      default: () => runtime.default({
        locateFile: (file: string) => resolve("public/sandbox-assets/sql.js", file)
      })
    };
  };
});
afterAll(() => { globalThis.__proofpathImportRuntimeModuleForTests = undefined; });

it.each([
  ["assignment", "topic = 'python'\nminutes = 30\ncompleted = False\n", "print(topic)\nprint(minutes)\nprint(completed)", "print(completed)\nprint(minutes)\nprint(topic)"],
  ["numbers", "session_a = 30\nsession_b = 20\ntotal = session_a + session_b\n", "print(total)", "print(150)"],
  ["strings", "raw = '  Python  '\nclean = raw.strip().lower()\n", "print(clean)", "print('pythons')"],
  ["fstrings", "topic = 'python'\nminutes = 30\ncompleted = False\nsummary = f'{topic}\\n{minutes}\\nplanned'\n", "print(summary)", "print('python 30 planned')"]
])("matches the promised output for %s, including line order", async (slug,setup,good,wrong) => {
  const id = "lesson-python-" + slug;
  const spec = { ...contentPack.lessons.find(l => l.id === id)!.workshop.miniProject.runnerSpec, timeoutMs: 30000 };
  for (const [body,expected] of [[good,true],[wrong,false],[good+"\nprint('extra')",false]] as const) {
    const code = setup+body;
    const result = await runLessonSandbox(spec,id,code);
    expect(result.passed, result.stderr || result.stdout).toBe(expected);
    if (canRunNativePythonProof(spec,code)) expect(runNativePythonProof(spec,id,code).passed).toBe(expected);
  }
},35000);

it("matches amounts with their topics and accepts equivalent aggregates", async () => {
  const id = "lesson-python-sqlite-persistence";
  const spec = contentPack.lessons.find(l => l.id === id)!.workshop.miniProject.runnerSpec;
  for (const [query,expected] of [
    ["SELECT topic, SUM(minutes) FROM sessions GROUP BY topic ORDER BY topic", true],
    ["SELECT topic AS t, sum(minutes) AS n FROM sessions GROUP BY t ORDER BY t", true],
    ["SELECT topic, sum(minutes)*10 FROM sessions GROUP BY topic ORDER BY topic", false],
    ["SELECT topic, CASE topic WHEN 'python' THEN 15 WHEN 'git' THEN 50 ELSE sum(minutes) END FROM sessions GROUP BY topic ORDER BY topic", false],
    ["SELECT topic, sum(minutes) FROM sessions GROUP BY topic UNION ALL SELECT 'extra', 0", false]
  ] as const) {
    const run = await runLessonSandbox({...spec,timeoutMs: 30000},id,query);
    expect(run.passed,run.stderr || run.stdout).toBe(expected);
  }
},35000);
