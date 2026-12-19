import type { Lesson, Quiz, LessonPracticeBlock } from "@/domain/types";
import { proofLesson } from "./shared";

// ---------------------------------------------------------------------------
// Practice Reps for Level 9
// ---------------------------------------------------------------------------

const pythonEnvConfigPracticeReps: LessonPracticeBlock[] = [
  {
    starterCode: "env = {'DB_PATH': 'school.db'}\nprint('Database path:', env.get('DB_PATH', 'tracker.db'))",
    expectedOutput: "Database path: school.db",
    checkYourAnswer: "Remove the DB_PATH entry and predict the fallback.",
    tier: "replicate"
  },
  {
    starterCode: "env = {'API_KEY': ''}\nprint('API key status:', 'configured' if env.get('API_KEY') else 'missing')",
    expectedOutput: "API key status: missing",
    checkYourAnswer: "A key can exist with an empty value. Check its value before using it.",
    tier: "diagnose"
  },
  {
    starterCode: "env = {'API_KEY': 'sample'}\nprint('Database path:', env.get('DB_PATH', 'tracker.db'))\nprint('***' if env.get('API_KEY') else 'missing')",
    expectedOutput: "Database path: tracker.db\n***",
    checkYourAnswer: "Add an optional path. What can a reviewer learn without seeing the key?",
    tier: "synthesize"
  },
];

const pythonCiWorkflowPracticeReps: LessonPracticeBlock[] = [
  {
    starterCode: "events = ['push', 'pull_request']\nprint('Triggers on push:', 'push' in events)",
    expectedOutput: "Triggers on push: True",
    checkYourAnswer: "Try a new event name. Does the new name match an existing trigger?",
    tier: "replicate"
  },
  {
    starterCode: "steps = ['pytest', 'checkout']\nprint('Checkout first:', steps.index('checkout') < steps.index('pytest'))",
    expectedOutput: "Checkout first: False",
    checkYourAnswer: "The files need to exist before tests can read them. Reverse the order.",
    tier: "diagnose"
  },
  {
    starterCode: "jobs = {'lint': [], 'test': ['lint']}\nprint('Test needs lint:', 'lint' in jobs['test'])",
    expectedOutput: "Test needs lint: True",
    checkYourAnswer: "Add a report job that depends on test. Explain how that changes the sequence.",
    tier: "synthesize"
  },
];

const pythonSecretsPracticeReps: LessonPracticeBlock[] = [
  {
    starterCode: "env = {'DB_PASSWORD': 'sample'}\nprint('Password supplied:', bool(env.get('DB_PASSWORD')))",
    expectedOutput: "Password supplied: True",
    checkYourAnswer: "Try an empty string. A boolean tells us if the value exists without displaying it.",
    tier: "replicate"
  },
  {
    starterCode: "env = {'API_KEY': '   '}\nprint('Nonblank API key:', bool(env['API_KEY'].strip()))",
    expectedOutput: "Nonblank API key: False",
    checkYourAnswer: "A space counts as a character. Strip it before checking for a blank value.",
    tier: "diagnose"
  },
  {
    starterCode: "env = {'API_KEY': 'sample'}\nfor name in ['API_KEY', 'DB_PASSWORD']:\n    if not env.get(name):\n        print('Settings check:', 'missing', name)",
    expectedOutput: "Settings check: missing DB_PASSWORD",
    checkYourAnswer: "Add a dummy DB_PASSWORD. Why should an error report the name alone?",
    tier: "synthesize"
  },
];

const pythonDeploymentPracticeReps: LessonPracticeBlock[] = [
  {
    starterCode: "plan = {'strategy': 'canary'}\nprint('Release strategy:', plan['strategy'])",
    expectedOutput: "Release strategy: canary",
    checkYourAnswer: "A canary starts with a small share of traffic. Compare this to switching all at once.",
    tier: "replicate"
  },
  {
    starterCode: "plan = {'rollback_command': ''}\nprint('Rollback ready:', bool(plan['rollback_command']))",
    expectedOutput: "Rollback ready: False",
    checkYourAnswer: "What would you do if the release failed? Add an undo step as text.",
    tier: "diagnose"
  },
  {
    starterCode: "plan = {'health_check_endpoint': '/health', 'rollback_command': 'route to blue'}\nprint('All entries filled:', all(plan.values()))",
    expectedOutput: "All entries filled: True",
    checkYourAnswer: "Empty one value. Test whether the check also notices an absent field.",
    tier: "synthesize"
  },
];

const pythonMonitoringPracticeReps: LessonPracticeBlock[] = [
  {
    starterCode: "connected = True\nprint('Application status:', 'ok' if connected else 'degraded')",
    expectedOutput: "Application status: ok",
    checkYourAnswer: "Before you toggle the connection flag, predict the new status.",
    tier: "replicate"
  },
  {
    starterCode: "connected = False\nstatus = 'ok'\nprint('Reported status is:', status)",
    expectedOutput: "Reported status is: ok",
    checkYourAnswer: "The report is misleading. Use the connection flag when selecting a status.",
    tier: "diagnose"
  },
  {
    starterCode: "latency_ms = 550\nlog = {'event': 'read', 'slow': latency_ms > 500}\nprint('Above threshold:', log['slow'])",
    expectedOutput: "Above threshold: True",
    checkYourAnswer: "Try 500 ms. Which side of the alert threshold includes the exact boundary?",
    tier: "synthesize"
  },
];

const envConfigLesson = proofLesson({
  id: "lesson-python-env-config",
  moduleId: "module-python-ops",
  slug: "python-env-config",
  title: "Load Config From Environment Variables",
  summary: "Keep secrets out of source code by loading configuration from environment variables.",
  bodyMarkdown: "**Python simulation** • An environment variable gives your program a setting at startup. Use a dictionary of made-up values here. On a desktop, os.environ gives you the same lookup pattern. Never enter a real key.\n\nChoose Run checks to test your Python model offline. The desktop task describes a separate project exercise.",
  estimatedMinutes: 11,
  difficulty: "applied",
  skillIds: ["skill-python-professional", "skill-secret-handling", "skill-testing-debugging"],
  quizId: "quiz-python-env-config",
  desktopTask: "Create a config loader that reads API_KEY and DB_PATH from environment variables with a fallback for DB_PATH.",
  evidencePrompt: "Record the config loader function, the masked key output, and the missing-key error case.",
  language: "Python simulation",
  tools: ["os.environ", "python-dotenv", "config dictionary"],
  synopsis: "You are learning how to keep secrets out of source code by loading configuration from environment variables. An environment variable is a named value stored outside the program, typically set in a .env file or the shell.",
  prerequisites: [
    "Know that API keys should not be hardcoded in source files.",
    "Know that a .env file stores key=value pairs."
  ],
  testingFocus: "The checks vary the database path and require a clear error for missing or empty keys.",
  objective: "Load API configuration from environment variables instead of hardcoded values.",
  whyItMatters: "A configuration change should not require editing source code.",
  coreConcept: "Environment variables store configuration outside the program. os.environ.get('KEY', default) reads a value with an optional fallback. python-dotenv loads variables from a .env file so they are available in os.environ at runtime.",
  workedExample: "env.get('DB_PATH', 'tracker.db') chooses a default when the database path is absent.",
  guidedExercise: "Read the fake API_KEY from env. Raise ValueError('missing API_KEY') for an empty or missing key. Return a summary containing the path and a mask.",
  missionConnection: "This prepares professional-grade credential handling before the CI/CD and deployment lessons.",
  reflectionPrompt: "Which configuration values should be required (no default), and which should have safe fallback defaults?",
  practiceStarter: "env = {}\nprint(env.get('DB_PATH', 'tracker.db'))",
  practiceExpected: "tracker.db",
  practiceCheck: "Try setting DB_PATH. A missing key uses the fallback.",
  practiceReps: pythonEnvConfigPracticeReps,
  miniTitle: "Summarize a configuration safely",
  miniGoal: "Return a masked summary of a simulated environment.",
  miniSteps: ["Read API_KEY with no default", "Read DB_PATH with a default of tracker.db", "Mask the API_KEY in output", "Error if API_KEY is missing"],
  miniDeliverables: ["Config dictionary", "Masked output", "Missing-key error case"],
  verifierCommand: "Run checks with fake values only. On desktop, test the loader with and without a dummy key.",
  expectedEvidence: "Show a masked summary and the missing-key error. This check only models a settings lookup.",
  projectConnection: "This adds professional credential handling to the integration utility.",
  requiredCodeIncludes: ["load_config"],
  requiredOutputIncludes: ["config simulation passed"],
  runnerLanguage: "python",
  runnerStarterCode: `def load_config(env):
    # Missing or empty API_KEY? Raise ValueError naming the field.
    # Return {'api_key': '***', 'db_path': ...}. Default to tracker.db.
    return {}

print(load_config({'API_KEY': 'sample'}))`,
  runnerTestCode: `assert load_config({'API_KEY': 'sample'}) == {'api_key': '***', 'db_path': 'tracker.db'}, 'Check the fallback and mask.'
assert load_config({'API_KEY': 'demo', 'DB_PATH': 'logs.db'}) == {'api_key': '***', 'db_path': 'logs.db'}, 'Keep a supplied path.'
print('config simulation passed')`,
  hiddenTests: [
    {
      id: "env-config-missing-key-detection",
      name: "Reject absent and empty keys",
      code: `for env in [{}, {'API_KEY': ''}]:
    try:
        load_config(env)
    except ValueError as error:
        assert 'API_KEY' in str(error)
    else:
        raise AssertionError('Missing key accepted')`
    }
  ],
  curriculum: {
    level: 9,
    sequence: 1,
    version: "2.0.0",
    lessonKind: "concept_only",
    teaches: ["py.config.env"],
    requires: ["py.config.loader"],
    visibleCodeConcepts: ["py.config.env"],
    quizConcepts: ["py.config.env"],
    usesButDoesNotTeach: ["py.import"],
    proofOutputs: ["terminal_stdout"]
  }
});

