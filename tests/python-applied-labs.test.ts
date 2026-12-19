import { afterAll, beforeAll, expect, it } from "vitest";
import { contentPack } from "@/content/seed";
import { runLessonSandbox } from "@/sandbox/runner";

beforeAll(() => {
  globalThis.__proofpathImportRuntimeModuleForTests = (name) => import(name);
});
afterAll(() => {
  globalThis.__proofpathImportRuntimeModuleForTests = undefined;
});

const reports = `def test_summary_totals(summary):
    assert summary([30, 15])['total'] == 45

def test_rejected_report(summary):
    assert summary([20, None])['rejected'] == 1`;
const cases = [
  {
    slug: "portfolio-proof",
    solution: 'readme = """## Verify\npython -m pytest\n2 passed\n## Known gaps\nSmall sample"""',
    wrong: 'readme = """## Verify\npython -m pytest\n2 passed\n## Known gaps"""'
  },
  { slug: "pytest-ci", solution: reports, wrong: reports.replace("== 45", "> 0") },
  {
    slug: "env-config",
    solution: `def load_config(env):
    if not env.get('API_KEY'):
        raise ValueError('missing API_KEY')
    return {'api_key': '***', 'db_path': env.get('DB_PATH', 'tracker.db')}`,
    wrong: `def load_config(env):
    return {'api_key': '***', 'db_path': env.get('DB_PATH', 'tracker.db')}`
  },
  {
    slug: "ci-workflow",
    solution: `workflow = {'events': ['push', 'pull_request'], 'jobs': {
    'lint': {'steps': ['checkout', 'setup-python', 'ruff check .']},
    'test': {'needs': 'lint', 'steps': ['checkout', 'setup-python', 'python -m pytest']}
}}`,
    wrong: `workflow = {'events': ['push', 'pull_request'], 'jobs': {
    'lint': {'steps': ['ruff check .', 'checkout', 'setup-python']},
    'test': {'needs': 'lint', 'steps': ['checkout', 'setup-python', 'python -m pytest']}
}}`
  },
  {
    slug: "secrets-management",
    solution: `from dataclasses import dataclass, field
@dataclass
class Secrets:
    db_password: str = field(repr=False)
    api_key: str = field(repr=False)
    @classmethod
    def from_env(cls, env):
        for name in ('DB_PASSWORD', 'API_KEY'):
            if not env.get(name, '').strip():
                raise ValueError(name)
        return cls(env['DB_PASSWORD'], env['API_KEY'])`,
    wrong: `from dataclasses import dataclass
@dataclass(repr=False)
class Secrets:
    db_password: str
    api_key: str
    @classmethod
    def from_env(cls, env):
        return cls(env.get('DB_PASSWORD', ''), env.get('API_KEY', ''))`
  },
  {
    slug: "deployment-strategies",
    solution: `def is_ready(plan):
    return plan.get('strategy') in ('blue-green', 'canary', 'rolling') and all(
        isinstance(plan.get(k), str) and plan[k].strip() for k in ('health_check_endpoint', 'rollback_command', 'monitor_window'))`,
    wrong: "def is_ready(plan):\n    return bool(plan)"
  },
  {
    slug: "monitoring-basics",
    solution: `def health_check(version, connected, timestamp):
    return dict(status='ok' if connected else 'degraded', database='connected' if connected else 'disconnected', version=version, timestamp=timestamp)
def structured_log(event, severity, timestamp, context):
    return dict(event=event, severity=severity, timestamp=timestamp, context=context)
def alert(errors, latency_ms):
    return errors > 0 or latency_ms > 500`,
    wrong: `def health_check(version, connected, timestamp):
    return dict(status='ok', database='connected', version=version, timestamp=timestamp)
def structured_log(event, severity, timestamp, context):
    return dict(event=event, severity=severity, timestamp=timestamp, context=context)
def alert(errors, latency_ms):
    return latency_ms > 500`
  }
];

function lab(slug: string) {
  const lesson = contentPack.lessons.find(l => l.id === "lesson-python-" + slug)!;
  const spec = { ...lesson.workshop.miniProject.runnerSpec, timeoutMs: 30000 };
  expect(spec.language).toBe("python");
  return { lesson, spec };
}

