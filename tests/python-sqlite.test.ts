import { createRequire } from "node:module";
import { afterAll, beforeAll, expect, it } from "vitest";
import { contentPack } from "@/content/seed";
import { runLessonSandbox } from "@/sandbox/runner";

beforeAll(() => {
  const wasm = createRequire(import.meta.url).resolve("sql.js/dist/sql-wasm.wasm");
  globalThis.__proofpathImportRuntimeModuleForTests = async name => {
    const module = await import(name);
    if (name !== "sql.js") return module;
    return { default: () => module.default({ locateFile: () => wasm }) };
  };
});
afterAll(() => {
  globalThis.__proofpathImportRuntimeModuleForTests = undefined;
});

const capstone = contentPack.lessons.find(l => l.id === "lesson-python-integration-capstone")!;
const solution = `import sqlite3

class SessionRepository:
    def __init__(self, db_path):
        self.connection = sqlite3.connect(db_path)
    def create_table(self):
        self.connection.execute("CREATE TABLE sessions(topic TEXT, minutes INTEGER)")
    def add_session(self, topic, minutes):
        self.connection.execute("INSERT INTO sessions VALUES (?, ?)", (topic, minutes))
        self.connection.commit()
    def get_all(self):
        return self.connection.execute("SELECT topic, minutes FROM sessions").fetchall()
    def totals_by_topic(self):
        return self.connection.execute("SELECT topic, SUM(minutes) FROM sessions GROUP BY topic").fetchall()

class TrackerService:
    def __init__(self, repository):
        self.repo = repository
    def add_session(self, topic, minutes):
        if not topic or minutes <= 0:
            raise ValueError("invalid session")
        self.repo.add_session(topic, minutes)
    def generate_report(self):
        rows = self.repo.get_all()
        lines = [f"{topic}: {minutes} min" for topic, minutes in rows]
        total = sum(minutes for topic, minutes in rows)
        return "\\n".join(lines + [f"Total: {total} min"])`;

it("uses real Pyodide SQLite to store sessions and calculate the learner's report", async () => {
  const spec = { ...capstone.workshop.miniProject.runnerSpec, timeoutMs: 30000 };
  const result = await runLessonSandbox(spec, capstone.id, solution);
  expect(result.passed, result.stderr).toBe(true);
  expect(result.stdout).toContain("python: 30 min\nsql: 20 min\nTotal: 50 min");
  expect(result.stdout).not.toContain("learner's notes");
}, 35000);

it.each([
  ["ignoring duplicate topics", solution.replace("SUM(minutes)", "MAX(minutes)")],
  ["showing a fixed total", solution.replace("{total} min", "50 min")],
  ["accepting zero minutes", solution.replace("minutes <= 0", "minutes < 0")]
])("rejects %s even though the visible example looks right", async (_, code) => {
  const result = await runLessonSandbox(capstone.workshop.miniProject.runnerSpec, capstone.id, code);
  expect(result.testResults[0].passed, result.stderr).toBe(true);
  expect(result.passed).toBe(false);
  expect(result.diagnostics.some(d => d.id === "private-verification-failed")).toBe(true);
  expect(JSON.stringify(result)).not.toContain("learner's notes");
});

it("runs the two Python SQLite practices without installing packages in a lesson", async () => {
  const run = async (source: string) => {
    const attempt = await runLessonSandbox(capstone.workshop.miniProject.runnerSpec, capstone.id, source, undefined, "run_file");
    expect(attempt.passed, attempt.stderr).toBe(true);
    return attempt.stdout;
  };
  const [query, diagnose] = capstone.workshop.practiceReps!;
  const rows = await run(query.starterCode.replace("print('TODO')", "print(cur.execute('SELECT topic, minutes FROM sessions').fetchall())"));
  expect(rows).toContain("[('python', 30), ('sql', 20)]");
  expect(await run(diagnose.starterCode)).toContain("65");
  expect(await run(diagnose.starterCode.replace("SUM(minutes) FROM sessions", "SUM(minutes) FROM sessions GROUP BY topic ORDER BY topic")))
    .toContain("[('python', 50), ('sql', 15)]");
});

it("checks the Python path SQLite query against a different seeded table", async () => {
  const lesson = contentPack.lessons.find(l => l.id === "lesson-python-sqlite-persistence")!;
  const spec = lesson.workshop.miniProject.runnerSpec;
  const computed = await runLessonSandbox(spec, lesson.id, "SELECT topic, SUM(minutes) FROM sessions GROUP BY topic ORDER BY topic;");
  expect(computed.passed, computed.stderr).toBe(true);
  expect(computed.stdout).toContain("git | 15\npython | 50");
  const fixed = await runLessonSandbox(spec, lesson.id, "SELECT 'git', 15 UNION ALL SELECT 'python', 50;");
  expect(fixed.testResults[0].passed).toBe(true);
  expect(fixed.passed).toBe(false);
});