envConfigLesson.depth = {
  primaryConceptId: "py.config.env",
  secondaryConceptIds: [],
  maxNewConcepts: 1,
  conceptCapsules: [
    {
      conceptId: "py.config.env",
      definition: "Storing configuration values such as API keys and database paths in environment variables or .env files instead of hardcoding them in source code.",
      mentalModel: "Think of environment variables as a locker next to your desk. Your program knows the locker number (variable name) and can open it to retrieve the contents, but the contents are not written on the program itself. Only people with access to the locker can see the secret.",
      syntaxShape: "os.environ.get('KEY') or os.getenv('KEY', 'default')",
      tinyExample: "os.environ.get('API_KEY')",
      commonMistake: "Hardcoding secrets inside the source file, which leaks credentials when the code is shared or committed to version control.",
      repairHint: "Use os.environ.get() to read values at startup, and add .env to .gitignore so the file is never committed.",
      usedIn: ["learn", "practice"]
    }
  ],
  codeWalkthrough: [
    {
      id: "w-env-1",
      label: "Read env var with fallback",
      codeFragment: "os.environ.get('DB_PATH', 'tracker.db')",
      conceptIds: ["py.config.env"],
      explanation: "Reads the DB_PATH environment variable. If it is not set, uses 'tracker.db' as the default fallback value.",
      learnerShouldBeAbleToSay: "I use os.environ.get with a second argument to provide a sensible default when the variable is not set."
    },
    {
      id: "w-env-2",
      label: "Detect missing required key",
      codeFragment: "if not api_key:\n    print('Error: API_KEY is not set')",
      conceptIds: ["py.config.env"],
      explanation: "Checks if the required API_KEY variable has a value and reports an error if it is missing, instead of silently continuing with None.",
      learnerShouldBeAbleToSay: "I verify required environment variables are present before the app uses them."
    }
  ],
  guidedEdits: [
    {
      id: "g-env-1",
      instruction: "Check env.get(\"API_KEY\") before returning the summary.",
      conceptIds: ["py.config.env"],
      targetCodeFragment: "api_key = env.get('API_KEY')",
      expectedObservation: "A missing key raises ValueError.",
      wrongTurnHint: "Use if not api_key before returning."
    },
    {
      id: "g-env-2",
      instruction: "Return a mask in the summary.",
      conceptIds: ["py.config.env"],
      targetCodeFragment: "return {}",
      expectedObservation: "The summary shows *** in place of the value.",
      wrongTurnHint: "Use '***' for the api_key field."
    }
  ],
  errorClinic: [
    {
      id: "e-env-1",
      conceptIds: ["py.config.env"],
      brokenExample: "api_key = 'sample'\ndb_path = 'tracker.db'",
      symptom: "When the code is committed to Git, the API key is visible in the repository history to anyone with access.",
      likelyCause: "Hardcoding the secret directly in the source file instead of reading it from an environment variable.",
      fixStrategy: "Replace hardcoded values with os.environ.get('API_KEY') and store the real key in a .env file listed in .gitignore."
    },
    {
      id: "e-env-2",
      conceptIds: ["py.config.env"],
      brokenExample: "print(f'Connecting with key {api_key}')",
      symptom: "Logs or terminal output contain the plain-text API key, which could be exposed in screenshots, CI logs, or support tickets.",
      likelyCause: "Printing the raw secret value directly in output or log messages.",
      fixStrategy: "Mask secret values before printing: use '***' instead of the actual key in any output or logging."
    }
  ],
  codeLabBridge: {
    story: "The tracker needs an API key to fetch sessions. Hardcoding it in the source would expose the credential. Loading it from the environment keeps the code safe to share.",
    usesConcepts: ["py.config.env"],
    learnerOwns: ["load_config"],
    checkerOwns: ["env-config-missing-key-detection"],
    runExpectation: "prints config simulation passed"
  },
  understandingProofPrompt: "What happens when an environment variable exists but its value is empty?",
  exitTicket: [
    "I know how to read configuration from environment variables with fallback defaults.",
    "I understand why secrets should be masked in output and kept out of version control."
  ]
};

// ---------------------------------------------------------------------------
// Lesson 2 — Automate Verification With CI (concept_only)
// ---------------------------------------------------------------------------