it.each(cases)("accepts a Python solution and rejects a misleading success in $slug", async ({slug, solution, wrong}) => {
  const { lesson, spec } = lab(slug);
  const success = await runLessonSandbox(spec, lesson.id, solution);
  expect(success.passed, success.stderr).toBe(true);
  const failure = await runLessonSandbox(spec, lesson.id, wrong + "\nprint(" + JSON.stringify(spec.expectedOutput[0]) + ")");
  expect(failure.testResults[0].passed, failure.stderr).toBe(true);
  expect(failure.passed).toBe(false);
}, 35000);

it("rejects test names and command strings without executable assertions", async () => {
  const { lesson, spec } = lab("pytest-ci");
  const plan = `fixtures = ['clean_rows', 'messy_rows']
tests = ['test_summary_totals', 'test_rejected_report']
verification_commands = ['python -m pytest', 'python study_tracker.py --input sessions.csv --output summary.txt']
print('summary checks passed')`;
  const result = await runLessonSandbox(spec, lesson.id, plan);
  expect(result.passed).toBe(false);
});

it.each(cases.slice(2))("runs the offline examples for $slug with the stated output", async ({ slug }) => {
  const { lesson, spec } = lab(slug);
  const workshop = lesson.workshop;
  for (const block of [workshop.practice, ...workshop.practiceReps!]) {
    const result = await runLessonSandbox(spec, lesson.id, block.starterCode, undefined, "run_file");
    expect(result.passed, result.stderr).toBe(true);
    expect(result.stdout.trim()).toBe(block.expectedOutput);
  }
}, 35000);

it.each([
  ["core-review", `review = {
    "architecture": "CLI reads and validates rows",
    "commands": ["python tracker.py --help", "python tracker.py --input sessions.csv"],
    "failure_inspection": "Negative minutes cause a validation error.",
    "improvement": "Test the parser with negative minutes."
}`, "Negative minutes cause a validation error."],
  ["professional-review", `review_matrix = [
    {"area": name, "evidence": "study-tracker --help" if name == "command" else name + " example"}
    for name in ["structure", "metadata", "command", "config", "logging", "tests"]
]
commands = ["python -m pytest", "study-tracker --help"]
improvement = "Check installation on a clean system."`, "Check installation on a clean system."],
  ["integration-review", `review = {
    "layers": [{"name": name, "evidence": name + " result"} for name in ["validation", "service", "sqlite", "api", "json", "cli"]],
    "commands": ["python -m pytest", "study-tracker --help"],
    "risk": "SQLite inserts could duplicate sessions.",
    "improvement": "Add a unique session index."
}`, "Add a unique session index."]
])("checks the review structure in %s and rejects blank notes", async (slug, code, note) => {
  const { lesson, spec } = lab(slug);
  const result = await runLessonSandbox(spec, lesson.id, code);
  expect(result.passed, result.stderr).toBe(true);
  const blank = await runLessonSandbox(spec, lesson.id, code.replace(note, " ".repeat(25)));
  expect(blank.passed).toBe(false);
  expect(blank.stderr).toContain("at least 20 characters");
}, 35000);

it("rejects non-text runbook values even if converted to strings", async () => {
  const {lesson, spec} = lab("deployment-strategies");
  const solution = cases.find(c => c.slug === "deployment-strategies")!.solution;
  const wrong = solution.replace("isinstance(plan.get(k), str) and plan[k].strip()", "str(plan.get(k, '')).strip()");
  const result = await runLessonSandbox(spec, lesson.id, wrong);
  expect(result.testResults[0].passed).toBe(true);
  expect(result.passed).toBe(false);
});
it.each(["'before', 'checkout', 'setup-python', 'ruff check .'", "'checkout', 'setup-python', 'ruff check .', 'after'"])(
  "checks the specified job boundaries for %s", async steps => {
    const {lesson, spec} = lab("ci-workflow");
    const wrong = cases.find(c => c.slug === "ci-workflow")!.solution.replace("'checkout', 'setup-python', 'ruff check .'", steps);
    const result = await runLessonSandbox(spec, lesson.id, wrong);
    expect(result.testResults[0].passed).toBe(true);
    expect(result.passed).toBe(false);
  }
);