const ciWorkflowLesson = proofLesson({
  id: "lesson-python-ci-workflow",
  moduleId: "module-python-ops",
  slug: "python-ci-workflow",
  title: "Automate Verification With CI",
  summary: "Model a workflow that checks formatting and tests changes.",
  bodyMarkdown: "**Python simulation** • Continuous integration (CI) runs checks when code changes. A trigger starts the workflow. A job groups steps. A dependency tells one job to wait for another. Model these relationships in a Python dictionary before translating them into YAML.\n\nChoose Run checks to test your Python model offline. The desktop task describes a separate project exercise.",
  estimatedMinutes: 12,
  difficulty: "applied",
  skillIds: ["skill-python-professional", "skill-ci-release", "skill-testing-debugging"],
  quizId: "quiz-python-ci-workflow",
  desktopTask: "Create a GitHub Actions workflow YAML that runs pytest and lint on push and pull_request events.",
  evidencePrompt: "Record the workflow YAML structure, the trigger events, the job steps, and one improvement you would add next.",
  language: "Python simulation",
  tools: ["GitHub Actions", "YAML", "pytest", "lint"],
  synopsis: "You are learning how to automate code verification with GitHub Actions. A CI workflow is a YAML file that tells GitHub what commands to run when code is pushed or a pull request is opened.",
  prerequisites: [
    "Know what pytest and lint commands do.",
    "Know the concept of a git push and pull request."
  ],
  testingFocus: "The checker inspects triggers, ordered job steps and the dependency. It does not run a hosted build.",
  objective: "Design a GitHub Actions workflow that verifies the project on every push.",
  whyItMatters: "Manual verification is unreliable. CI runs the same checks every time so nothing is forgotten before deployment.",
  coreConcept: "A GitHub Actions workflow is a YAML file in .github/workflows/. It defines triggers (push, pull_request), jobs (lint, test, deploy), and steps (checkout, setup, run commands). Jobs can depend on each other.",
  workedExample: "A workflow triggered on push runs 'pip install pytest && python -m pytest' in the test job after checkout and Python setup steps.",
  guidedExercise: "Complete the events list and both jobs. For this exercise, test waits for lint.",
  missionConnection: "This adds automated quality gates to the project, making it ready for professional team workflows.",
  reflectionPrompt: "What would happen if lint failed but tests passed? Should the deploy job still run?",
  practiceStarter: "jobs = {'test': {'needs': 'lint'}}\nprint(jobs['test']['needs'])",
  practiceExpected: "lint",
  practiceCheck: "The value names the job that must succeed before testing can start.",
  practiceReps: pythonCiWorkflowPracticeReps,
  miniTitle: "Create a CI workflow file",
  miniGoal: "Represent the two jobs as a dictionary with events and a jobs mapping.",
  miniSteps: ["Name the workflow and set push/pull_request triggers", "Add a lint job with actions/checkout and ruff check", "Add a test job that needs lint and runs pytest"],
  miniDeliverables: ["Workflow YAML content", "Trigger event list", "Job dependency structure"],
  verifierCommand: "Run checks here. For a real workflow, inspect the run for the matching commit in Actions.",
  expectedEvidence: "A passing model shows workflow structure only. A separate CI run provides actual job results.",
  projectConnection: "This adds professional CI verification to the tracker project.",
  requiredCodeIncludes: ["workflow"],
  requiredOutputIncludes: ["workflow model passed"],
  runnerLanguage: "python",
  runnerStarterCode: `# Include push and pull_request. Each job starts with checkout, then setup-python.
# End lint with ruff check . and test with python -m pytest.
workflow = {
    'events': ['push'],
    'jobs': {
        'lint': {'steps': []},
        'test': {'needs': '', 'steps': []}
    }
}
print(workflow)`,
  runnerTestCode: `assert {'push', 'pull_request'} <= set(workflow['events']), 'Cover both events.'
jobs = workflow['jobs']
assert jobs['test']['needs'] == 'lint', 'For this exercise, test waits for lint.'
for name, command in [('lint', 'ruff check .'), ('test', 'python -m pytest')]:
    assert command in jobs[name]['steps'], f'Missing command in {name}'
print('workflow model passed')`,
  hiddenTests: [
    {
      id: "ci-workflow-has-steps-in-each-job",
      name: "Prepare each job before running its command",
      code: `for name, command in [('lint', 'ruff check .'), ('test', 'python -m pytest')]:
    steps = workflow['jobs'][name]['steps']
    assert steps[:2] == ['checkout', 'setup-python'] and steps[-1] == command
assert not workflow['jobs']['lint'].get('needs')`
    }
  ],
  curriculum: {
    level: 9,
    sequence: 2,
    version: "2.0.0",
    lessonKind: "concept_only",
    teaches: ["ops.ci.github_actions.basic"],
    requires: ["py.ci.workflow"],
    visibleCodeConcepts: ["ops.ci.github_actions.basic"],
    quizConcepts: ["ops.ci.github_actions.basic"],
    proofOutputs: ["terminal_stdout"]
  }
});

ciWorkflowLesson.depth = {
  primaryConceptId: "ops.ci.github_actions.basic",
  secondaryConceptIds: [],
  maxNewConcepts: 1,
  conceptCapsules: [
    {
      conceptId: "ops.ci.github_actions.basic",
      definition: "Automating code verification, linting, and testing by defining event-driven workflows using GitHub Actions YAML configuration.",
      mentalModel: "Think of a CI workflow as a robot quality inspector. Every time you push code (event), the robot wakes up, runs through its checklist (jobs), and reports whether the code passes or fails — all without you having to remember each step.",
      syntaxShape: ".github/workflows/ci.yml with name, on, jobs, steps",
      tinyExample: "name: CI\non: [push]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - run: pytest",
      commonMistake: "Putting all commands in one job instead of separating concerns (lint vs test vs deploy), making it harder to see which step failed.",
      repairHint: "Create separate jobs for lint, test, and deploy, and use needs to define dependencies between them.",
      usedIn: ["learn", "practice"]
    }
  ],
  codeWalkthrough: [
    {
      id: "w-ci-1",
      label: "Define workflow triggers",
      codeFragment: "on:\n  push:\n  pull_request:",
      conceptIds: ["ops.ci.github_actions.basic"],
      explanation: "Tells GitHub to run the workflow every time code is pushed to any branch or a pull request is opened or updated.",
      learnerShouldBeAbleToSay: "I configure the workflow to run automatically on push and pull_request events."
    },
    {
      id: "w-ci-2",
      label: "Job dependency with needs",
      codeFragment: "test:\n    needs: lint",
      conceptIds: ["ops.ci.github_actions.basic"],
      explanation: "Declares that the test job depends on the lint job completing successfully first. If lint fails, test is skipped automatically.",
      learnerShouldBeAbleToSay: "I use needs to make sure lint passes before tests run, creating a quality gate."
    }
  ],
  guidedEdits: [
    {
      id: "g-ci-1",
      instruction: "Add a test job that needs lint to run first. It should check out code, set up Python, install pytest, and run python -m pytest.",
      conceptIds: ["ops.ci.github_actions.basic"],
      targetCodeFragment: "jobs:\n  lint:",
      expectedObservation: "The workflow has a test job that depends on lint using needs: lint.",
      wrongTurnHint: "Add a new job block after lint, set needs: lint, and include checkout, setup-python, pip install pytest, and pytest steps."
    },
    {
      id: "g-ci-2",
      instruction: "Add pull_request to the trigger events so PRs are also verified.",
      conceptIds: ["ops.ci.github_actions.basic"],
      targetCodeFragment: "on:\n  push:",
      expectedObservation: "The workflow triggers on both push and pull_request events.",
      wrongTurnHint: "Add a line with pull_request: under the on: block, at the same indentation level as push:."
    }
  ],
  errorClinic: [
    {
      id: "e-ci-1",
      conceptIds: ["ops.ci.github_actions.basic"],
      brokenExample: "jobs:\n  test:\n    steps:\n      - run: python -m pytest",
      symptom: "The workflow fails because Python and pytest are not installed in the runner environment.",
      likelyCause: "Missing setup steps: actions/checkout and actions/setup-python must run before any Python commands.",
      fixStrategy: "Add uses: actions/checkout@v3 and uses: actions/setup-python@v4 before the run step."
    },
    {
      id: "e-ci-2",
      conceptIds: ["ops.ci.github_actions.basic"],
      brokenExample: "jobs:\n  deploy:\n    steps:\n      - run: ./deploy.sh",
      symptom: "Broken code is deployed because lint and test jobs are not required before deployment.",
      likelyCause: "The deploy job does not declare needs: [lint, test], so it runs even when verification fails.",
      fixStrategy: "Set needs: [lint, test] on the deploy job so it only runs after all verification jobs pass."
    }
  ],
  codeLabBridge: {
    story: "With test and lint commands ready locally, a CI workflow automates them on every push so nothing is forgotten.",
    usesConcepts: ["ops.ci.github_actions.basic"],
    learnerOwns: ["workflow"],
    checkerOwns: ["ci-workflow-has-steps-in-each-job"],
    runExpectation: "prints workflow model passed"
  },
  understandingProofPrompt: "When would running checks in parallel give faster feedback? What changes when test depends on lint?",
  exitTicket: [
    "I know how to write a GitHub Actions workflow with triggers and jobs.",
    "I understand why CI workflows should gate deployment behind passing verification jobs."
  ]
};

// ---------------------------------------------------------------------------
// Lesson 3 — Manage Secrets With Environment Variables (concept_only)
// ---------------------------------------------------------------------------

const secretsManagementLesson = proofLesson({
  id: "lesson-python-secrets-management",
  moduleId: "module-python-ops",
  slug: "python-secrets-management",
  title: "Manage Secrets With Environment Variables",
  summary: "Load API keys, database passwords, and other secrets from the environment using a typed boundary.",
  bodyMarkdown: "**Python simulation** • Use fake values only. A dataclass groups related fields. Its default representation normally shows values, so use repr=False on secret fields. Check for missing values once when building the object. The rest of your app can then rely on those checks.\n\nChoose Run checks to test your Python model offline. The desktop task describes a separate project exercise.",
  estimatedMinutes: 12,
  difficulty: "applied",
  skillIds: ["skill-python-professional", "skill-secret-handling", "skill-testing-debugging"],
  quizId: "quiz-python-secrets-management",
  desktopTask: "Create a Secrets dataclass that loads DB_PASSWORD and API_KEY from environment variables at startup.",
  evidencePrompt: "Record the Secrets dataclass, the from_env classmethod, and proof that missing secrets raise clear errors.",
  language: "Python simulation",
  tools: ["Secrets dataclass", "environment variables", "startup boundary", ".env.example"],
  synopsis: "Read required values once at startup. Share only the values each component needs.",
  prerequisites: [
    "Know how to load config from environment variables.",
    "Know that hardcoded secrets in git history are exposed to everyone with repo access."
  ],
  testingFocus: "The lab checks field assignment, missing values and whether the object representation exposes the fake values.",
  objective: "Create a typed secrets boundary that loads credentials from environment variables at startup.",
  whyItMatters: "A single validation point makes accidental disclosure easier to spot.",
  coreConcept: "A Secrets dataclass with a from_env classmethod loads all credentials at a single startup boundary. Required secrets raise errors immediately if missing. The rest of the app receives the typed Secrets object and never accesses os.environ.",
  workedExample: "Secrets.from_env({'DB_PASSWORD': 'demo', 'API_KEY': 'sample'}) builds an object from dummy values.",
  guidedExercise: "Create a Secrets dataclass with from_env that loads DB_PASSWORD and API_KEY, validates they are present, and raises ValueError if any are missing.",
  missionConnection: "This adds professional secret handling to the deploy pipeline, protecting production credentials.",
  reflectionPrompt: "Should default values ever be provided for secrets like API keys and database passwords, or should they always be required?",
  practiceStarter: "env = {'API_KEY': 'sample'}\nprint('configured' if env.get('API_KEY') else 'missing')",
  practiceExpected: "configured",
  practiceCheck: "Only print the status. Clear the dummy value and repeat.",
  practiceReps: pythonSecretsPracticeReps,
  miniTitle: "Create a typed secrets boundary",
  miniGoal: "Complete Secrets.from_env with a dictionary of dummy settings.",
  miniSteps: ["Define Secrets dataclass with db_password and api_key fields", "Implement from_env classmethod", "Validate required secrets are present", "Mask secrets in output and logs"],
  miniDeliverables: ["Secrets dataclass", "from_env classmethod", "Missing-secret error handling"],
  verifierCommand: "Run checks with fake values. For desktop evidence, run tests with mock environment variables.",
  expectedEvidence: "Record test results using only dummy data and the missing-field message.",
  projectConnection: "Practice handling settings before connecting a real environment.",
  requiredCodeIncludes: ["Secrets", "from_env"],
  requiredOutputIncludes: ["settings validation passed"],
  runnerLanguage: "python",
  runnerStarterCode: `from dataclasses import dataclass, field

@dataclass
class Secrets:
    db_password: str = field(repr=False)
    api_key: str = field(repr=False)

    @classmethod
    def from_env(cls, env):
        # For each absent, empty or whitespace-only value, raise ValueError
        # naming the missing field. Keep the fields hidden in repr().
        # Return cls(password, key) with the original values.
        return cls('', '')

print(Secrets.from_env({'DB_PASSWORD': 'demo', 'API_KEY': 'sample'}))`,
  runnerTestCode: `for password, key in [('demo', 'sample'), ('trial', 'fixture')]:
    result = Secrets.from_env({'DB_PASSWORD': password, 'API_KEY': key})
    assert isinstance(result, Secrets), 'Return an instance using cls.'
    assert (result.db_password, result.api_key) == (password, key), 'Check field order.'
    assert password not in repr(result) and key not in repr(result), 'Keep repr=False on both fields.'
print('settings validation passed')`,
  hiddenTests: [
    {
      id: "secrets-rejects-missing-key",
      name: "Reject a blank or absent credential by name",
      code: `for missing in ['DB_PASSWORD', 'API_KEY']:
    for empty in [None, '', '  ']:
        env = {'DB_PASSWORD': 'fixture', 'API_KEY': 'fixture'}
        if empty is None:
            del env[missing]
        else:
            env[missing] = empty
        try:
            Secrets.from_env(env)
        except ValueError as error:
            assert missing in str(error) and 'fixture' not in str(error)
        else:
            raise AssertionError('Blank or absent field accepted')`
    }
  ],
  curriculum: {
    level: 9,
    sequence: 3,
    version: "2.0.0",
    lessonKind: "concept_only",
    teaches: ["py.secrets.env"],
    requires: ["py.config.env", "py.file.input"],
    visibleCodeConcepts: ["py.secrets.env"],
    quizConcepts: ["py.secrets.env"],
    usesButDoesNotTeach: ["py.import"],
    proofOutputs: ["terminal_stdout"]
  }
});

secretsManagementLesson.depth = {
  primaryConceptId: "py.secrets.env",
  secondaryConceptIds: [],
  maxNewConcepts: 1,
  conceptCapsules: [
    {
      conceptId: "py.secrets.env",
      definition: "A security pattern that loads all credentials (API keys, passwords, tokens) from environment variables at a single startup boundary, never from hardcoded source code.",
      mentalModel: "Think of the passwords boundary like a secure lockbox at the entrance of a building. The lockbox holds all keys (secrets). People inside the building never carry the master key — they get access through the lockbox.",
      syntaxShape: "@dataclass\nclass Secrets:\n    db_password: str\n    api_key: str\n    @classmethod\n    def from_env(cls):\n        return cls(db_password=os.environ['DB_PASSWORD'],\n                    api_key=os.environ['API_KEY'])",
      tinyExample: "Secrets.from_env() is called once at startup and the instance is passed to code that needs it.",
      commonMistake: "Providing default fallback values for secrets (e.g., os.environ.get('API_KEY', 'dev-key')) which could accidentally be used in production.",
      repairHint: "Use os.environ['KEY'] (which raises KeyError if missing) instead of os.environ.get with a default. Required secrets should always fail loudly when absent.",
      usedIn: ["learn", "practice"]
    }
  ],
  codeWalkthrough: [
    {
      id: "w-sec-1",
      label: "Secrets from_env boundary",
      codeFragment: "@dataclass\nclass Secrets:\n    db_password: str\n    api_key: str\n\n    @classmethod\n    def from_env(cls):\n        return cls(\n            db_password=os.environ['DB_PASSWORD'],\n            api_key=os.environ['API_KEY']\n        )",
      conceptIds: ["py.secrets.env"],
      explanation: "Defines a dataclass with all secret fields. The from_env classmethod reads each secret from os.environ using bracket access (which raises KeyError if missing).",
      learnerShouldBeAbleToSay: "I use a dataclass with a from_env classmethod to load all secrets at one startup boundary."
    },
    {
      id: "w-sec-2",
      label: "No defaults for secrets",
      codeFragment: "db_password=os.environ['DB_PASSWORD']  # raises KeyError if missing",
      conceptIds: ["py.secrets.env"],
      explanation: "Uses bracket access instead of .get() so missing secrets fail immediately with a clear error, not with a silent None.",
      learnerShouldBeAbleToSay: "I use os.environ['KEY'] instead of os.environ.get to ensure missing required secrets fail immediately."
    }
  ],
  guidedEdits: [
    {
      id: "g-sec-1",
      instruction: "Hide both fields from the printed representation.",
      conceptIds: ["py.secrets.env"],
      targetCodeFragment: "db_password: str = field(repr=False)",
      expectedObservation: "Printing a Secrets instance shows Secrets().",
      wrongTurnHint: "Use field(repr=False) on each field."
    },
    {
      id: "g-sec-2",
      instruction: "Check both values before calling cls.",
      conceptIds: ["py.secrets.env"],
      targetCodeFragment: "return cls('', '')",
      expectedObservation: "A blank required value produces a clear error with the field name.",
      wrongTurnHint: "Use env.get(name, '').strip() for the blank check. Return the original values."
    }
  ],
  errorClinic: [
    {
      id: "e-sec-1",
      conceptIds: ["py.secrets.env"],
      brokenExample: "db_password = os.environ.get('DB_PASSWORD', 'default_pass')",
      symptom: "When DB_PASSWORD is not set, the code silently uses 'default_pass' instead of failing, potentially exposing a weak default in production.",
      likelyCause: "Using .get() with a default value instead of bracket access for required secrets.",
      fixStrategy: "Replace os.environ.get with os.environ['DB_PASSWORD'] so missing secrets raise KeyError immediately."
    },
    {
      id: "e-sec-2",
      conceptIds: ["py.secrets.env"],
      brokenExample: "print(f'Connecting to database with password {db_password}')",
      symptom: "The plain-text password appears in logs, terminal output, or CI logs, exposing the credential.",
      likelyCause: "Printing or logging the raw secret value instead of masking it.",
      fixStrategy: "Never log or print secret values. Use '***' in any output that includes credential information."
    }
  ],
  codeLabBridge: {
    story: "The tracker needs database credentials and API keys to run. Hardcoding them would expose secrets. A typed Secrets boundary loads everything at startup from the environment.",
    usesConcepts: ["py.secrets.env"],
    learnerOwns: ["Secrets", "from_env"],
    checkerOwns: ["secrets-rejects-missing-key"],
    runExpectation: "prints settings validation passed"
  },
  understandingProofPrompt: "Why should secrets use os.environ['KEY'] (no default) instead of os.environ.get('KEY', 'default')? What incident could a silent default cause?",
  exitTicket: [
    "I know how to create a typed secrets boundary that loads credentials from environment variables.",
    "I understand why required secrets should never have default fallback values."
  ]
};

// ---------------------------------------------------------------------------
// Lesson 4 — Production Deployment Strategies (concept_only)
// ---------------------------------------------------------------------------

const deploymentStrategiesLesson = proofLesson({
  id: "lesson-python-deployment-strategies",
  moduleId: "module-python-ops",
  slug: "python-deployment-strategies",
  title: "Choose Safe Deployment Strategies",
  summary: "Check a release plan before anyone switches traffic.",
  bodyMarkdown: "**Python simulation** • A runbook is a list of release steps. Blue-green switches between two environments, canary starts with a few users and rolling replaces a few instances at a time. Check the plan before considering a release. No actions are executed.\n\nChoose Run checks to test your Python model offline. The desktop task describes a separate project exercise.",
  estimatedMinutes: 13,
  difficulty: "applied",
  skillIds: ["skill-python-professional", "skill-ci-release", "skill-testing-debugging"],
  quizId: "quiz-python-deployment-strategies",
  desktopTask: "Create a deployment runbook for the Study Tracker with strategy, health check endpoint, and rollback command.",
  evidencePrompt: "Record the deployment strategy names, the health check endpoint, the rollback plan, and one risk per strategy.",
  language: "Python simulation",
  tools: ["blue-green deploy", "canary release", "rolling update", "health check", "rollback plan"],
  synopsis: "You are learning how to deploy code safely. A deployment strategy controls how new software reaches users, minimizing downtime and risk. Each strategy has different trade-offs between speed, safety, and cost.",
  prerequisites: [
    "Know that CI runs automated checks before deployment.",
    "Know the difference between development and production environments."
  ],
  testingFocus: "The checker compares the strategy with the supported names and looks for blank or missing entries.",
  objective: "Design a safe deployment runbook with strategy, health check, and rollback plan.",
  whyItMatters: "Deploying without a strategy risks downtime for all users. A runbook documents the exact steps to deploy, verify, and rollback so incidents are handled systematically.",
  coreConcept: "A deployment runbook documents: the strategy (blue-green, canary, or rolling), the health check endpoint (e.g., /health), the rollback command, and the monitoring window. Each strategy trades off speed vs safety.",
  workedExample: "A blue-green deploy creates a new environment (green), runs health checks, switches traffic from blue to green, then keeps blue as rollback target.",
  guidedExercise: "Check all four fields. A missing or blank value should block the plan.",
  missionConnection: "This prepares the ops workflow for deploying the Study Tracker to a real server.",
  reflectionPrompt: "When would you choose a canary deploy over blue-green? What additional monitoring does a canary need?",
  practiceStarter: "plan = {'rollback_command': ''}\nprint(bool(plan['rollback_command']))",
  practiceExpected: "False",
  practiceCheck: "Fill in a rollback step. A completed plan still needs a real rehearsal.",
  practiceReps: pythonDeploymentPracticeReps,
  miniTitle: "Create a deployment runbook",
  miniGoal: "Return a Boolean for whether a proposed runbook has the required details.",
  miniSteps: ["Choose a deployment strategy", "Define the health check endpoint", "Write the rollback command", "Set a monitoring window"],
  miniDeliverables: ["Deployment runbook", "Strategy explanation", "Rollback procedure"],
  verifierCommand: "Run checks, then review the separate desktop runbook manually.",
  expectedEvidence: "Capture a complete plan and one blocked example. This exercise does not deploy software.",
  projectConnection: "This runbook guides the actual deployment of the Study Tracker with professional safety practices.",
  requiredCodeIncludes: ["is_ready"],
  requiredOutputIncludes: ["runbook model passed"],
  runnerLanguage: "python",
  runnerStarterCode: `def is_ready(plan):
    # Accept only blue-green, canary or rolling strategies.
    # Require nonblank strings for health_check_endpoint,
    # rollback_command and monitor_window. Missing fields return False.
    return False

print(is_ready({'strategy': 'rolling'}))`,
  runnerTestCode: `plan = {'strategy': 'blue-green', 'health_check_endpoint': '/health', 'rollback_command': 'route to blue', 'monitor_window': '10m'}
assert is_ready(plan) is True, 'Check all four fields on a complete plan.'
assert is_ready({}) is False, 'A missing field must block the plan.'
print('runbook model passed')`,
  hiddenTests: [
    {
      id: "deploy-requires-rollback",
      name: "Check supported strategies and each required field",
      code: `plan = {'strategy': 'rolling', 'health_check_endpoint': '/status', 'rollback_command': 'restore', 'monitor_window': '2m'}
assert is_ready(plan) is True and is_ready(dict(plan, strategy='canary')) is True
assert is_ready(dict(plan, strategy='other')) is False
for name in plan:
    incomplete = plan.copy()
    del incomplete[name]
    assert is_ready(incomplete) is False
    for invalid in ('  ', 2, True, None):
        incomplete[name] = invalid
        assert is_ready(incomplete) is False`
    }
  ],
  curriculum: {
    level: 9,
    sequence: 4,
    version: "2.0.0",
    lessonKind: "concept_only",
    teaches: ["ops.deploy.strategies"],
    requires: ["ops.ci.github_actions.basic"],
    visibleCodeConcepts: ["ops.deploy.strategies"],
    quizConcepts: ["ops.deploy.strategies"],
    usesButDoesNotTeach: [],
    proofOutputs: ["terminal_stdout"]
  }
});

deploymentStrategiesLesson.depth = {
  primaryConceptId: "ops.deploy.strategies",
  secondaryConceptIds: [],
  maxNewConcepts: 1,
  conceptCapsules: [
    {
      conceptId: "ops.deploy.strategies",
      definition: "Systematic approaches to releasing new software versions into production, balancing speed, safety, and user impact through techniques like blue-green, canary, and rolling deployments.",
      mentalModel: "Think of deployment strategies like changing a traffic light: blue-green is like building a new intersection entirely before redirecting traffic; canary is like letting one car test the new route first; rolling is like repaving one lane at a time.",
      syntaxShape: "deploy_runbook = {'strategy': 'blue-green', 'health_check': '/health', 'rollback': 'kubectl undo'}",
      tinyExample: "blue-green: deploy to new env, test, switch traffic, keep old env as rollback.",
      commonMistake: "Skipping health checks before switching traffic, so broken code reaches users before anyone notices.",
      repairHint: "Always run health checks against the new environment before routing traffic to it. Automate the check so it cannot be skipped.",
      usedIn: ["learn", "practice"]
    }
  ],
  codeWalkthrough: [
    {
      id: "w-dep-1",
      label: "Blueprint green deployment",
      codeFragment: "blue-green: deploy new version to 'green' env, run health checks,\nswitch traffic from 'blue' to 'green', keep 'blue' as rollback",
      conceptIds: ["ops.deploy.strategies"],
      explanation: "Blue-green maintains two identical environments. The new version deploys to the inactive one, gets verified, then receives all traffic. The previous version remains available for instant rollback.",
      learnerShouldBeAbleToSay: "I understand blue-green deployment keeps a hot standby environment for instant rollback."
    },
    {
      id: "w-dep-2",
      label: "Health check gate",
      codeFragment: "if health_check_passes:\n    switch_traffic(new_version)\nelse:\n    abort_deployment()\n    notify_team()",
      conceptIds: ["ops.deploy.strategies"],
      explanation: "Health checks gate the traffic switch. If the new version fails health checks, deployment aborts automatically and the team is notified.",
      learnerShouldBeAbleToSay: "I know that health checks must pass before traffic is switched to the new version."
    }
  ],
  guidedEdits: [
    {
      id: "g-dep-1",
      instruction: "Add a health check endpoint and rollback command to the deployment runbook.",
      conceptIds: ["ops.deploy.strategies"],
      targetCodeFragment: "runbook = {\n    'strategy': 'blue-green',\n    'health_check_endpoint': '',\n    'rollback_command': ''\n}",
      expectedObservation: "The runbook now has a health check endpoint and rollback command alongside the strategy.",
      wrongTurnHint: "Set health_check_endpoint to '/health' and rollback_command to a specific undo command like 'kubectl rollout undo'."
    },
    {
      id: "g-dep-2",
      instruction: "Return False if the endpoint is missing.",
      conceptIds: ["ops.deploy.strategies"],
      targetCodeFragment: "def is_ready(plan):\n    return False",
      expectedObservation: "The runbook is not ready until health check endpoint is populated.",
      wrongTurnHint: "Use plan.get('health_check_endpoint', '').strip() to detect missing or blank paths."
    }
  ],
  errorClinic: [
    {
      id: "e-dep-1",
      conceptIds: ["ops.deploy.strategies"],
      brokenExample: "deploy new version directly to production, no health check",
      symptom: "Broken code reaches all users immediately with no way to detect the failure before impact.",
      likelyCause: "Skipping health checks and using a direct-to-production deploy without any safety gate.",
      fixStrategy: "Use a blue-green or canary strategy with automated health checks that gate the traffic switch."
    },
    {
      id: "e-dep-2",
      conceptIds: ["ops.deploy.strategies"],
      brokenExample: "runbook = {'strategy': 'rolling', 'health_check': '/health', 'rollback': ''}",
      symptom: "When the deployment fails, there is no documented rollback procedure, causing extended downtime.",
      likelyCause: "The runbook is missing a rollback command because the team assumed the deployment would work.",
      fixStrategy: "Always document a rollback command before deploying. The rollback target should be the exact previous version identifier."
    }
  ],
  codeLabBridge: {
    story: "With CI passing and secrets configured, the Study Tracker needs a safe deployment strategy. A runbook documents exactly how to deploy, verify, and rollback.",
    usesConcepts: ["ops.deploy.strategies"],
    learnerOwns: ["is_ready"],
    checkerOwns: ["deploy-requires-rollback"],
    runExpectation: "prints runbook model passed"
  },
  understandingProofPrompt: "Why is a canary deployment safer than a rolling update for critical changes? What monitoring metrics would make you abort a canary?",
  exitTicket: [
    "I know the differences between blue-green, canary, and rolling deployment strategies.",
    "I understand why every deployment needs a health check gate and a documented rollback plan."
  ]
};

// ---------------------------------------------------------------------------
// Lesson 5 — Monitoring and Health Checks (concept_only)
// ---------------------------------------------------------------------------

const monitoringBasicsLesson = proofLesson({
  id: "lesson-python-monitoring-basics",
  moduleId: "module-python-ops",
  slug: "python-monitoring-basics",
  title: "Add Monitoring and Health Checks",
  summary: "Set up structured logging, health check endpoints, and alert thresholds for the deployed Study Tracker.",
  bodyMarkdown: "**Python simulation** • A health report answers whether the service can do its job. A structured log records what happened using named fields. A threshold turns a measurement into an alert. Use supplied strings for time and made-up data for this exercise.\n\nChoose Run checks to test your Python model offline. The desktop task describes a separate project exercise.",
  estimatedMinutes: 12,
  difficulty: "applied",
  skillIds: ["skill-python-professional", "skill-ci-release", "skill-testing-debugging"],
  quizId: "quiz-python-monitoring-basics",
  desktopTask: "Create a health check endpoint, structured log format, and alert threshold configuration.",
  evidencePrompt: "Record the health check JSON format, a sample structured log entry, and the alert threshold rules.",
  language: "Python simulation",
  tools: ["health check endpoint", "structured JSON logging", "alert thresholds", "log levels"],
  synopsis: "You are learning to monitor a deployed application. Monitoring tells you whether the app is healthy, what errors are occurring, and when to alert the team.",
  prerequisites: [
    "Know the difference between info, warning, and error log levels.",
    "Know that a health check endpoint returns the application status."
  ],
  testingFocus: "Tests vary the connection, timestamp and latency. The checker reads the dictionaries your functions return.",
  objective: "Set up health checks, structured logging, and alert thresholds for a deployed application.",
  whyItMatters: "Without monitoring, you discover outages when users report them. Health checks and structured logging let you detect problems before users notice.",
  coreConcept: "A health check endpoint returns structured JSON with status, version, timestamp, and dependency status. Structured logging emits JSON objects with event, severity, and context fields. Alert thresholds define when a metric triggers a notification.",
  workedExample: "GET /health returns {'status': 'ok', 'version': '1.0.0', 'database': 'connected', 'timestamp': '2026-06-21T10:00:00Z'}.",
  guidedExercise: "Create a health check response schema, write a sample structured log entry, and define alert thresholds for database errors and high latency.",
  missionConnection: "This completes the ops workflow: deploy the Study Tracker and monitor it in production.",
  reflectionPrompt: "Which metrics are most important to alert on immediately vs track as trends over time?",
  practiceStarter: "connected = False\nprint('ok' if connected else 'degraded')",
  practiceExpected: "degraded",
  practiceCheck: "Predict the new status before changing connected to True.",
  practiceReps: pythonMonitoringPracticeReps,
  miniTitle: "Create a health check and monitoring config",
  miniGoal: "Model health, log and alert decisions with three Python functions.",
  miniSteps: ["Define the health check response schema", "Create a sample structured log entry", "Set alert thresholds for error rate and latency"],
  miniDeliverables: ["Health check JSON schema", "Sample structured log", "Alert threshold rules"],
  verifierCommand: "Run checks locally. Review sample reports and log entries separately.",
  expectedEvidence: "Health check response, sample log entry, and documented alert thresholds.",
  projectConnection: "This monitoring setup keeps the deployed Study Tracker observable in production.",
  requiredCodeIncludes: ["health_check", "structured_log", "alert"],
  requiredOutputIncludes: ["monitoring model passed"],
  runnerLanguage: "python",
  runnerStarterCode: `def health_check(version, connected, timestamp):
    # Return version and timestamp, plus database (connected/disconnected)
    # and status (ok/degraded) based on connected.
    return {}

def structured_log(event, severity, timestamp, context):
    # Return a dictionary using the four parameter names as keys.
    return {}

def alert(errors, latency_ms):
    # Return True if errors > 0 or latency_ms > 500, otherwise False.
    return False

print(health_check('1.0', True, '08:00'))`,
  runnerTestCode: `assert health_check('1.0', True, '08:00') == {'status': 'ok', 'database': 'connected', 'version': '1.0', 'timestamp': '08:00'}, 'Check the names of all four health fields.'
assert structured_log('sync', 'info', '08:00', {}) == {'event': 'sync', 'severity': 'info', 'timestamp': '08:00', 'context': {}}, 'Preserve all four log fields.'
assert alert(0, 500) is False and alert(0, 501) is True, 'Alert above 500 ms.'
print('monitoring model passed')`,
  hiddenTests: [
    {
      id: "monitor-degraded-status",
      name: "Vary dependency status, log details and errors",
      code: `assert health_check('2', False, '10:00') == {'status': 'degraded', 'database': 'disconnected', 'version': '2', 'timestamp': '10:00'}
assert structured_log('db', 'error', '10:01', {'count': 1}) == {'event': 'db', 'severity': 'error', 'timestamp': '10:01', 'context': {'count': 1}}
assert alert(1, 20) is True and alert(0, 50) is False`
    }
  ],
  curriculum: {
    level: 9,
    sequence: 5,
    version: "2.0.0",
    lessonKind: "concept_only",
    teaches: ["ops.monitoring.basics", "py.time"],
    requires: [],
    visibleCodeConcepts: ["ops.monitoring.basics"],
    quizConcepts: ["ops.monitoring.basics"],
    usesButDoesNotTeach: ["py.json", "py.import", "py.logging", "py.logging.warning"],
    proofOutputs: ["terminal_stdout"]
  }
});

monitoringBasicsLesson.depth = {
  primaryConceptId: "ops.monitoring.basics",
  secondaryConceptIds: ["py.time"],
  maxNewConcepts: 2,
  conceptCapsules: [
    {
      conceptId: "ops.monitoring.basics",
      definition: "The practice of tracking application health, errors, and performance through structured logging, health check endpoints, and configurable alert thresholds.",
      mentalModel: "Think of monitoring like a car dashboard: the health check is the 'check engine' light, structured logs are the diagnostic data stream, and alerts are the warning chimes for specific conditions.",
      syntaxShape: "health = {'status': 'ok', 'version': '1.0.0', 'database': 'connected'}",
      tinyExample: "GET /health returns JSON with status, version, and dependency checks.",
      commonMistake: "Health check always returns 'ok' even when database or other dependencies are down, hiding problems from operators.",
      repairHint: "Check each dependency individually and aggregate their status. The top-level status should reflect the worst dependency state.",
      usedIn: ["learn", "practice"]
    },
    {
      conceptId: "py.time",
      definition: "The time module measures elapsed time with time.time() and pauses execution with time.sleep().",
      mentalModel: "Think of time.time() as reading a stopwatch and time.sleep() as setting a kitchen timer: one tells you how much time has passed, the other makes the program wait before it continues.",
      syntaxShape: "import time\nstart = time.time()\nelapsed = time.time() - start\ntime.sleep(0.5)",
      tinyExample: "import time\nstart = time.time()\nrun_health_check()\nprint(f'elapsed: {time.time() - start:.2f}s')",
      commonMistake: "Measuring elapsed time with a fixed time.sleep() instead of subtracting two time.time() readings, which reports the planned delay rather than the real duration.",
      repairHint: "Read time.time() before and after the operation and subtract the two readings to get the actual elapsed seconds.",
      usedIn: ["learn"]
    }
  ],
  codeWalkthrough: [
    {
      id: "w-mon-1",
      label: "Health check with dependency status",
      codeFragment: "def health_check():\n    db_status = check_database()\n    return {\n        'status': 'ok' if db_status else 'degraded',\n        'database': 'connected' if db_status else 'disconnected',\n        'version': '1.0.0'\n    }",
      conceptIds: ["ops.monitoring.basics"],
      explanation: "Checks the database connection and returns a JSON response with the aggregated status. If the database is down, status becomes 'degraded' instead of 'ok'.",
      learnerShouldBeAbleToSay: "I check each dependency individually in the health check and report the worst status."
    },
    {
      id: "w-mon-2",
      label: "Structured JSON logging",
      codeFragment: "import logging\nimport json\nlogger = logging.getLogger('study_tracker')\nlogger.info(json.dumps({'event': 'session_added', 'topic': 'python', 'minutes': 30}))",
      conceptIds: ["ops.monitoring.basics"],
      explanation: "Emits a structured JSON log entry that monitoring tools can parse. Each entry has an event name, severity, and context fields.",
      learnerShouldBeAbleToSay: "I use structured JSON logging so monitoring tools can filter and alert on specific events."
    },
    {
      id: "w-mon-3",
      label: "Measure latency with time.time()",
      codeFragment: "import time\nstart = time.time()\nrun_health_check()\nelapsed = time.time() - start\nif elapsed > 0.5:\n    logger.warning(f'slow health check: {elapsed:.2f}s')",
      conceptIds: ["py.time"],
      explanation: "Reads the clock before and after the health check and subtracts the two readings to get the elapsed seconds. Monitoring compares that duration against the latency alert threshold.",
      learnerShouldBeAbleToSay: "I measure how long a health check takes with time.time() so I can alert when a response is slower than the latency threshold."
    },
    {
      id: "w-mon-4",
      label: "Pace repeated probes with time.sleep()",
      codeFragment: "import time\nfor attempt in range(3):\n    if check_database():\n        break\n    time.sleep(1)\nelse:\n    logger.error('database still down after 3 probes')",
      conceptIds: ["py.time"],
      explanation: "Pauses between repeated dependency probes so a struggling database is not hammered with rapid requests. The sleep is deliberate pacing, separate from measuring elapsed time.",
      learnerShouldBeAbleToSay: "I use time.sleep() to wait between repeated health-check probes instead of retrying in a tight loop."
    }
  ],
  guidedEdits: [
    {
      id: "g-mon-1",
      instruction: "Use connected to select the database and status fields.",
      conceptIds: ["ops.monitoring.basics"],
      targetCodeFragment: "def health_check(version, connected, timestamp):",
      expectedObservation: "The health check now reports database status and sets overall status to 'degraded' when disconnected.",
      wrongTurnHint: "Try 'connected' if connected else 'disconnected'."
    },
    {
      id: "g-mon-2",
      instruction: "Add event, severity, and context data to the structured log entry.",
      conceptIds: ["ops.monitoring.basics"],
      targetCodeFragment: "def structured_log(event, severity, timestamp, context):",
      expectedObservation: "The log entry includes event name, severity, timestamp, and context fields.",
      wrongTurnHint: "Return a dictionary containing the original context under the key 'context'."
    }
  ],
  errorClinic: [
    {
      id: "e-mon-1",
      conceptIds: ["ops.monitoring.basics"],
      brokenExample: "def health_check():\n    return {'status': 'ok'}",
      symptom: "The health check always says 'ok' even when the database is disconnected or the app is broken.",
      likelyCause: "The health check does not check any dependencies. It reports status without verifying anything.",
      fixStrategy: "Add individual checks for each dependency (database, cache, upstream API) and aggregate their status into the response."
    },
    {
      id: "e-mon-2",
      conceptIds: ["ops.monitoring.basics"],
      brokenExample: "print(f'Session added: {topic}')",
      symptom: "Logs are unstructured text that monitoring tools cannot parse reliably, making automated alerting impossible.",
      likelyCause: "Using plain print or f-string logging instead of structured JSON format.",
      fixStrategy: "Replace print statements with structured logging using JSON format: logger.info(json.dumps({'event': 'session_added', 'topic': topic}))."
    }
  ],
  codeLabBridge: {
    story: "After deploying the Study Tracker with a safe strategy, monitoring tells you it is healthy. Health checks, structured logs, and alerts keep the deployment observable.",
    usesConcepts: ["ops.monitoring.basics"],
    learnerOwns: ["health_check", "structured_log", "alert"],
    checkerOwns: ["monitor-degraded-status"],
    runExpectation: "prints monitoring model passed"
  },
  understandingProofPrompt: "Why should a health check check each dependency individually rather than returning a blanket status? What is the difference between 'degraded' and 'down'?",
  exitTicket: [
    "I know how to design a health check endpoint with dependency status.",
    "I understand the role of structured logging and alert thresholds in production monitoring."
  ]
};

// ---------------------------------------------------------------------------
// Exports
// ---------------------------------------------------------------------------

export const level9Lessons: Lesson[] = [
  envConfigLesson,
  ciWorkflowLesson,
  secretsManagementLesson,
  deploymentStrategiesLesson,
  monitoringBasicsLesson
];

export const level9Quizzes: Quiz[] = [
  {
    id: "quiz-python-env-config",
    lessonId: "lesson-python-env-config",
    title: "Environment config checkpoint",
    passingScore: 80,
    questions: [
      {
        id: "question-python-env-config-1",
        prompt: "What does this code do when API_KEY is set?\n```python\nimport os\napi_key = os.environ.get(\"API_KEY\")\ndb_path = os.environ.get(\"DB_PATH\", \"tracker.db\")\nif not api_key:\n    print(\"Error: API_KEY is not set\")\n```",
        choices: ["It logs the key during startup", "It ignores the environment and always uses defaults", "It reads the settings without reporting a missing key"],
        correctChoiceIndex: 2,
        conceptIds: ["py.config.env"],
        explanation: "os.environ.get reads the value. When API_KEY is set, the error is skipped and both values are loaded."
      },
      {
        id: "question-python-env-config-2",
        prompt: "You committed a file with api_key = \"sk-abc123\" hardcoded. After a teammate clones the repo, what is the risk?",
        choices: ["A later deletion also removes the value from earlier revisions", "Anyone with repository access can read it", "The key is available only to contributors who run the script"],
        correctChoiceIndex: 1,
        conceptIds: ["py.config.env"],
        explanation: "Hardcoded credentials in source code are visible in the git history to anyone who can access the repo."
      },
      {
        id: "question-python-env-config-3",
        prompt: "Why load all environment config at startup into a dictionary instead of calling os.environ.get throughout the code?",
        choices: ["Read and validate once at the boundary", "Let the operating system encrypt the in-memory settings", "Remove the need for defaults"],
        correctChoiceIndex: 0,
        conceptIds: ["py.config.env"],
        explanation: "Loading config at the boundary centralizes environment access and makes the rest of the code testable with different config values."
      }
    ]
  },
  {
    id: "quiz-python-ci-workflow",
    lessonId: "lesson-python-ci-workflow",
    title: "CI workflow checkpoint",
    passingScore: 80,
    questions: [
      {
        id: "question-python-ci-workflow-1",
        prompt: "What does this CI workflow snippet do?\n```yaml\non:\n  push:\n  pull_request:\n\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v3\n      - uses: actions/setup-python@v4\n      - run: python -m pytest\n```",
        choices: ["Runs tests on every push and pull request", "Runs tests only when a pull request is merged into the default branch", "Runs pytest before a local commit is created"],
        correctChoiceIndex: 0,
        explanation: "The on block triggers on push and pull_request, and the test job runs pytest after checkout and Python setup.",
        conceptIds: ["ops.ci.github_actions.basic"]
      },
      {
        id: "question-python-ci-workflow-2",
        prompt: "Your CI workflow deploys to production before tests have finished. What should you add to prevent this?",
        choices: ["Move deployment below tests in the file", "Set all three jobs to run on the same operating system", "Make deploy depend on successful lint and test jobs"],
        correctChoiceIndex: 2,
        explanation: "The needs keyword creates a dependency so deploy only runs after lint and test jobs succeed.",
        conceptIds: ["ops.ci.github_actions.basic"]
      },
      {
        id: "question-python-ci-workflow-3",
        prompt: "Why include separate lint and test jobs instead of running everything in one job?",
        choices: ["Reuse one process for both commands", "Run independent checks in parallel and see which failed", "Run tests only after a lint failure"],
        correctChoiceIndex: 1,
        conceptIds: ["ops.ci.github_actions.basic"],
        explanation: "Separate jobs with clear names make the CI output easier to read and allow parallel execution."
      }
    ]
  },
  {
    id: "quiz-python-secrets-management",
    lessonId: "lesson-python-secrets-management",
    title: "Secrets management checkpoint",
    passingScore: 80,
    questions: [
      {
        id: "question-python-secrets-management-1",
        prompt: "What does a Secrets dataclass with a from_env classmethod do?",
        choices: ["It reads environment values into a single settings object", "It refreshes every credential automatically on every attribute access", "It validates each value against the remote service"],
        correctChoiceIndex: 0,
        conceptIds: ["py.secrets.env"],
        explanation: "A Secrets dataclass with from_env reads all credentials from environment variables at one startup boundary, keeping secrets out of source code."
      },
      {
        id: "question-python-secrets-management-2",
        prompt: "Why should required secrets use os.environ['KEY'] instead of os.environ.get('KEY')?",
        choices: ["Missing keys yield an empty string by default", "Bracket access strips surrounding whitespace from the value", "Missing keys raise KeyError"],
        correctChoiceIndex: 2,
        conceptIds: ["py.secrets.env"],
        explanation: "os.environ['KEY'] raises KeyError immediately if the variable is not set, failing loudly instead of silently returning None."
      },
      {
        id: "question-python-secrets-management-3",
        prompt: "A teammate prints the API key in a log statement for debugging. What is the risk?",
        choices: ["Environment secrets are always masked by Python", "Anyone who can access the logs may see the key, including in copied reports", "Debug output only appears locally"],
        correctChoiceIndex: 1,
        conceptIds: ["py.secrets.env"],
        explanation: "Logging secrets exposes them in log files, CI output, terminal history, and support tickets. Secrets should always be masked or omitted from output."
      }
    ]
  },
  {
    id: "quiz-python-deployment-strategies",
    lessonId: "lesson-python-deployment-strategies",
    title: "Deployment strategies checkpoint",
    passingScore: 80,
    questions: [
      {
        id: "question-python-deployment-strategies-1",
        prompt: "What is the key advantage of a blue-green deployment?",
        choices: ["Keep the previous environment available for quick rollback", "Run one shared version with no duplicated resources", "Upgrade every instance in place"],
        correctChoiceIndex: 0,
        conceptIds: ["ops.deploy.strategies"],
        explanation: "Blue-green keeps the old environment (blue) fully running after the switch, enabling instant rollback if the new version fails."
      },
      {
        id: "question-python-deployment-strategies-2",
        prompt: "Your deployment pipeline deploys directly to production without health checks. What should you add?",
        choices: ["Start both releases behind the same unchecked route", "Run checks only after switching everyone to the new version", "Check the new version before shifting traffic"],
        correctChoiceIndex: 2,
        conceptIds: ["ops.deploy.strategies"],
        explanation: "Health checks verify the new version is working before traffic is routed to it, preventing broken code from reaching users."
      },
      {
        id: "question-python-deployment-strategies-3",
        prompt: "What should a deployment runbook include?",
        choices: ["Rollout steps, checks, rollback and monitoring", "Build steps and a release date", "Source changes and a description of the development environment"],
        correctChoiceIndex: 0,
        conceptIds: ["ops.deploy.strategies"],
        explanation: "A complete runbook documents the strategy, how to verify success (health check), how to undo (rollback), and how long to monitor."
      }
    ]
  },
  {
    id: "quiz-python-monitoring-basics",
    lessonId: "lesson-python-monitoring-basics",
    title: "Monitoring basics checkpoint",
    passingScore: 80,
    questions: [
      {
        id: "question-python-monitoring-basics-1",
        prompt: "What does a health check endpoint return?",
        choices: ["A concise status with version and dependency health", "A list of every request received during the last monitoring window", "The full application log"],
        correctChoiceIndex: 0,
        conceptIds: ["ops.monitoring.basics"],
        explanation: "A health check returns structured JSON with the overall status, version, and the status of each dependency (database, cache, etc.)."
      },
      {
        id: "question-python-monitoring-basics-2",
        prompt: "Your health check always returns 'ok' even when the database is down. What is the problem?",
        choices: ["The endpoint guarantees database recovery before the next request arrives", "Only the diagnostic logs are affected because routers ignore readiness checks", "Traffic may reach an instance unable to serve requests"],
        correctChoiceIndex: 2,
        conceptIds: ["ops.monitoring.basics"],
        explanation: "A health check that always reports 'ok' prevents operators and automation from detecting and responding to real problems."
      },
      {
        id: "question-python-monitoring-basics-3",
        prompt: "Why use structured JSON logging instead of plain print statements?",
        choices: ["JSON automatically removes secrets", "JSON guarantees delivery of every event", "Consistent fields enable automated analysis and alerting"],
        correctChoiceIndex: 2,
        conceptIds: ["ops.monitoring.basics"],
        explanation: "Structured JSON logs let monitoring tools parse fields (event, severity, duration) for automated dashboards and alerting."
      }
    ]
  }
];
