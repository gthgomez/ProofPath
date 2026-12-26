import type { Lesson, LessonPracticeBlock, Quiz } from "@/domain/types";
import { codeReadingQuiz, proofLesson } from "./shared";

// ---------------------------------------------------------------------------
// Practice rep pools
// ---------------------------------------------------------------------------

const pythonRegexPracticeReps: LessonPracticeBlock[] = [
  {
    starterCode: "import re\nDATE_PATTERN = r''\nSLUG_PATTERN = r''\n# Validate 2026-06-01 and api-client.\nprint('TODO')",
    expectedOutput: "True for 2026-06-01 and True for api-client.",
    checkYourAnswer: "Use new data so you practice the pattern, not the memorized example. Both validators should use fullmatch or anchored checks.",
    tier: "replicate"
  },
  {
    starterCode: "examples = ['2026-06-01-extra', 'Python Basics', 'api_client']\n# Mark each example invalid and say which rule it breaks.\nprint(examples)",
    expectedOutput: "All examples are invalid: partial date, spaces/case, and underscore slug.",
    checkYourAnswer: "This is the failure rep. If a partial date or uppercase slug passes, the validator is accepting more input than the parser contract allows.",
    tier: "diagnose"
  },
  {
    starterCode: "raw_row = {'date': '2026-06-01', 'topic_slug': 'api-client', 'minutes': '30'}\n# Run shape validation before parser conversion.\nprint(raw_row)",
    expectedOutput: "The row passes shape validation before deeper parser checks.",
    checkYourAnswer: "Project-shaped validation happens at the boundary. Regex checks the text shape before date parsing, minute conversion, or business rules run.",
    tier: "synthesize"
  }
];

const pythonServicePracticeReps: LessonPracticeBlock[] = [
  {
    starterCode: "class StudyTrackerService:\n    def __init__(self):\n        self.sessions = []\n    def add_session(self, topic, minutes):\n        self.sessions.append({'topic': topic, 'minutes': minutes})\n    def total_minutes(self):\n        return sum(s['minutes'] for s in self.sessions)\n\ntracker = StudyTrackerService()\n# Add python 30 and sql 20, then calculate total minutes.\nprint(tracker)",
    expectedOutput: "total_minutes returns 50 after adding python and sql sessions.",
    checkYourAnswer: "Repeat the same service behavior with new data. The total should come from stored sessions, not from a hardcoded return value.",
    tier: "replicate"
  },
  {
    starterCode: "class StudyTrackerService:\n    def __init__(self):\n        self.sessions = []\n    def add_session(self, topic, minutes):\n        self.sessions.append({'topic': topic, 'minutes': minutes})\n    def total_minutes(self):\n        return sum(s['minutes'] for s in self.sessions)\n\nfirst = StudyTrackerService()\nsecond = StudyTrackerService()\n# Prove adding to first does not change second.\nprint(first, second)",
    expectedOutput: "The second service still has 0 minutes after the first service changes.",
    checkYourAnswer: "This failure rep catches shared mutable state. Sessions should live on self for each instance, not on the class.",
    tier: "diagnose"
  },
  {
    starterCode: "class StudyTrackerService:\n    def __init__(self):\n        self.sessions = []\n    def add_session(self, topic, minutes):\n        self.sessions.append({'topic': topic, 'minutes': minutes})\n    def total_minutes(self):\n        return sum(s['minutes'] for s in self.sessions)\n\ntracker = StudyTrackerService()\n# Add repeated topics and ask for topic_minutes('python').\nprint(tracker)",
    expectedOutput: "topic_minutes('python') returns only the python total.",
    checkYourAnswer: "Project-shaped service methods answer product questions. A topic total should skip unrelated sessions without changing caller code.",
    tier: "synthesize"
  }
];

const pythonSqlitePracticeReps: LessonPracticeBlock[] = [
  {
    starterCode: "-- The lesson seeds this table for you: python 30 + python 20, and git 15.\n-- Report total minutes per topic with SUM and GROUP BY, ordered by topic.\nSELECT topic, SUM(minutes) FROM sessions GROUP BY topic ORDER BY topic;",
    expectedOutput: "git | 15\npython | 50",
    checkYourAnswer: "Repeat the read-only aggregate on the seeded data. SUM(minutes) with GROUP BY topic turns the two python rows into one 50-minute row and keeps git at 15; ORDER BY topic makes the output stable.",
    tier: "replicate"
  },
  {
    starterCode: "-- This query forgets SUM, so it returns one raw row per session instead of a per-topic total.\nSELECT topic, minutes FROM sessions ORDER BY topic;",
    expectedOutput: "git | 15\npython | 30\npython | 20",
    checkYourAnswer: "This failure rep shows what happens without aggregation: you get one row per session, not one total per topic. Add SUM(minutes) and GROUP BY topic so python collapses to a single 50-minute total.",
    tier: "diagnose"
  },
  {
    starterCode: "-- Project question: how many sessions and total minutes does each topic have?\nSELECT topic, COUNT(*) AS session_count, SUM(minutes) AS total_minutes\nFROM sessions\nGROUP BY topic\nORDER BY topic;",
    expectedOutput: "git | 1 | 15\npython | 2 | 50",
    checkYourAnswer: "Aggregate queries answer product questions at the data boundary: COUNT(*) reports the session count and SUM(minutes) reports the topic total. Keeping this in SQL means service code never has to build query strings.",
    tier: "synthesize"
  }
];

const fakeApiExample = `class ApiError(Exception):
    pass

class FakeResponse:
    def __init__(self, status_code, payload):
        self.status_code = status_code
        self._payload = payload
    def json(self):
        return self._payload

class FakeClient:
    def __init__(self, response):
        self.response = response
        self.timeout_seen = None
    def get(self, url, timeout):
        self.timeout_seen = timeout
        return self.response

`;

const pythonApiPracticeReps: LessonPracticeBlock[] = [
  {
    starterCode: fakeApiExample + `payload = [{"date": "2026-06-01", "topic": "api", "minutes": 25}]
client = FakeClient(FakeResponse(200, payload))
response = client.get("/sessions", timeout=5)
print(response.json())
print(f"timeout={client.timeout_seen}")`,
    expectedOutput: "The safe client returns the new api session and records timeout=5.",
    checkYourAnswer: "Repeat the success path with new data. The client boundary should not care whether the topic is python, api, or sql.",
    tier: "replicate"
  },
  {
    starterCode: fakeApiExample + `def checked_payload(response):
    if response.status_code != 200:
        raise ApiError("unexpected status")
    if not isinstance(response.json(), list):
        raise ApiError("expected a list")
    return response.json()

# Predict which check rejects each response.
bad_status = FakeResponse(503, {"error": "unavailable"})
bad_shape = FakeResponse(200, {"sessions": "not a list"})
for response in [bad_status, bad_shape]:
    try:
        print(checked_payload(response))
    except ApiError as error:
        print(error)`,
    expectedOutput: "Both bad status and bad shape raise ApiError instead of returning fake success.",
    checkYourAnswer: "This failure rep keeps callers honest. Returning an empty list for bad status hides the difference between no sessions and a broken API.",
    tier: "diagnose"
  },
  {
    starterCode: "config = {'base_url': 'https://example.test', 'api_key': 'secret-value'}\n# Keep secret values out of logs and portfolio evidence.\nprint(config['base_url'])",
    expectedOutput: "The client uses base_url configuration while secret values stay out of logs and evidence.",
    checkYourAnswer: "Project-shaped API work includes config and secret boundaries. A beginner client can stay offline while still learning not to log secrets.",
    tier: "synthesize"
  }
];

const pythonTypeHintPracticeReps: LessonPracticeBlock[] = [
  {
    starterCode: "from __future__ import annotations\n\ndef format_topic(topic: str) -> str:\n    return topic.capitalize()\n\ndef get_session_summary(minutes: int, notes: str | None = None) -> str:\n    if notes:\n        return f'{minutes} min ({notes})'\n    return f'{minutes} min'\n\nprint(format_topic('python'))\nprint(get_session_summary(30))\nprint(get_session_summary(45, 'deep work'))",
    expectedOutput: "Python\n30 min\n45 min (deep work)",
    checkYourAnswer: "Repeat the typed pattern with new data. The annotations declare what types enter and leave, and the runtime should respect them.",
    tier: "replicate"
  },
  {
    starterCode: "from __future__ import annotations\n\ndef get_tracker_stats(sessions: list) -> dict:\n    return {}\n\n# Pass sessions with and without extra notes field.\nsessions = [{'topic': 'python', 'minutes': 30}, {'topic': 'git', 'minutes': 15, 'notes': 'good'}]\nprint(get_tracker_stats(sessions))",
    expectedOutput: "A dict with total_minutes and session_count, ignoring the absence of optional fields.",
    checkYourAnswer: "This failure rep tests whether the function handles both present and absent optional fields. If it crashes on missing notes, the type hint is misleading.",
    tier: "diagnose"
  },
  {
    starterCode: "from __future__ import annotations\n\nclass SessionInput:\n    def __init__(self, topic: str, minutes: int, notes: str | None = None):\n        self.topic = topic\n        self.minutes = minutes\n        self.notes = notes\n\ndef validate_session(s: SessionInput) -> bool:\n    return bool(s.topic) and s.minutes > 0\n\n# Test valid and invalid session inputs.\nprint(validate_session(SessionInput('python', 30)))\nprint(validate_session(SessionInput('', 30)))",
    expectedOutput: "True for valid session, False for empty topic.",
    checkYourAnswer: "Project-shaped typing: the model declares an optional notes field, and the validator checks required fields without needing notes to be present.",
    tier: "synthesize"
  }
];

const pythonIntegrationCapstonePracticeReps: LessonPracticeBlock[] = [
  {
    starterCode: "import sqlite3\nconn = sqlite3.connect(':memory:')\ncur = conn.cursor()\ncur.execute('CREATE TABLE sessions (id INTEGER PRIMARY KEY, topic TEXT, minutes INTEGER)')\ncur.execute('INSERT INTO sessions (topic, minutes) VALUES (?, ?)', ('python', 30))\ncur.execute('INSERT INTO sessions (topic, minutes) VALUES (?, ?)', ('sql', 20))\n# TODO: Query all sessions and print them.\nprint('TODO')",
    expectedOutput: "All inserted sessions are returned by the query, including python (30 min) and sql (20 min).",
    checkYourAnswer: "Use cur.execute('SELECT * FROM sessions') followed by cur.fetchall() to retrieve rows. Confirm both inserted sessions appear.",
    tier: "replicate"
  },
  {
    starterCode: 'import sqlite3\nconn = sqlite3.connect(\':memory:\')\ncur = conn.cursor()\ncur.execute(\'CREATE TABLE sessions (id INTEGER PRIMARY KEY, topic TEXT, minutes INTEGER)\')\ncur.execute("INSERT INTO sessions (topic, minutes) VALUES (\'python\', 30)")\ncur.execute("INSERT INTO sessions (topic, minutes) VALUES (\'python\', 20)")\ncur.execute("INSERT INTO sessions (topic, minutes) VALUES (\'sql\', 15)")\n# Bug: missing GROUP BY in totals query\ncur.execute(\'SELECT topic, SUM(minutes) FROM sessions\')\nprint(cur.fetchall())',
    expectedOutput: "The query returns only one row because GROUP BY is missing. Expected per-topic totals but got a single aggregated row.",
    checkYourAnswer: "Without GROUP BY topic, SUM(minutes) combines every row into one total. Add GROUP BY topic to get per-topic sums.",
    tier: "diagnose"
  },
  {
    starterCode: "class SessionRepository:\n    def __init__(self, db_path):\n        pass\n    def create_table(self):\n        pass\n    def add_session(self, topic, minutes):\n        pass\n    def get_all(self):\n        return []\n    def totals_by_topic(self):\n        return []\n\nclass TrackerService:\n    def __init__(self, repository):\n        pass\n    def add_session(self, topic, minutes):\n        pass\n    def generate_report(self):\n        return ''\n\n# Create repo + service, add data, generate report.\nprint('TODO')",
    expectedOutput: "A report string that lists all sessions with a total at the bottom, built through repository and service layers.",
    checkYourAnswer: "The repository owns the SQL; the service owns the business logic and report formatting. Wire them together so the service calls the repository without building SQL itself.",
    tier: "synthesize"
  }
];

const pythonIntegrationReviewPracticeReps: LessonPracticeBlock[] = [
  {
    starterCode: "review = {'layers': [{'name': 'sqlite', 'evidence': 'query output', 'risk': 'transaction rollback untested'}], 'commands': [], 'improvement': ''}\n# Add missing layers, commands, and improvement.\nprint(review)",
    expectedOutput: "Review covers every layer, commands, risk, and improvement.",
    checkYourAnswer: "A final review should name risks per layer. If risk is one generic paragraph, it will not guide the next improvement.",
    tier: "replicate"
  },
  {
    starterCode: "risk = 'api timeout handling is weak'\nlayers = [{'name': 'validation'}, {'name': 'api'}, {'name': 'sqlite'}]\n# Link the risk to one known layer.\nprint(risk, layers)",
    expectedOutput: "The risk names the api layer and points to a check or improvement.",
    checkYourAnswer: "This failure-inspection rep ties uncertainty to architecture. Review risk should point at the layer where you would debug first.",
    tier: "diagnose"
  },
  {
    starterCode: "handoff = {'artifact': 'integration-review.md', 'commands': ['python -m pytest'], 'limitation': '', 'next_improvement': ''}\nprint(handoff)",
    expectedOutput: "Handoff includes artifact, commands, limitation, and next improvement.",
    checkYourAnswer: "Project-shaped review leaves a useful artifact for future tracks. The limitation is part of evidence, not an apology.",
    tier: "synthesize"
  }
];

// ---------------------------------------------------------------------------
// Lessons
// ---------------------------------------------------------------------------

const typeHintsLesson = proofLesson({
  id: "lesson-python-type-hints",
  moduleId: "module-python-dashboard",
  slug: "python-type-hints",
  title: "Add Type Hints for Safer Code",
  summary: "Declare function parameter and return types so the tracker tells you what data shape it expects.",
  bodyMarkdown: "Type hints document what a function expects as input and what it guarantees as output. Python does not enforce them at runtime, but they make the code easier to read, test, and review.",
  estimatedMinutes: 13,
  difficulty: "applied",
  skillIds: ["skill-python-professional", "skill-testing-debugging"],
  quizId: "quiz-python-type-hints",
  desktopTask: "Add type hints to study tracker functions and handle Optional fields for session notes and missing data.",
  evidencePrompt: "Record the typed function signatures, one call with a missing optional field, and the test output confirming types pass.",
  language: "Python type hints",
  tools: ["typing", "Optional", "function annotations"],
  synopsis: "You are learning how type hints make function contracts visible. A function contract is the promise about what types the caller provides and what types the function returns.",
  prerequisites: [
    "Know that functions take parameters and return values.",
    "Know that some session fields like notes may be absent."
  ],
  testingFocus: "You will test that typed functions accept correct types, reject incorrect types at the boundary, and handle Optional fields that may be None.",
  objective: "Add type hints to study tracker functions and model fields.",
  whyItMatters: "Type hints turn informal expectations into documented contracts. A reviewer, a linter, or your future self can see what a function expects without reading every line.",
  coreConcept: "A type hint is an annotation on a parameter or return value that declares the expected type. Type | None means the value may be that type or None. Python ignores hints at runtime, but tools like mypy can verify them.",
  workedExample: "def total_minutes(sessions: list[dict]) -> int: adds a contract that sessions is a list of dicts and the return is an integer.",
  guidedExercise: "Add type hints to a session formatting function and handle an optional notes field.",
  missionConnection: "This makes the integration utility easier for reviewers to understand and for tools to check automatically.",
  reflectionPrompt: "Which function in the tracker would benefit most from type hints, and which would benefit least?",
  practiceStarter: "from __future__ import annotations\n\ndef format_session(topic, minutes, notes=None):\n    if notes:\n        return f'{topic}: {minutes} min ({notes})'\n    return f'{topic}: {minutes} min'",
  practiceExpected: "python: 30 min\nsql: 20 min (practice joins)",
  practiceCheck: "If the function works with strings and integers but the annotations say str and int, the contract is honest. If notes=None crashes, the Optional handling is missing.",
  practiceReps: pythonTypeHintPracticeReps,
  miniTitle: "Annotate tracker functions with types",
  miniGoal: "Add type hints and Optional handling to session utility functions.",
  miniSteps: ["Annotate format_session parameters with str, int, str | None", "Return a formatted string with Optional notes included when present", "Test with and without notes values"],
  miniDeliverables: ["Typed function signatures", "Optional handling for notes", "Test output showing type-safe behavior"],
  verifierCommand: "python -m pytest tests/test_typing.py",
  expectedEvidence: "Passing tests proving type-annotated functions handle required and optional parameters correctly.",
  projectConnection: "This adds typed contracts to the integration utility layer.",
  requiredCodeIncludes: ["Optional", "str", "int", "format_session"],
  requiredOutputIncludes: ["typing", "hints", "optional", "passed"],
  runnerLanguage: "python",
  runnerStarterCode: "from __future__ import annotations\n\ndef format_session(topic: str, minutes: int, notes: str | None = None) -> str:\n    if not notes:  # Repair the branch so only supplied notes are displayed.\n        return f'{topic}: {minutes} min ({notes})'\n    return f'{topic}: {minutes} min'\n\nprint(format_session('python', 30))\nprint(format_session('sql', 20, 'practice joins'))",
  runnerTestCode: "assert format_session('python', 30) == 'python: 30 min'\nassert format_session('sql', 20, 'practice joins') == 'sql: 20 min (practice joins)'\nresult = format_session('test', 10)\nassert 'None' not in result\nassert isinstance(result, str)\nprint('typing hints optional passed')",
  hiddenTests: [
    {
      id: "typing-hints-handles-missing-notes",
      name: "Type hints handle missing optional notes",
      code: "assert format_session('git', 15) == 'git: 15 min'"
    },
    {
      id: "typing-hints-rejects-bad-minutes-type",
      name: "Type hints document minutes as int",
      code: "annotations = format_session.__annotations__\nassert 'minutes' in annotations\nassert annotations['minutes'] is int or str(annotations['minutes']) != 'str'"
    }
  ],
  curriculum: {
    level: 7,
    sequence: 1,
    version: "1.0.0",
    lessonKind: "run_file",
    teaches: ["py.typing.hints", "py.typing.optional"],
    requires: ["py.dataclass.model", "py.function.def", "py.return"],
    visibleCodeConcepts: ["py.typing.hints", "py.typing.optional"],
    quizConcepts: ["py.typing.hints", "py.typing.optional"],
    usesButDoesNotTeach: ["py.import"],
    proofOutputs: ["terminal_stdout"]
  }
});

typeHintsLesson.depth = {
  primaryConceptId: "py.typing.hints",
  secondaryConceptIds: ["py.typing.optional"],
  maxNewConcepts: 2,
  conceptCapsules: [
    {
      conceptId: "py.typing.hints",
      definition: "Attaching type information to function parameters and return values so that tools and readers can verify the expected data shape without running the code.",
      mentalModel: "Think of type hints as a label on a package. The label says 'this box contains eggs — fragile' and 'this box returns dishes — handle with care.' Python does not check the label, but delivery people (mypy, reviewers) use it to decide how to treat the box.",
      syntaxShape: "def function(param: type) -> return_type:",
      tinyExample: "def add(x: int, y: int) -> int:",
      commonMistake: "Adding type hints that contradict the actual code, like annotating int but returning a string, which misleads reviewers and linters.",
      repairHint: "Run mypy or a type checker on the file to detect mismatches between annotations and actual runtime values.",
      usedIn: ["learn", "practice"]
    },
    {
      conceptId: "py.typing.optional",
      definition: "Declaring that a parameter or field may hold either a specified type or None, using Type | None from the typing module.",
      mentalModel: "Think of Optional as a question mark on a form: the field may be filled in (a value) or left blank (None). Code that reads an Optional field must handle both cases.",
      syntaxShape: "param: str | None = None",
      tinyExample: "notes: str | None = None",
      commonMistake: "Accessing an Optional value without checking for None first, causing AttributeError when the value is absent.",
      repairHint: "Before using an Optional value, check if it is None: if notes: use notes else: skip or use a default.",
      usedIn: ["learn", "practice"]
    }
  ],
  codeWalkthrough: [
    {
      id: "w-th-1",
      label: "Type annotation on parameters",
      codeFragment: "def format_session(topic: str, minutes: int, notes: str | None = None) -> str:",
      conceptIds: ["py.typing.hints", "py.typing.optional"],
      explanation: "Declares that topic must be a string, minutes an integer, notes an optional string defaulting to None, and the return value is always a string.",
      learnerShouldBeAbleToSay: "I annotate both the parameters and the return type so the contract is fully visible at the function signature."
    },
    {
      id: "w-th-2",
      label: "Handle Optional safely",
      codeFragment: "if notes:\n        return f'{topic}: {minutes} min ({notes})'\n    return f'{topic}: {minutes} min'",
      conceptIds: ["py.typing.optional"],
      explanation: "Checks if notes has a value before including it in the output string, avoiding None appearing in formatted output.",
      learnerShouldBeAbleToSay: "I check whether an Optional value is present before using it, so None never leaks into string output."
    }
  ],
  guidedEdits: [
    {
      id: "g-th-1",
      instruction: "Add type hints to the function parameters: topic should be str, minutes should be int, notes should be str | None with a default of None.",
      conceptIds: ["py.typing.hints"],
      targetCodeFragment: "def format_session(topic, minutes, notes=None):",
      expectedObservation: "The function signature now shows str, int, and str | None annotations.",
      wrongTurnHint: "Add : str after topic, : int after minutes, and : str | None = None after notes. Import Optional from typing."
    },
    {
      id: "g-th-2",
      instruction: "Add a return type annotation -> str to format_session.",
      conceptIds: ["py.typing.hints"],
      targetCodeFragment: "def format_session(topic: str, minutes: int, notes: str | None = None):",
      expectedObservation: "The function signature now explicitly declares it returns a string.",
      wrongTurnHint: "Add -> str between the closing parenthesis and the colon."
    }
  ],
  errorClinic: [
    {
      id: "e-th-1",
      conceptIds: ["py.typing.hints"],
      brokenExample: "def format_session(topic, minutes, notes):\n    return f'{topic}: {minutes} min ({notes})'",
      symptom: "A reviewer cannot tell what types are expected without reading the function body. The function crashes if notes is None.",
      likelyCause: "Missing type annotations and no Optional handling for the notes parameter.",
      fixStrategy: "Add type hints: topic: str, minutes: int, notes: str | None = None, and handle None before formatting."
    },
    {
      id: "e-th-2",
      conceptIds: ["py.typing.optional"],
      brokenExample: "def print_notes(notes: str | None) -> None:\n    print(notes.upper())",
      symptom: "AttributeError: 'NoneType' object has no attribute 'upper' when notes is None.",
      likelyCause: "Calling a string method on an Optional value without checking if it is None first.",
      fixStrategy: "Check if notes is not None before calling .upper(): if notes: print(notes.upper())"
    }
  ],
  codeLabBridge: {
    story: "Before the service layer processes raw session data, type hints help us document what fields the formatting functions expect and what they return.",
    usesConcepts: ["py.typing.hints", "py.typing.optional"],
    learnerOwns: ["format_session"],
    checkerOwns: ["typing-hints-handles-missing-notes", "typing-hints-rejects-bad-minutes-type"],
    runExpectation: "prints typing hints optional passed"
  },
  understandingProofPrompt: "Why do Python type hints not raise errors when the wrong type is passed at runtime? What tool would catch that mismatch instead?",
  exitTicket: [
    "I can add parameter and return type annotations to Python functions.",
    "I understand how to use str | None to handle values that may be None."
  ]
};

const regexValidationLesson = proofLesson({
  id: "lesson-python-regex-validation",
  moduleId: "module-python-dashboard",
  slug: "python-regex-validation",
  title: "Validate Text With Regex Carefully",
  summary: "Use regular expressions for narrow input checks without turning parsing into a mystery.",
  bodyMarkdown: "Regex is powerful when it answers a narrow question. Professional Python uses it for focused validation, then keeps the rest of the parsing readable.",
  estimatedMinutes: 13,
  difficulty: "applied",
  skillIds: ["skill-python-integration", "skill-testing-debugging"],
  quizId: "quiz-python-regex-validation",
  desktopTask: "Add regex validation for YYYY-MM-DD dates and topic slugs in the study tracker parser.",
  evidencePrompt: "Record valid and invalid examples, the regex patterns, and the tests that prove each boundary.",
  language: "Python regex",
  tools: ["re", "parser tests", "input validation"],
  synopsis: "You are learning how to use regular expressions as focused validation tools while keeping parser behavior understandable. Use regex for shape checks, not for every business rule.",
  prerequisites: [
    "Know that raw rows are strings.",
    "Know why bad dates or topic slugs should be rejected clearly."
  ],
  testingFocus: "You will test valid and invalid date and slug examples with direct assertions, including examples that should fail.",
  objective: "Validate dates and slugs with small regular expressions.",
  whyItMatters: "Real input often needs format checks before deeper parsing. Regex should catch obvious shape problems without hiding business rules.",
  coreConcept: "A regular expression, or regex, is a compact pattern for checking text shape. A regex should be specific enough to reject bad shapes and simple enough for a teammate to review.",
  workedExample: "A YYYY-MM-DD shape check can use ^\\d{4}-\\d{2}-\\d{2}$ before later date parsing validates calendar correctness.",
  guidedExercise: "Write validators for date strings and topic slugs, then test valid and invalid examples.",
  missionConnection: "This closes the regex gap and strengthens parser boundaries for the Study Data Cleaner mission.",
  reflectionPrompt: "Which validation belongs in regex, and which validation should be handled by date or business logic later?",
  practiceStarter: "import re\n\nDATE_PATTERN = r\"\"\nSLUG_PATTERN = r\"\"\n\ndef is_valid_date(value):\n    return False\n\ndef is_valid_slug(value):\n    return False\n\nprint(is_valid_date(\"2026-05-08\"))\nprint(is_valid_slug(\"python-basics\"))",
  practiceExpected: "True\nTrue\nFalse for malformed examples",
  practiceCheck: "If bad-2026 passes, your date regex is matching only part of the text. Use anchors or fullmatch so the whole value must match.",
  practiceReps: pythonRegexPracticeReps,
  miniTitle: "Add focused regex validators",
  miniGoal: "Create date and slug validators that reject malformed text before parser conversion.",
  miniSteps: ["Define a date shape regex", "Define a topic slug regex", "Test valid and invalid examples"],
  miniDeliverables: ["DATE_PATTERN", "SLUG_PATTERN", "Validator functions"],
  verifierCommand: "python -m pytest tests/test_validation.py",
  expectedEvidence: "Passing tests showing valid date/slug examples pass and malformed examples fail.",
  projectConnection: "This adds a professional validation boundary to the parser.",
  requiredCodeIncludes: ["re", "DATE_PATTERN", "SLUG_PATTERN", "fullmatch"],
  requiredOutputIncludes: ["date", "slug", "passed"],
  runnerLanguage: "python",
  runnerStarterCode: "import re\n\nDATE_PATTERN = r\"\"\nSLUG_PATTERN = r\"\"\n\ndef is_valid_date(value):\n    return False\n\ndef is_valid_slug(value):\n    return False\n\nprint(is_valid_date(\"2026-05-08\"))\nprint(is_valid_slug(\"python-basics\"))",
  runnerTestCode: "assert is_valid_date('2026-05-08') is True\nassert is_valid_date('bad-2026-05-08') is False\nassert is_valid_date('2026-5-8') is False\nassert is_valid_slug('python-basics') is True\nassert is_valid_slug('Python Basics') is False\nprint('date slug passed')",
  hiddenTests: [
    {
      id: "regex-validation-rejects-partials",
      name: "Regex validators reject partial matches",
      code: "assert is_valid_date('2026-05-08-extra') is False\nassert is_valid_slug('python_basics') is False"
    }
  ],
  curriculum: {
    level: 7,
    sequence: 2,
    version: "1.0.0",
    lessonKind: "run_file",
    teaches: ["py.validation.schema"],
    requires: [],
    visibleCodeConcepts: ["py.validation.schema"],
    quizConcepts: ["py.validation.schema"],
    usesButDoesNotTeach: ["py.import"],
    proofOutputs: ["terminal_stdout"]
  }
});

regexValidationLesson.depth = {
  primaryConceptId: "py.validation.schema",
  secondaryConceptIds: [],
  maxNewConcepts: 1,
  conceptCapsules: [
    {
      conceptId: "py.validation.schema",
      definition: "Checking text shape at the boundary using clean patterns to prevent invalid data from leaking into the core application logic.",
      mentalModel: "Think of shape validation as a security gate: it checks if your passport matches the required format before you are allowed to enter the country. It doesn't check if you are a nice person; it just checks the layout of your document.",
      syntaxShape: "re.fullmatch(pattern, text) or re.match(pattern, text)",
      tinyExample: "re.fullmatch(r'\\d{4}', '2026')",
      commonMistake: "Forgetting anchors or using partial match functions, allowing values with valid prefixes but invalid suffixes to slip through.",
      repairHint: "Use fullmatch() instead of match() or search(), or explicitly anchor patterns with ^ at the start and $ at the end.",
      usedIn: ["learn", "practice"]
    }
  ],
  codeWalkthrough: [
    {
      id: "w-reg-1",
      label: "Full match check",
      codeFragment: "re.fullmatch(DATE_PATTERN, value)",
      conceptIds: ["py.validation.schema"],
      explanation: "Ensures the pattern matches from the first character to the last character without leaving trailing characters unchecked.",
      learnerShouldBeAbleToSay: "I use fullmatch to ensure the entire string conforms to the pattern, rejecting partial matches."
    }
  ],
  guidedEdits: [
    {
      id: "g-reg-1",
      instruction: "Modify the date pattern to allow optional hyphens, then confirm it passes.",
      conceptIds: ["py.validation.schema"],
      targetCodeFragment: "DATE_PATTERN = r\"\"",
      expectedObservation: "The validation handles both hyphenated and compact date strings.",
      wrongTurnHint: "Be sure to keep the digit counts exact when relaxing formatting requirements."
    }
  ],
  errorClinic: [
    {
      id: "e-reg-1",
      conceptIds: ["py.validation.schema"],
      brokenExample: "re.match(r'\\d{4}-\\d{2}-\\d{2}', '2026-05-08-garbage')",
      symptom: "A dirty string with extra trailing characters is accepted as a valid date.",
      likelyCause: "re.match does not check if the entire string matches; it stops as soon as it finds a valid prefix.",
      fixStrategy: "Use re.fullmatch instead of re.match, or add a trailing anchor $."
    }
  ],
  codeLabBridge: {
    story: "Before we parse sessions from CSV files, we need focused validation helpers to verify that data shapes are clean.",
    usesConcepts: ["py.validation.schema"],
    learnerOwns: ["is_valid_date", "is_valid_slug"],
    checkerOwns: ["regex-validation-rejects-partials"],
    runExpectation: "prints date slug passed"
  },
  understandingProofPrompt: "Why is shape validation at the network or file boundary better than catching ValueError deep in the database layer?",
  exitTicket: [
    "I can write anchored regex patterns for dates and topic slugs.",
    "I understand why fullmatch is safer than partial match searches."
  ]
};

const oopServiceLesson = proofLesson({
  id: "lesson-python-oop-service",
  moduleId: "module-python-dashboard",
  slug: "python-oop-service",
  title: "Use Classes for Stateful Services",
  summary: "Create a small service class when behavior and state belong together.",
  bodyMarkdown: "Object-oriented Python is useful when an object owns state and behavior together. A tracker service can own sessions and expose methods that add, total, and summarize them.",
  estimatedMinutes: 14,
  difficulty: "applied",
  skillIds: ["skill-python-integration", "skill-python-professional", "skill-testing-debugging"],
  quizId: "quiz-python-oop-service",
  desktopTask: "Create a StudyTrackerService class with add_session, total_minutes, and topic_minutes methods.",
  evidencePrompt: "Record two independent service instances and the tests proving they do not share state.",
  language: "Python classes",
  tools: ["classes", "methods", "state tests"],
  synopsis: "You are learning when object-oriented Python helps: when one object should own state and expose clear behavior. State means data that the object remembers between method calls.",
  prerequisites: [
    "Know how functions receive inputs and return values.",
    "Know what session data the tracker stores."
  ],
  testingFocus: "You will test totals and prove two service instances do not accidentally share state.",
  objective: "Use a class when tracker state and behavior belong together.",
  whyItMatters: "Classes are not required for every problem. They become useful when a project needs a clear object that owns state and methods.",
  coreConcept: "A class is a blueprint for creating objects. A service class is an object that owns useful app behavior. It can keep session storage private and expose methods for operations the rest of the app needs.",
  workedExample: "StudyTrackerService().add_session('python', 30) followed by total_minutes() should return 30.",
  guidedExercise: "Implement a service class and prove separate instances keep separate session lists.",
  missionConnection: "This closes the OOP gap and prepares larger Python app workflows.",
  reflectionPrompt: "Which data should the service own, and which data should still be passed into methods explicitly?",
  practiceStarter: "class StudyTrackerService:\n    def __init__(self):\n        pass\n\n    def add_session(self, topic, minutes):\n        pass\n\n    def total_minutes(self):\n        return 0\n\ntracker = StudyTrackerService()\ntracker.add_session('python', 30)\nprint(tracker.total_minutes())",
  practiceExpected: "30\nindependent instances do not share sessions",
  practiceCheck: "If a second tracker starts with the first tracker's sessions, you probably used class-level mutable state. Store sessions on self inside __init__ instead.",
  practiceReps: pythonServicePracticeReps,
  miniTitle: "Build a tracker service class",
  miniGoal: "Create a StudyTrackerService class with isolated state and useful methods.",
  miniSteps: ["Initialize instance session storage", "Add sessions through a method", "Calculate totals through a method"],
  miniDeliverables: ["StudyTrackerService class", "Two method tests", "Independent instance proof"],
  verifierCommand: "python -m pytest tests/test_service.py",
  expectedEvidence: "Passing tests for adding sessions, totals, and independent instances.",
  projectConnection: "This gives the integration mission a professional service layer.",
  requiredCodeIncludes: ["class StudyTrackerService", "__init__", "add_session", "total_minutes"],
  requiredOutputIncludes: ["service", "30", "passed"],
  runnerLanguage: "python",
  runnerStarterCode: "class StudyTrackerService:\n    def __init__(self):\n        self.sessions = []\n\n    def add_session(self, topic, minutes):\n        # TODO: store the session on self so each instance keeps its own list.\n        pass\n\n    def total_minutes(self):\n        # TODO: return the sum of all stored session minutes.\n        return 0\n\n    def topic_minutes(self, topic):\n        # TODO: return the sum of minutes for sessions matching topic only.\n        return 0\n\ntracker = StudyTrackerService()\ntracker.add_session('python', 30)\nprint(tracker.total_minutes())",
  runnerTestCode: "tracker.add_session('git', 15)\nassert tracker.total_minutes() == 45\nother = StudyTrackerService()\nassert other.total_minutes() == 0\nother.add_session('sql', 20)\nassert other.total_minutes() == 20\nassert tracker.total_minutes() == 45\nprint('service 30 passed')",
  hiddenTests: [
    {
      id: "oop-service-topic-minutes",
      name: "Service supports topic totals",
      code: "assert hasattr(tracker, 'topic_minutes'), 'topic_minutes method is missing'\nassert tracker.topic_minutes('python') == 30, f\"expected 30, got {tracker.topic_minutes('python')}\""
    }
  ],
  curriculum: {
    level: 7,
    sequence: 3,
    version: "1.0.0",
    lessonKind: "run_file",
    teaches: ["py.dataclass"],
    requires: ["py.validation.schema"],
    visibleCodeConcepts: ["py.dataclass"],
    quizConcepts: ["py.dataclass"],
    usesButDoesNotTeach: [],
    proofOutputs: ["terminal_stdout"]
  }
});

oopServiceLesson.depth = {
  primaryConceptId: "py.dataclass",
  secondaryConceptIds: [],
  maxNewConcepts: 1,
  conceptCapsules: [
    {
      conceptId: "py.dataclass",
      definition: "Using structured class representations to group related data attributes and behaviors into a cohesive type.",
      mentalModel: "Think of a class instance as a folder in a cabinet. Each folder holds its own unique sheets of data (instance variables). You can put things in it or take things out without affecting any other folder in the cabinet.",
      syntaxShape: "class ClassName:\n    def __init__(self):\n        self.attribute = value",
      tinyExample: "class Session:\n    def __init__(self, topic):\n        self.topic = topic",
      commonMistake: "Defining a mutable list at the class level instead of inside the __init__ constructor, causing all instances to share the same list.",
      repairHint: "Define instance lists inside __init__ with self.sessions = [] so each object gets its own separate list.",
      usedIn: ["learn", "practice"]
    }
  ],
  codeWalkthrough: [
    {
      id: "w-oop-1",
      label: "Instance initialization",
      codeFragment: "def __init__(self):\n        self.sessions = []",
      conceptIds: ["py.dataclass"],
      explanation: "Prepares a fresh, empty sessions list for each individual tracker instance.",
      learnerShouldBeAbleToSay: "I initialize instance data on self so that different trackers do not leak session data to each other."
    }
  ],
  guidedEdits: [
    {
      id: "g-oop-1",
      instruction: "Add a method topic_minutes(topic) to total only minutes matching the specified topic.",
      conceptIds: ["py.dataclass"],
      targetCodeFragment: "def total_minutes(self):\n        return 0",
      expectedObservation: "You can query topic-specific minutes apart from the grand total.",
      wrongTurnHint: "Iterate over self.sessions and compare each session's topic attribute before adding to a running sum."
    }
  ],
  errorClinic: [
    {
      id: "e-oop-1",
      conceptIds: ["py.dataclass"],
      brokenExample: "class StudyTrackerService:\n    sessions = []\n    def add_session(self, topic, minutes):\n        self.sessions.append((topic, minutes))",
      symptom: "Creating a new tracker instance still shows previous instances' session data.",
      likelyCause: "Declaring sessions directly inside the class block makes it a class-level variable, shared among all instances.",
      fixStrategy: "Move sessions = [] inside def __init__(self): and attach it to self."
    }
  ],
  codeLabBridge: {
    story: "Now that validation is complete, we need an application service layer to manage the state of parsed sessions in memory.",
    usesConcepts: ["py.dataclass"],
    learnerOwns: ["StudyTrackerService"],
    checkerOwns: ["oop-service-topic-minutes"],
    runExpectation: "prints service 30 passed"
  },
  understandingProofPrompt: "Explain what self represents in Python methods. Why does passing self allow separate objects to maintain separate data?",
  exitTicket: [
    "I know how to define a service class with methods that manage isolated instance state.",
    "I understand the difference between instance-level attributes and class-level attributes."
  ]
};

const sqlitePersistenceLesson = proofLesson({
  id: "lesson-python-sqlite-persistence",
  moduleId: "module-python-dashboard",
  slug: "python-sqlite-persistence",
  title: "Persist Sessions With SQLite",
  summary: "Query a pre-seeded SQLite sessions table to report total study minutes per topic.",
  bodyMarkdown: "Persistence changes a script into an app-like tool. SQLite is a practical local database for small utilities because it stores structured data without a server.",
  estimatedMinutes: 14,
  difficulty: "applied",
  skillIds: ["skill-python-integration", "skill-sql-joins", "skill-testing-debugging"],
  quizId: "quiz-python-sqlite-persistence",
  desktopTask: "Write a read-only SQL aggregate query over a pre-seeded sessions table that totals study minutes per topic.",
  evidencePrompt: "Record the aggregate SELECT, the computed per-topic totals from the seeded sessions table, and a note explaining why GROUP BY is required and why hardcoded rows would not survive the hidden re-check.",
  language: "SQLite for Python utilities",
  tools: ["SQLite", "schema", "aggregate query"],
  synopsis: "You are learning how a Python utility can persist session data with SQLite. Persist means save data so it is still available after the program exits.",
  prerequisites: [
    "Know the session fields date, topic, and minutes.",
    "Know that SQL tables store rows and queries calculate answers."
  ],
  testingFocus: "You will test that the read-only aggregate query computes one total row per topic from the sessions table instead of one row per session, and that it still works when a hidden check seeds an extra topic.",
  objective: "Aggregate study sessions from a SQLite table to report total minutes per topic.",
  whyItMatters: "A professional local utility should not lose data every time it exits. SQLite gives the tracker durable structured storage.",
  coreConcept: "A schema is the shape of a database table. A good first schema stores date, topic, and minutes with types and a simple primary key. A repository function can hide SQL details from service code while queries answer real product questions.",
  workedExample: "SELECT topic, SUM(minutes) FROM sessions GROUP BY topic returns totals that the report layer can use.",
  guidedExercise: "Write one read-only SELECT that totals minutes per topic from the pre-seeded sessions table using SUM and GROUP BY, then order the rows by topic.",
  missionConnection: "This connects the Python path to the SQL path by aggregating the seeded session rows.",
  reflectionPrompt: "Which fields belong in the database, and which calculated values can be derived by query?",
  practiceStarter: "-- The sessions table is already seeded for you: python 30 + python 20, and git 15.\n-- TODO: swap SELECT 1 for one SELECT that reports total minutes per topic\n-- using SUM and GROUP BY, ordered by topic.\nSELECT 1;",
  practiceExpected: "git | 15\npython | 50",
  practiceCheck: "The seeded table has python 30 + python 20 and git 15, so the target output is python | 50 and git | 15. GROUP BY topic is required: without it, SUM(minutes) would collapse every session into a single total instead of one total per topic.",
  practiceReps: pythonSqlitePracticeReps,
  miniTitle: "Aggregate study minutes per topic",
  miniGoal: "Return exactly two columns, topic and total minutes, sorted by topic from A to Z. Use one read-only query on sessions.",
  miniSteps: ["Inspect the pre-seeded rows: python 30, python 20, and git 15", "Write one SELECT with SUM(minutes) and GROUP BY topic", "Add ORDER BY topic and confirm the totals are git 15 and python 50"],
  miniDeliverables: ["The read-only SELECT statement", "Query output showing python | 50 and git | 15", "A one-line note explaining why GROUP BY is required"],
  verifierCommand: "Code Lab check: SELECT topic, SUM(minutes) FROM sessions GROUP BY topic ORDER BY topic;",
  expectedEvidence: "Query output showing the per-topic totals python | 50 and git | 15 from the seeded sessions table, plus a note that GROUP BY is required to aggregate one row per topic and that the totals must be computed from the table rather than hardcoded.",
  projectConnection: "This turns the tracker into a local persistent utility.",
  requiredCodeIncludes: ["SELECT", "sessions", "SUM", "GROUP BY"],
  requiredOutputIncludes: ["python", "50", "git", "15"],
  runnerLanguage: "sql",
  runnerStarterCode: "-- The sessions table already exists and is seeded for you by the lesson\n-- setup (python 30 + python 20, git 15).\n-- TODO: swap the placeholder query for one SELECT that reports total\n-- minutes per topic using SUM and GROUP BY.\nSELECT 1;",
  runnerExpectedExact: "git | 15\npython | 50",
  runnerTestCode: "-- The SQL runner builds a freshly seeded database for each check, runs this\n-- check's trusted harness SQL (none for the visible check), then re-runs the\n-- learner query and checks its output.",
  hiddenTests: [
    {
      id: "sqlite-session-totals-recheck",
      name: "SQLite depth re-checks totals for a newly seeded topic",
      code: "-- Trusted harness SQL: add a topic the learner has not seen so a hardcoded\n-- UNION cannot pass. The learner query must compute totals from the table.\nINSERT INTO sessions (date, topic, minutes) VALUES ('2026-06-04', 'sql', 45);",
      expectedOutputExact: "git | 15\npython | 50\nsql | 45"
    },
    {
      id: "sqlite-updated-total",
      name: "An existing topic receives another session",
      code: "INSERT INTO sessions (date, topic, minutes) VALUES ('2026-06-05', 'git', 8);",
      expectedOutputExact: "git | 23\npython | 50"
    }
  ],
  curriculum: {
    level: 7,
    sequence: 4,
    version: "1.0.0",
    lessonKind: "run_file",
    teaches: ["py.sqlite", "py.sqlite.query"],
    requires: ["py.dataclass"],
    visibleCodeConcepts: ["py.sqlite", "py.sqlite.query"],
    quizConcepts: ["py.sqlite", "py.sqlite.query"],
    usesButDoesNotTeach: [],
    proofOutputs: ["terminal_stdout"]
  }
});

// The SQL runner (src/sandbox/runner.ts runSql) builds a freshly seeded database
// for every check: it creates a new SQL.Database, runs setupCode to seed it, runs
// the check's trusted harness SQL when present, then re-runs the learner query.
// The sandbox policy blocks mutation statements in learner submissions
// (src/sandbox/policy.ts), so setupCode holds the schema and seed rows, hidden
// checks may seed extra rows, and the learner writes only the read-only
// aggregation query. A hardcoded UNION cannot know the hidden extra topic.
//
// setupCode and hidden-check harness SQL are privileged/trusted content executed
// once per check WITHOUT the sandbox policy checks that gate learner
// submissions. Keep them limited to the lesson database schema plus seed
// statements, and never put learner-facing or dangerous SQL in them.
sqlitePersistenceLesson.workshop.miniProject.runnerSpec.setupCode = "CREATE TABLE sessions (\n  id INTEGER PRIMARY KEY,\n  date TEXT NOT NULL,\n  topic TEXT NOT NULL,\n  minutes INTEGER NOT NULL CHECK (minutes > 0)\n);\nINSERT INTO sessions (date, topic, minutes) VALUES ('2026-06-01', 'python', 30);\nINSERT INTO sessions (date, topic, minutes) VALUES ('2026-06-02', 'python', 20);\nINSERT INTO sessions (date, topic, minutes) VALUES ('2026-06-03', 'git', 15);";

sqlitePersistenceLesson.depth = {
  primaryConceptId: "py.sqlite",
  secondaryConceptIds: ["py.sqlite.query"],
  maxNewConcepts: 2,
  conceptCapsules: [
    {
      conceptId: "py.sqlite",
      definition: "An embedded SQL database engine that stores structured application records in a single local file without requiring a running server.",
      mentalModel: "Think of SQLite as a structured spreadsheet file. Your program writes rows to it and reads rows back, but instead of using Excel, you write SQL commands. The spreadsheet file is permanent, so it stays on disk even when your program isn't running.",
      syntaxShape: "import sqlite3\nconn = sqlite3.connect('tracker.db')",
      tinyExample: "import sqlite3",
      commonMistake: "Forgetting to close the connection or database cursors, which can result in database file locks and write errors.",
      repairHint: "Use context managers (with sqlite3.connect(...) as conn:) to ensure resources are cleaned up automatically.",
      usedIn: ["learn", "practice"]
    },
    {
      conceptId: "py.sqlite.query",
      definition: "Executing structured language queries (SQL) using parameterized inputs to fetch, aggregate, or modify records safely.",
      mentalModel: "Think of SQL queries as requests to a highly efficient filing clerk. Parameterized inputs are safety guards that make sure user inputs are treated as raw text, never as commands that could break the database structure.",
      syntaxShape: "cursor.execute('SELECT * FROM sessions WHERE topic = ?', (topic,))",
      tinyExample: "cursor.execute('SELECT * FROM sessions')",
      commonMistake: "Using string interpolation (f'SELECT ... {topic}') instead of query parameters, which leaves the database vulnerable to SQL injection.",
      repairHint: "Always use placeholders (?) and pass values as a tuple in the execute method's second parameter.",
      usedIn: ["learn", "practice"]
    }
  ],
  codeWalkthrough: [
    {
      id: "w-sql-1",
      label: "Group and aggregate rows",
      codeFragment: "SELECT topic, SUM(minutes) FROM sessions GROUP BY topic",
      conceptIds: ["py.sqlite.query"],
      explanation: "Aggregates minutes per topic, condensing multiple individual sessions into a single total row per topic.",
      learnerShouldBeAbleToSay: "I use GROUP BY topic and SUM(minutes) to calculate topic-specific totals in SQL."
    }
  ],
  guidedEdits: [
    {
      id: "g-sql-1",
      instruction: "Add ORDER BY topic so the grouped totals come back in a deterministic order.",
      conceptIds: ["py.sqlite"],
      targetCodeFragment: "SELECT topic, SUM(minutes) FROM sessions GROUP BY topic",
      expectedObservation: "With ORDER BY topic the query returns git | 15 first and python | 50 second, every time.",
      wrongTurnHint: "Place ORDER BY topic after GROUP BY topic, at the end of the SELECT statement."
    }
  ],
  errorClinic: [
    {
      id: "e-sql-1",
      conceptIds: ["py.sqlite.query"],
      brokenExample: "SELECT topic, minutes FROM sessions GROUP BY topic",
      symptom: "The totals are wrong: the query shows one raw minutes value per topic instead of the summed total.",
      likelyCause: "Selecting minutes without SUM(minutes) returns one arbitrary row per group instead of aggregating the column.",
      fixStrategy: "Select SUM(minutes) with GROUP BY topic and add ORDER BY topic for a stable result: SELECT topic, SUM(minutes) FROM sessions GROUP BY topic ORDER BY topic."
    }
  ],
  codeLabBridge: {
    story: "Now that parsed sessions live in a sessions table, we aggregate them with SQL to report total minutes per topic.",
    usesConcepts: ["py.sqlite", "py.sqlite.query"],
    learnerOwns: ["totals_by_topic"],
    checkerOwns: ["sqlite-session-totals-recheck"],
    runExpectation: "prints git | 15 and python | 50 rows"
  },
  understandingProofPrompt: "Why does database persistence require a defined schema, whereas saving raw CSV rows does not?",
  exitTicket: [
    "I can design a SQLite table schema with primary keys and constraints.",
    "I know how to aggregate columns using SUM and GROUP BY in a SQL query."
  ]
};

const apiClientLesson = proofLesson({
  id: "lesson-python-api-client",
  moduleId: "module-python-dashboard",
  slug: "python-api-client",
  title: "Call APIs Through a Safe Client",
  summary: "Build an API boundary with timeout, status checks, and response validation.",
  bodyMarkdown: "Network code should live at the edge of a project. A safe API client handles timeouts, status codes, and response shapes before the rest of the app trusts the data.",
  estimatedMinutes: 15,
  difficulty: "applied",
  skillIds: ["skill-python-integration", "skill-api-contracts", "skill-testing-debugging"],
  quizId: "quiz-python-api-client",
  desktopTask: "Create a fetch_sessions client function that validates status code and response shape before returning session records.",
  evidencePrompt: "Record one successful fake response, one bad-status response, one bad-shape response, and the tests proving each path.",
  language: "Python API client",
  tools: ["HTTP client boundary", "fake responses", "validation tests", "config safety"],
  synopsis: "You are learning how to design API code as a safe boundary. Network data is untrusted input until your code checks the status code and response shape.",
  prerequisites: [
    "Know the StudySession fields.",
    "Know that network responses are untrusted input."
  ],
  testingFocus: "You will test success, non-200 status, invalid JSON shape, timeout usage, and safe config boundaries without using real network access.",
  objective: "Build a safe API client boundary without trusting the network blindly.",
  whyItMatters: "Professional Python apps often read from APIs. The rest of your program should not trust raw network responses until status and shape are checked.",
  coreConcept: "An API client is the code that talks to another service over the network. A client function should use config for the base URL, set a timeout, check HTTP status, parse JSON, validate fields, and keep secrets out of logs.",
  workedExample: "client.get(url, timeout=5) returning status 200 and a list of sessions can become trusted records after validation.",
  guidedExercise: "Use a fake client to test success, bad status, bad shape, and safe config handling without making real network calls.",
  missionConnection: "This closes the API/networking gap while keeping the mobile sandbox safe and offline.",
  reflectionPrompt: "Which failures belong at the API boundary before data reaches the service layer?",
  practiceStarter: fakeApiExample + `def fetch_sessions(client, url):
    # Call get with a timeout. Validate status and data before returning.
    return []

payload = [{"date": "2026-05-08", "topic": "python", "minutes": 30}]
client = FakeClient(FakeResponse(200, payload))
print(fetch_sessions(client, "/sessions"))
print(f"timeout={client.timeout_seen}")`,
  practiceExpected: "[{'date': '2026-05-08', 'topic': 'python', 'minutes': 30}]\ntimeout=5",
  practiceCheck: "If bad status or bad shape returns an empty list, the caller cannot tell success from failure. Raise a project-specific API error so failure stays visible.",
  practiceReps: pythonApiPracticeReps,
  miniTitle: "Create a safe API client",
  miniGoal: "Build an API client boundary that checks timeout, status, and response shape.",
  miniSteps: ["Call the client with timeout=5", "Raise ApiError for non-200 status", "Validate response records before returning them", "Keep base URL config separate from secret values"],
  miniDeliverables: ["fetch_sessions function", "Fake client tests", "ApiError failure cases", "Config/secret boundary note"],
  verifierCommand: "python -m pytest tests/test_api_client.py",
  expectedEvidence: "Passing tests for success, bad status, bad shape, timeout behavior, and a note that secret values are not logged or pasted into evidence.",
  projectConnection: "This prepares Python integration work without requiring live network access in beginner lessons.",
  requiredCodeIncludes: ["ApiError", "fetch_sessions", "timeout=5", "status_code", "json"],
  requiredOutputIncludes: ["api", "timeout", "passed"],
  runnerLanguage: "python",
  runnerStarterCode: "class ApiError(Exception):\n    pass\n\nclass FakeResponse:\n    def __init__(self, status_code, payload):\n        self.status_code = status_code\n        self._payload = payload\n    def json(self):\n        return self._payload\n\nclass FakeClient:\n    def __init__(self, response):\n        self.response = response\n        self.timeout_seen = None\n    def get(self, url, timeout):\n        self.timeout_seen = timeout\n        return self.response\n\ndef fetch_sessions(client, url):\n    return []",
  runnerTestCode: "payload = [{'date': '2026-05-08', 'topic': 'python', 'minutes': 30}]\nclient = FakeClient(FakeResponse(200, payload))\nassert fetch_sessions(client, 'https://example.test/sessions') == payload\nassert client.timeout_seen == 5\ntry:\n    fetch_sessions(FakeClient(FakeResponse(500, {'error': 'down'})), 'https://example.test/sessions')\nexcept ApiError:\n    pass\nelse:\n    raise AssertionError('bad status should raise ApiError')\nprint('api timeout passed')",
  hiddenTests: [
    {
      id: "api-client-rejects-bad-shape",
      name: "API client rejects bad response shape",
      code: "try:\n    fetch_sessions(FakeClient(FakeResponse(200, {'date': 'not a list'})), 'https://example.test/sessions')\nexcept ApiError:\n    pass\nelse:\n    raise AssertionError('bad shape should raise ApiError')"
    }
  ],
  curriculum: {
    level: 7,
    sequence: 5,
    version: "1.0.0",
    lessonKind: "run_file",
    teaches: ["py.api.client", "py.http.status"],
    requires: ["py.sqlite.query"],
    visibleCodeConcepts: ["py.api.client", "py.http.status"],
    quizConcepts: ["py.api.client", "py.http.status"],
    usesButDoesNotTeach: ["py.json"],
    proofOutputs: ["terminal_stdout"]
  }
});

apiClientLesson.depth = {
  primaryConceptId: "py.api.client",
  secondaryConceptIds: ["py.http.status"],
  maxNewConcepts: 2,
  conceptCapsules: [
    {
      conceptId: "py.api.client",
      definition: "An isolated boundary module that handles network HTTP requests, response mapping, and network failure modes cleanly.",
      mentalModel: "Think of an API client as a translator at a border post: it receives foreign requests, verifies their credentials, translates them into the local language, and raises an alarm if the package is broken.",
      syntaxShape: "def fetch_data(client, url):\n    # implementation",
      tinyExample: "def fetch(client):\n    return client.get(url)",
      commonMistake: "Failing to set a request timeout, which can cause the client to hang forever on a slow network.",
      repairHint: "Always pass a timeout=N parameter to your HTTP requests to avoid silent thread blocking.",
      usedIn: ["learn", "practice"]
    },
    {
      conceptId: "py.http.status",
      definition: "Standardized numerical response status codes returned by web servers to indicate request outcomes.",
      mentalModel: "Think of status codes as a quick thumb sign from a helper: a thumbs-up (200 OK) means everything is good. A question mark (404 Not Found) means it's missing. A warning sign (500 Server Error) means they broke down.",
      syntaxShape: "response.status_code == 200",
      tinyExample: "if resp.status_code != 200:\n    raise Error()",
      commonMistake: "Assuming status code is 200 without checking, leading to parsing errors when servers return HTML error pages.",
      repairHint: "Explicitly check response.status_code or use response.raise_for_status() before attempting to decode JSON payloads.",
      usedIn: ["learn", "practice"]
    }
  ],
  codeWalkthrough: [
    {
      id: "w-api-1",
      label: "HTTP status verification",
      codeFragment: "if response.status_code != 200:\n        raise ApiError(f'HTTP {response.status_code}')",
      conceptIds: ["py.http.status"],
      explanation: "Rejects non-200 responses immediately, raising a clear custom exception before doing any parsing.",
      learnerShouldBeAbleToSay: "I raise ApiError immediately on bad status codes to keep network errors distinct from local code bugs."
    }
  ],
  guidedEdits: [
    {
      id: "g-api-1",
      instruction: "Add validation that the JSON payload is a list before processing items.",
      conceptIds: ["py.api.client"],
      targetCodeFragment: "return []",
      expectedObservation: "The client throws ApiError when receiving a dictionary instead of a list.",
      wrongTurnHint: "Use isinstance(payload, list) to check shape correctness before returning."
    }
  ],
  errorClinic: [
    {
      id: "e-api-1",
      conceptIds: ["py.api.client"],
      brokenExample: "def fetch(client, url):\n    return client.get(url).json()",
      symptom: "Program freezes indefinitely or crashes with an unhandled status code error.",
      likelyCause: "The HTTP get call has no timeout parameter, and it doesn't check status codes before calling json().",
      fixStrategy: "Add timeout=5 and check that response.status_code == 200."
    }
  ],
  codeLabBridge: {
    story: "Before the service queries the database, it must pull fresh sessions from the server using our safe API boundary.",
    usesConcepts: ["py.api.client", "py.http.status"],
    learnerOwns: ["fetch_sessions"],
    checkerOwns: ["api-client-rejects-bad-shape"],
    runExpectation: "prints api timeout passed"
  },
  understandingProofPrompt: "Why is it important to use a project-specific exception (like ApiError) instead of a generic Exception when network requests fail?",
  exitTicket: [
    "I know how to build a safe API client with status verification.",
    "I understand the necessity of using fake clients for unit testing network endpoints."
  ]
};

// ---- Practice reps for testing mocks lesson ----

const pythonTestingMocksPracticeReps: LessonPracticeBlock[] = [
  {
    starterCode: "from unittest.mock import patch\n\nclass ApiClient:\n    def get(self, url, timeout=None):\n        raise RuntimeError('network is disabled in tests; mock this method')\n\nclient = ApiClient()\n\ndef fetch_sessions(api, url, timeout=5):\n    # TODO: call api.get(url, timeout=timeout) and return the result.\n    pass\n\ndef test_fetch_sessions():\n    with patch.object(ApiClient, 'get') as mock_get:\n        mock_get.return_value = [{'topic': 'python', 'minutes': 30}]\n        # TODO: call fetch_sessions(client, '/sessions') and check the result.\n        # TODO: assert mock_get was called once with '/sessions' and timeout=5.\n        pass\n\nprint('TODO')",
    expectedOutput: "The test passes and mock_get was called once with '/sessions' and timeout=5.",
    checkYourAnswer: "patch.object(ApiClient, 'get') replaces the real method on the class, so every ApiClient instance returns fake data. Call assert_called_once_with('/sessions', timeout=5) to prove the code under test used the right arguments.",
    tier: "replicate"
  },
  {
    starterCode: "from unittest.mock import patch\n\nclass ApiClient:\n    def get(self, url, timeout=None):\n        raise RuntimeError('network is disabled in tests; mock this method')\n\nclient = ApiClient()\n\ndef fetch_sessions(api, url, timeout=5):\n    return api.get(url, timeout=timeout)\n\ndef test_fetch_sessions_failure():\n    with patch.object(ApiClient, 'get') as mock_get:\n        mock_get.side_effect = ConnectionError('timeout')\n        # TODO: call fetch_sessions(client, '/sessions') and expect the raised error.\n        pass\n\nprint('TODO')",
    expectedOutput: "Calling fetch_sessions raises ConnectionError('timeout') instead of returning data.",
    checkYourAnswer: "This failure rep shows that side_effect raises the configured exception. The test must expect the same error type the real client raises; catching ApiError will not catch a ConnectionError.",
    tier: "diagnose"
  },
  {
    starterCode: "from unittest.mock import patch\n\nclass StudyTrackerService:\n    def add_session(self, topic, minutes):\n        raise RuntimeError('database is disabled in tests; mock this method')\n\nservice = StudyTrackerService()\n\ndef test_tracker_service():\n    with patch.object(StudyTrackerService, 'add_session') as mock_add:\n        # TODO: call service.add_session('python', 30) and assert the mock.\n        pass\n\nprint('TODO')",
    expectedOutput: "The mock proves add_session was called once with 'python' and 30.",
    checkYourAnswer: "Project-shaped testing uses patch.object to replace service-layer side effects. mock_add.assert_called_once_with('python', 30) verifies the interaction without touching a real database.",
    tier: "synthesize"
  }
];

const testingMocksLesson = proofLesson({
  id: "lesson-python-testing-mocks",
  moduleId: "module-python-dashboard",
  slug: "python-testing-mocks",
  title: "Replace Real APIs With Mock Test Doubles",
  summary: "Learn to replace real API calls with controlled test doubles using unittest.mock.patch.",
  bodyMarkdown: "Real API calls make tests slow, flaky, and dependent on network access. The `unittest.mock` module lets you replace real functions with controlled test doubles that you can inspect and configure.\n\n## Using `patch()` as a context manager\n\nThe `patch()` function temporarily replaces a real object with a `MagicMock` during the `with` block:\n\n```python\nfrom unittest.mock import patch\n\nclass ApiClient:\n    def get(self, url, timeout=None):\n        raise RuntimeError('network is disabled in tests; mock this method')\n\nclient = ApiClient()\n\ndef fetch_sessions(api, url, timeout=5):\n    return api.get(url, timeout=timeout)\n\ndef test_fetch_sessions():\n    with patch.object(ApiClient, 'get') as mock_get:\n        mock_get.return_value = [{'topic': 'python', 'minutes': 30}]\n        result = fetch_sessions(client, '/sessions')\n        mock_get.assert_called_once_with('/sessions', timeout=5)\n```\n\n## Key mock methods\n\n- **`return_value`** — What the mock returns when called.\n- **`side_effect`** — An exception to raise or an iterable of return values.\n- **`assert_called_once_with()`** — Verifies the mock was called exactly once with specific arguments.\n- **`assert_called_with()`** — Verifies the most recent call matched specific arguments.\n\n## Testing the Study Tracker service\n\nYou can mock the `StudyTrackerService` methods to isolate the code being tested from real side effects like database writes or network calls:\n\n```python\nfrom unittest.mock import patch\n\ndef test_tracker_add_session():\n    with patch.object(StudyTrackerService, 'add_session') as mock_add:\n        tracker = StudyTrackerService()\n        tracker.add_session('python', 30)\n        mock_add.assert_called_once_with('python', 30)\n```\n\n## Choosing the patch target\n\n`patch('package.module.Attribute')` needs an importable module path, which is the right tool in a real project with a `tests/` folder. When the class lives in the same file — as in this lesson's sandbox — patch it directly with `patch.object(ApiClient, 'get')`. Both forms record calls exactly the same way.",
  estimatedMinutes: 14,
  difficulty: "applied",
  skillIds: ["skill-python-integration", "skill-testing-debugging"],
  quizId: "quiz-python-testing-mocks",
  desktopTask: "Use unittest.mock.patch to test the API client without real network access, then verify mock call arguments and handle side effects.",
  evidencePrompt: "Record the patched test function, the mock assertion output, and one example of side_effect testing.",
  language: "Python unittest.mock",
  tools: ["unittest.mock", "patch", "MagicMock", "assert_called_with", "side_effect", "return_value"],
  synopsis: "You are learning how to replace real API calls with controlled mock objects so your tests run fast and deterministically without network access.",
  prerequisites: [
    "Know how the Study Tracker API client fetches sessions.",
    "Know that real network calls make tests slow and flaky."
  ],
  testingFocus: "You will test that mock objects are called with the expected arguments, that side_effect raises controlled exceptions, and that return_value provides controlled data.",
  objective: "Use unittest.mock.patch to create test doubles for the API client and service layer.",
  whyItMatters: "Professional Python tests isolate the code being tested from external dependencies. Mocking lets you verify that your code calls external services with the right arguments without actually calling them.",
  coreConcept: "unittest.mock.patch temporarily replaces a real function or object with a MagicMock instance during a test block. The mock records every call and its arguments, so you can assert the call happened with the expected inputs.",
  workedExample: "with patch.object(ApiClient, 'get') as mock_get: replaces the get method with a mock. Setting mock_get.return_value = [...] controls what the mock returns. Calling mock_get.assert_called_once_with('/sessions', timeout=5) verifies the arguments.",
  guidedExercise: "Write a test that patches ApiClient.get with patch.object, sets a return_value, calls fetch_sessions through it, and asserts the mock was called with the right URL and timeout.",
  missionConnection: "Mocking lets the integration tests run without a live API, making them fast enough to run before every commit.",
  reflectionPrompt: "What is the difference between mocking return_value and using side_effect? When would you use each one?",
  practiceStarter: "from unittest.mock import patch\n\nclass ApiClient:\n    def get(self, url, timeout=None):\n        raise RuntimeError('network is disabled in tests; mock this method')\n\nclient = ApiClient()\n\ndef fetch_sessions(api, url, timeout=5):\n    # TODO: call api.get(url, timeout=timeout) and return the result.\n    pass\n\ndef test_fetch_sessions():\n    # TODO: replace ApiClient.get with a mock: with patch.object(ApiClient, 'get') as mock_get:\n    # TODO: set mock_get.return_value = [{'topic': 'python', 'minutes': 30}]\n    # TODO: call fetch_sessions(client, '/sessions') and assert the returned data.\n    # TODO: assert the mock was called once with the expected arguments:\n    #   mock_get.assert_called_once_with('/sessions', timeout=5)\n    pass\n\nprint('TODO')",
  practiceExpected: "mock_get was called once with '/sessions' and timeout=5.",
  practiceCheck: "If the mock was not called, the function may not be reaching the API client. If assert_called_once_with fails, check the actual arguments passed.",
  practiceReps: pythonTestingMocksPracticeReps,
  miniTitle: "Mock the API client for reliable testing",
  miniGoal: "Write a test that uses patch to replace the API client and verify call behavior.",
  miniSteps: ["Use patch as a context manager to replace ApiClient.get", "Set return_value to fake session data", "Assert the mock was called with the expected URL and timeout"],
  miniDeliverables: ["Test function with patch", "Mock assertion output", "One side_effect example"],
  verifierCommand: "python -m pytest tests/test_mocks.py",
  expectedEvidence: "Passing test output showing mock assertions for call count, arguments, and one side_effect example.",
  projectConnection: "Mocking makes the integration test suite fast and deterministic without requiring a running API server.",
  requiredCodeIncludes: ["patch", "mock_get", "assert_called", "return_value"],
  requiredOutputIncludes: ["mock", "called", "passed"],
  runnerLanguage: "python",
  runnerStarterCode: "from unittest.mock import patch\n\nclass ApiClient:\n    def get(self, url, timeout=None):\n        raise RuntimeError('network is disabled in tests; mock this method')\n\nclient = ApiClient()\n\ndef fetch_sessions(api, url, timeout=5):\n    # TODO: call api.get(url, timeout=timeout) and return the result.\n    pass\n\ndef test_fetch_sessions():\n    # TODO: replace ApiClient.get with a mock: with patch.object(ApiClient, 'get') as mock_get:\n    # TODO: set mock_get.return_value = [{'topic': 'python', 'minutes': 30}]\n    # TODO: call fetch_sessions(client, '/sessions') and assert the returned data.\n    # TODO: assert the mock was called once with the expected arguments:\n    #   mock_get.assert_called_once_with('/sessions', timeout=5)\n    pass\n\nprint('TODO')",
  runnerTestCode: "from unittest.mock import patch\n\n# The check runs the LEARNER's test, then verifies the learner's\n# fetch_sessions goes through the mocked client method.\ntest_fetch_sessions()\n\nwith patch.object(ApiClient, 'get') as mock_get:\n    mock_get.return_value = [{'topic': 'python', 'minutes': 30}]\n    result = fetch_sessions(client, '/sessions')\n    assert result == [{'topic': 'python', 'minutes': 30}], 'fetch_sessions should return the api data'\n    mock_get.assert_called_once_with('/sessions', timeout=5)\n\nprint('mock called passed')",
  hiddenTests: [
    {
      id: "testing-mocks-side-effect",
      name: "Mock test handles side_effect errors",
      code: "from unittest.mock import patch\n\nwith patch.object(ApiClient, 'get') as mock_get:\n    mock_get.side_effect = ConnectionError('timeout')\n    try:\n        fetch_sessions(client, '/sessions')\n        assert False, 'fetch_sessions should propagate the client error'\n    except ConnectionError as e:\n        assert 'timeout' in str(e)"
    }
  ],
  curriculum: {
    level: 7,
    sequence: 6,
    version: "1.0.0",
    lessonKind: "run_file",
    teaches: ["py.testing.mock"],
    requires: ["py.api.client"],
    visibleCodeConcepts: ["py.testing.mock"],
    quizConcepts: ["py.testing.mock"],
    usesButDoesNotTeach: ["py.import", "py.pytest.basic"],
    proofOutputs: ["terminal_stdout"]
  }
});

testingMocksLesson.depth = {
  primaryConceptId: "py.testing.mock",
  secondaryConceptIds: [],
  maxNewConcepts: 1,
  conceptCapsules: [
    {
      conceptId: "py.testing.mock",
      definition: "Replacing a real function or object with a controlled test double that records calls and returns specified values.",
      mentalModel: "Think of a mock as a stunt double in a movie. The stunt double replaces the actor for dangerous scenes (network calls), performs the same actions, and records exactly what happened so the director can review it.",
      syntaxShape: "from unittest.mock import patch\nwith patch('module.function') as mock:\n    mock.return_value = value\n    mock.assert_called_once_with(arg)",
      tinyExample: "mock_get.return_value = ['data']",
      commonMistake: "Asserting the mock was called with arguments that don't match the actual call, or forgetting to check the mock at all.",
      repairHint: "Add mock.assert_called_once_with(expected_arg) right after the call that exercises the mocked function.",
      usedIn: ["learn", "practice"]
    }
  ],
  codeWalkthrough: [
    {
      id: "w-mock-1",
      label: "Patch as context manager",
      codeFragment: "with patch.object(ApiClient, 'get') as mock_get:\n    mock_get.return_value = [{'topic': 'python', 'minutes': 30}]",
      conceptIds: ["py.testing.mock"],
      explanation: "patch.object replaces ApiClient.get with a MagicMock within the with block. The mock automatically restores the original after the block exits.",
      learnerShouldBeAbleToSay: "I use patch as a context manager to temporarily replace a function with a controlled mock that records calls."
    },
    {
      id: "w-mock-2",
      label: "Assert mock call arguments",
      codeFragment: "mock_get.assert_called_once_with('/sessions', timeout=5)",
      conceptIds: ["py.testing.mock"],
      explanation: "Verifies the mock was called exactly once and with the specified arguments. If the call count or arguments differ, the assertion raises a descriptive error.",
      learnerShouldBeAbleToSay: "I use assert_called_once_with to verify the exact arguments passed to the mocked function."
    }
  ],
  guidedEdits: [
    {
      id: "g-mock-1",
      instruction: "Add an assertion that mock_get was called with the URL '/sessions' and timeout=5.",
      conceptIds: ["py.testing.mock"],
      targetCodeFragment: "with patch.object(ApiClient, 'get') as mock_get:",
      expectedObservation: "The mock assertion passes and confirms the call arguments.",
      wrongTurnHint: "Use mock_get.assert_called_once_with('/sessions', timeout=5) after the function call."
    },
    {
      id: "g-mock-2",
      instruction: "Add a side_effect that raises ConnectionError and verify the error is raised.",
      conceptIds: ["py.testing.mock"],
      targetCodeFragment: "mock_get.return_value = [{'topic': 'python', 'minutes': 30}]",
      expectedObservation: "Calling mock_get raises a ConnectionError instead of returning data.",
      wrongTurnHint: "Set mock_get.side_effect = ConnectionError('timeout') before calling mock_get."
    }
  ],
  errorClinic: [
    {
      id: "e-mock-1",
      conceptIds: ["py.testing.mock"],
      brokenExample: "with patch.object(ApiClient, 'get') as mock_get:\n    mock_get.return_value = [{'topic': 'python', 'minutes': 30}]\n    result = mock_get('/sessions', timeout=5)\n# No assertion checks the mock was called",
      symptom: "The test passes but does not verify the code under test actually calls the mocked function.",
      likelyCause: "The test exercises the mock but never asserts that the real code path calls the function with the expected arguments.",
      fixStrategy: "Add mock_get.assert_called_once_with('/sessions', timeout=5) after the function call."
    },
    {
      id: "e-mock-2",
      conceptIds: ["py.testing.mock"],
      brokenExample: "with patch.object(ApiClient, 'get') as mock_get:\n    mock_get.side_effect = ConnectionError('timeout')\n    result = mock_get('/sessions')\nassert result is None  # This assertion passes silently",
      symptom: "The test passes but the ConnectionError was never raised because side_effect needs to be triggered.",
      likelyCause: "The mock is set up but the test uses it directly rather than through the function under test.",
      fixStrategy: "Call the function under test inside the with block and use a try/except to catch the expected exception."
    }
  ],
  codeLabBridge: {
    story: "Now that the API client has a safe boundary, we need mock tests that verify it without making real network calls.",
    usesConcepts: ["py.testing.mock"],
    learnerOwns: ["test_fetch_sessions"],
    checkerOwns: ["testing-mocks-side-effect"],
    runExpectation: "prints mock called passed"
  },
  understandingProofPrompt: "Why does mocking make tests faster and more reliable compared to real API calls? What kinds of bugs might mocking still miss?",
  exitTicket: [
    "I know how to use unittest.mock.patch to replace a function with a test double.",
    "I can assert that a mock was called with the expected arguments."
  ]
};

const integrationCapstoneLesson = proofLesson({
  id: "lesson-python-integration-capstone",
  moduleId: "module-python-dashboard",
  slug: "python-integration-capstone",
  title: "Integration Capstone: Build the Study Dashboard",
  summary: "Build a two-layer Study Dashboard with SQLite persistence: session_repository.py for data access, tracker_service.py for business logic, and a CLI interface.",
  bodyMarkdown: "## Architecture\n\nYou are building a Study Dashboard from scratch, not just planning one. The project has four files:\n\n### 1. session_repository.py\nSessionRepository wraps all SQLite access: create_table(), add_session(topic, minutes), get_all(), and totals_by_topic(). No business logic lives here — only SQL.\n\n### 2. tracker_service.py\nTrackerService contains validation and report generation: add_session(topic, minutes) validates that topic is non-empty and minutes > 0, then delegates storage to the repository. generate_report() pulls all sessions and formats them as a human-readable string.\n\n### 3. cli.py\nA command-line interface using argparse with three flags: --add <topic> <minutes> to add a session, --report to print the report, and --db <path> to specify the database file.\n\n### 4. tests/test_integration.py\nEnd-to-end tests that create an in-memory database, exercise the full add-and-report flow, and verify that validation rejections raise appropriate errors.\n\n## Starter Code\n\nIn Code Lab, import sqlite3 and fill in the two classes. Use :memory: for each database. Return (topic, total_minutes) pairs from totals_by_topic() and show the grand total in the report. Run the CLI and file persistence checks separately on your desktop.\n\n## Repository Pattern\n\nThe repository pattern separates data access (SQL) from business logic (validation, formatting). This means:\n- If the database schema changes, you only change SessionRepository.\n- If validation rules change, you only change TrackerService.\n- The CLI never touches SQL directly.\n\n## What Success Looks Like\n\n```\npython cli.py --db study.db --add python 30\npython cli.py --db study.db --add sql 20\npython cli.py --db study.db --report\n```\nThe report should show both sessions with a total at the bottom.",
  estimatedMinutes: 25,
  difficulty: "portfolio",
  skillIds: [
    "skill-python-integration",
    "skill-python-professional",
    "skill-testing-debugging",
    "skill-portfolio-evidence"
  ],
  quizId: "quiz-python-integration-capstone",
  desktopTask: "Write session_repository.py, tracker_service.py, cli.py, and tests/test_integration.py for the Study Dashboard.",
  evidencePrompt: "Record the completed session_repository.py, tracker_service.py, cli.py, test output, and one example of validation rejecting bad input.",
  language: "Python integration capstone",
  tools: ["sqlite3", "argparse", "repository pattern", "integration tests"],
  synopsis: "You are building a Study Dashboard from scratch using SQLite persistence, a service layer, and a CLI. This is a proof that you can wire multiple Python layers together into one working utility.",
  prerequisites: [
    "Know how to write SQL CREATE TABLE and SELECT queries.",
    "Know how to use argparse for CLI flags.",
    "Know how to use pytest for automated tests."
  ],
  testingFocus: "Code Lab checks the repository and service together. On desktop, also test the add and report flags and confirm that saved rows survive a restart.",
  objective: "Build a working Study Dashboard with separate repository, service, CLI, and test layers.",
  whyItMatters: "Professional Python projects separate data access from business logic. This capstone proves you can build a complete offline utility with clean architecture.",
  coreConcept: "The repository pattern separates database queries from application logic. SessionRepository owns SQL only. TrackerService owns validation and formatting. Tests exercise the full stack through the public interfaces.",
  workedExample: "SessionRepository.add_session('python', 30) stores a row via SQL INSERT. TrackerService.add_session('python', 30) validates the input then calls repository.add_session. cli.py --add python 30 parses the args and calls the service.",
  guidedExercise: "Implement SessionRepository.create_table() with a sessions table, then add_session(), then TrackerService, then the CLI, and finally run the integration test.",
  missionConnection: "This capstone completes the Python Study Dashboard module and prepares evidence for the Integration Service portfolio mission.",
  reflectionPrompt: "What would need to change in your repository if you switched from SQLite to a different database? What would stay the same in the service layer?",
  practiceStarter: "class SessionRepository:\n    def __init__(self, db_path):\n        pass\n    def create_table(self):\n        pass\n    def add_session(self, topic, minutes):\n        pass\n    def get_all(self):\n        return []\n    def totals_by_topic(self):\n        return []\n\nclass TrackerService:\n    def __init__(self, repository):\n        pass\n    def add_session(self, topic, minutes):\n        pass\n    def generate_report(self):\n        return ''\n\nrepo = SessionRepository(':memory:')\nrepo.create_table()\nservice = TrackerService(repo)\nservice.add_session('python', 30)\nservice.add_session('sql', 20)\nprint(service.generate_report())",
  practiceExpected: "python: 30 min\nsql: 20 min\nTotal: 50 min",
  practiceCheck: "If the report is empty, check that create_table ran before add_session. If totals are wrong, check that get_all returns the correct rows before the service sums them.",
  practiceReps: pythonIntegrationCapstonePracticeReps,
  miniTitle: "Build the Study Dashboard",
  miniGoal: "Implement the repository and service here. On desktop, add the CLI and integration tests to verify the full flow.",
  miniSteps: [
    "Import sqlite3 and implement SessionRepository with create_table, add_session, get_all and totals_by_topic. Return a list of (topic, total_minutes) pairs for the totals.",
    "Implement TrackerService with add_session (validate topic non-empty, minutes > 0) and generate_report",
    "On desktop, implement cli.py with argparse --add, --report, --db flags",
    "Write tests/test_integration.py that tests the full add-and-report flow",
    "Run the test and CLI to confirm the end-to-end flow works"
  ],
  miniDeliverables: [
    "session_repository.py",
    "tracker_service.py",
    "cli.py",
    "tests/test_integration.py",
    "Test output showing passing integration test"
  ],
  verifierCommand: "python -m pytest tests/test_integration.py -v",
  expectedEvidence: "Passing pytest output showing repository accepts sessions, service generates a report, and validation rejects bad input.",
  projectConnection: "This capstone completes the Python Study Dashboard and provides portfolio evidence of full-stack Python development.",
  requiredCodeIncludes: ["SessionRepository", "TrackerService", "argparse", "sqlite3", "create_table", "add_session", "totals_by_topic", "generate_report"],
  requiredOutputIncludes: ["python", "30", "sql", "20", "Total"],
  runnerLanguage: "python",
  runnerStarterCode: "class SessionRepository:\n    def __init__(self, db_path):\n        pass\n    def create_table(self):\n        pass\n    def add_session(self, topic, minutes):\n        pass\n    def get_all(self):\n        return []\n    def totals_by_topic(self):\n        return []\n\nclass TrackerService:\n    def __init__(self, repository):\n        pass\n    def add_session(self, topic, minutes):\n        pass\n    def generate_report(self):\n        return ''\n\nrepo = SessionRepository(':memory:')\nrepo.create_table()\nservice = TrackerService(repo)\nservice.add_session('python', 30)\nservice.add_session('sql', 20)\nprint(service.generate_report())",
  runnerTestCode: "import sqlite3\n\n# Test 1: Repository accepts and retrieves sessions\nrepo = SessionRepository(':memory:')\nrepo.create_table()\nrepo.add_session('python', 30)\nrepo.add_session('sql', 20)\nall_sessions = repo.get_all()\nassert len(all_sessions) == 2, f'Expected 2 sessions, got {len(all_sessions)}'\ntotals = repo.totals_by_topic()\nassert len(totals) == 2, f'Expected 2 topic totals, got {len(totals)}'\nassert dict(totals) == {'python': 30, 'sql': 20}, 'Return the sum for each topic'\nprint('repository sessions passed')\n\n# Test 2: Service generates a report\nservice = TrackerService(repo)\nreport = service.generate_report()\nassert 'python' in report\nassert 'sql' in report\nassert 'Total' in report\nassert '50' in report, 'Include the grand total of both sessions'\nprint(report)\nprint('service report passed')\n\n# Test 3: Service validates input\ntry:\n    service.add_session('', 30)\n    raise AssertionError('empty topic should raise ValueError')\nexcept ValueError:\n    print('validation topic passed')",
  hiddenTests: [
    {
      id: "integration-capstone-aggregates-sessions",
      name: "Report totals reflect the stored sessions",
      code: `repo = SessionRepository(':memory:')
repo.create_table()
service = TrackerService(repo)
for topic, minutes in [("learner's notes", 7), ("revision", 11), ("learner's notes", 19)]:
    service.add_session(topic, minutes)
assert len(repo.get_all()) == 3
totals = repo.totals_by_topic()
assert len(totals) == 2
assert dict(totals) == {"learner's notes": 26, "revision": 11}
report = service.generate_report()
assert "learner's notes" in report and "revision" in report and "37" in report
other = SessionRepository(':memory:')
other.create_table()
assert other.get_all() == []
assert len(repo.get_all()) == 3
try:
    service.add_session("revision", 0)
except ValueError:
    pass
else:
    raise AssertionError("zero minutes should raise ValueError")
assert len(repo.get_all()) == 3`
    },
    {
      id: "integration-capstone-handles-empty-db",
      name: "Integration handles empty database",
      code: "empty_repo = SessionRepository(':memory:')\nempty_repo.create_table()\nassert empty_repo.get_all() == []\nassert empty_repo.totals_by_topic() == []\nempty_service = TrackerService(empty_repo)\nreport = empty_service.generate_report()\nassert 'Total' in report or '0' in report"
    },
    {
      id: "integration-capstone-rejects-negative-minutes",
      name: "Integration rejects negative minutes",
      code: "repo = SessionRepository(':memory:')\nrepo.create_table()\nservice = TrackerService(repo)\ntry:\n    service.add_session('python', -5)\n    raise AssertionError('negative minutes should raise ValueError')\nexcept ValueError:\n    pass"
    }
  ],
  curriculum: {
    level: 7,
    sequence: 7,
    version: "1.0.0",
    lessonKind: "proof_pack",
    teaches: ["ops.architecture.note"],
    reinforces: ["py.sqlite.query"],
    requires: ["py.dataclass", "py.sqlite"],
    visibleCodeConcepts: ["py.sqlite.query"],
    quizConcepts: ["py.sqlite.query"],
    usesButDoesNotTeach: ["py.f_string", "py.dict.literal", "py.import", "py.argparse"],
    proofOutputs: ["terminal_stdout"]
  }
});

integrationCapstoneLesson.depth = {
  primaryConceptId: "py.sqlite.query",
  secondaryConceptIds: [],
  maxNewConcepts: 1,
  conceptCapsules: [
    {
      conceptId: "py.sqlite.query",
      definition: "Executing structured language queries (SQL) using parameterized inputs to fetch, aggregate, or modify records safely, applied here through the repository pattern.",
      mentalModel: "Think of the repository pattern as a librarian. You don't go into the stacks yourself; you tell the librarian what you need and they fetch it. The repository is the librarian for your data — your service layer never touches SQL directly.",
      syntaxShape: "repo.add_session(topic, minutes)  # No SQL visible at the call site",
      tinyExample: "repo = SessionRepository('study.db')\nrepo.create_table()\nrepo.add_session('python', 30)",
      commonMistake: "Putting business logic (validation, formatting) inside the repository instead of the service layer, coupling data access rules to business rules.",
      repairHint: "Keep SessionRepository focused on SQL only. Move input validation and report formatting to TrackerService.",
      usedIn: ["learn", "practice"]
    }
  ],
  codeWalkthrough: [
    {
      id: "w-cap-1",
      label: "Repository query with parameterized input",
      codeFragment: "def add_session(self, topic, minutes):\n    self.cur.execute('INSERT INTO sessions (topic, minutes) VALUES (?, ?)', (topic, minutes))\n    self.conn.commit()",
      conceptIds: ["py.sqlite.query"],
      explanation: "The repository method uses parameterized SQL with ? placeholders to insert a session row, then commits the transaction so the change is durable.",
      learnerShouldBeAbleToSay: "I execute INSERT with ? placeholders to safely store session data, and I commit to make the change visible to future queries."
    },
    {
      id: "w-cap-2",
      label: "Aggregate query per topic",
      codeFragment: "def totals_by_topic(self):\n    self.cur.execute('SELECT topic, SUM(minutes) FROM sessions GROUP BY topic')\n    return self.cur.fetchall()",
      conceptIds: ["py.sqlite.query"],
      explanation: "The GROUP BY clause groups rows by topic, and SUM calculates the total minutes per group. The repository returns raw rows for the service to format.",
      learnerShouldBeAbleToSay: "I use GROUP BY with SUM to calculate per-topic totals, and I return raw data from the repository without formatting it."
    }
  ],
  guidedEdits: [
    {
      id: "g-cap-1",
      instruction: "Implement SessionRepository.add_session to insert a row and commit.",
      conceptIds: ["py.sqlite.query"],
      targetCodeFragment: "def add_session(self, topic, minutes):\n        pass",
      expectedObservation: "After calling add_session, get_all returns the newly added session.",
      wrongTurnHint: "Use self.cur.execute with ? placeholders, then call self.conn.commit(). The columns are topic (TEXT) and minutes (INTEGER)."
    },
    {
      id: "g-cap-2",
      instruction: "Implement TrackerService.add_session to validate that topic is non-empty and minutes > 0 before calling the repository.",
      conceptIds: ["py.sqlite.query"],
      targetCodeFragment: "def add_session(self, topic, minutes):\n        pass",
      expectedObservation: "Calling add_session with an empty topic raises ValueError; calling with valid input delegates to the repository.",
      wrongTurnHint: "Check 'if not topic' and 'if minutes <= 0' then 'raise ValueError(...)' before calling self.repository.add_session."
    }
  ],
  errorClinic: [
    {
      id: "e-cap-1",
      conceptIds: ["py.sqlite.query"],
      brokenExample: "def add_session(self, topic, minutes):\n    self.cur.execute(f\"INSERT INTO sessions VALUES ('{topic}', {minutes})\")\n    self.conn.commit()",
      symptom: "SQL syntax errors or injection vulnerabilities when topic contains quotes or special characters.",
      likelyCause: "String interpolation inserts raw input directly into the SQL command instead of using parameterized placeholders.",
      fixStrategy: "Always use ? placeholders and pass values as a tuple: cur.execute('INSERT INTO sessions (topic, minutes) VALUES (?, ?)', (topic, minutes))"
    },
    {
      id: "e-cap-2",
      conceptIds: ["py.sqlite.query"],
      brokenExample: "class TrackerService:\n    def __init__(self, db_path):\n        self.conn = sqlite3.connect(db_path)\n        self.cur = self.conn.cursor()\n    def add_session(self, topic, minutes):\n        self.cur.execute('INSERT INTO sessions VALUES (?, ?)', (topic, minutes))",
      symptom: "The service layer directly manages database connections and executes SQL, mixing business logic with persistence.",
      likelyCause: "Bypassing the repository layer and putting SQL directly in the service, which couples business logic to the database schema.",
      fixStrategy: "Inject a SessionRepository instance in the service constructor and call repository methods instead of executing SQL directly."
    }
  ],
  codeLabBridge: {
    story: "You have built each piece of the Study Dashboard separately. Now wire them together: the repository owns all SQL, the service owns validation and reporting, and the CLI owns user interaction.",
    usesConcepts: ["py.sqlite.query"],
    learnerOwns: ["SessionRepository", "TrackerService"],
    checkerOwns: ["integration-capstone-aggregates-sessions", "integration-capstone-handles-empty-db", "integration-capstone-rejects-negative-minutes"],
    runExpectation: "prints repository sessions passed service report passed validation topic passed"
  },
  understandingProofPrompt: "Why is it important to separate SQL queries into a repository layer instead of writing them directly in the service or CLI? What changes when you add a new query?",
  exitTicket: [
    "I can build a repository class that wraps SQLite CRUD operations behind a clean interface.",
    "I can build a service class that validates input and calls the repository for data access."
  ]
};

const integrationReviewLesson = proofLesson({
  id: "lesson-python-integration-review",
  moduleId: "module-python-dashboard",
  slug: "python-integration-review",
  title: "Integration Service Review Gate",
  summary: "Review the final Python path by mapping every integration layer to evidence and selecting one production-readiness improvement.",
  bodyMarkdown: "The final review asks whether the utility is integrated, not merely feature-rich. Each layer should have a responsibility, a test, an artifact, and a known risk.",
  estimatedMinutes: 17,
  difficulty: "portfolio",
  skillIds: [
    "skill-python-integration",
    "skill-python-professional",
    "skill-testing-debugging",
    "skill-portfolio-evidence"
  ],
  quizId: "quiz-python-integration-review",
  desktopTask: "Create an Integration Service Review with layer evidence for validation, service, SQLite, API, JSON, CLI, and one production-readiness improvement.",
  evidencePrompt: "Record the layer matrix, pytest output, SQLite query output, API client failure proof, CLI JSON output, and one risk/improvement.",
  language: "Python capstone review",
  tools: ["integration matrix", "pytest", "SQLite output", "API failure output", "CLI JSON output"],
  synopsis: "You are learning to audit an integrated Python utility by connecting each layer to evidence, risk, and improvement. This is a judgment exercise, not just a completion screen.",
  prerequisites: [
    "Have completed the integration lessons.",
    "Have final verification commands and artifacts to inspect."
  ],
  testingFocus: "The checker reads the layer names, evidence entries, commands and risk notes. A passing review does not execute the service or confirm its reliability.",
  objective: "Review the integrated Python utility like a capstone project.",
  whyItMatters: "A final review should prove the system hangs together. Each advanced layer must have a purpose, a test, and evidence that it still works with the rest of the project.",
  coreConcept: "An integration review maps layer, responsibility, proof command, artifact, risk, and improvement. Risk means what could still fail even after the happy path works.",
  workedExample: "Validation has regex tests, service has state tests, SQLite has query output and transaction risk, API has fake-client tests, config has secret boundaries, and CLI has JSON smoke output.",
  guidedExercise: "Use one dictionary per layer with name and evidence fields. Name a layer in your risk note and describe a useful improvement.",
  missionConnection: "This review gate completes the Python Integration Service path.",
  reflectionPrompt: "Which layer is most likely to fail in production, and what evidence would warn you early?",
  practiceStarter: "review = {\n    'layers': [],\n    'commands': [],\n    'artifacts': [],\n    'risk': '',\n    'improvement': '',\n}\nprint(review)",
  practiceExpected: "validation, service, sqlite, api, json, cli, risk, improvement",
  practiceCheck: "If your review has no risk, it is not a capstone review. Professional review names what could still fail and what evidence would warn you early.",
  practiceReps: pythonIntegrationReviewPracticeReps,
  miniTitle: "Complete the Integration Service Review",
  miniGoal: "Create the final capstone review artifact for the integrated Python utility.",
  miniSteps: ["Map every layer to evidence", "List final check commands", "Inspect one failure path", "Name one risk and one improvement"],
  miniDeliverables: ["Layer evidence matrix", "Final command list", "Failure-path inspection", "Risk and improvement note"],
  verifierCommand: "python -m pytest && sqlite3 tracker.db < schema_and_query.sql && study-tracker --input sessions.csv --format json",
  expectedEvidence: "Final review matrix plus pytest, SQLite, API-client failure, CLI JSON evidence, and a specific risk/improvement decision.",
  projectConnection: "Use this checklist to identify which project results still need a real run or independent review.",
  requiredCodeIncludes: ["validation", "service", "sqlite", "api", "json", "cli", "risk", "improvement"],
  requiredOutputIncludes: ["validation", "sqlite", "api", "json", "passed"],
  runnerLanguage: "python",
  runnerStarterCode: "# Add layers with name and evidence keys for validation, service, sqlite, api, json, cli.\n# Include python -m pytest and a study-tracker command. Write at least 20 characters\n# each for risk (name one layer) and improvement.\nreview = {\n    'layers': [],\n    'commands': [],\n    'artifacts': [],\n    'risk': '',\n    'improvement': '',\n}\nprint(review)",
  runnerTestCode: "layers = {layer['name'] for layer in review['layers']}\nassert {'validation', 'service', 'sqlite', 'api', 'json', 'cli'}.issubset(layers), 'Include all six layers.'\nassert all(layer.get('evidence', '').strip() for layer in review['layers']), 'Provide an evidence note for every layer.'\nassert any('python -m pytest' in command for command in review['commands']), 'Include python -m pytest.'\nassert any('study-tracker' in command for command in review['commands']), 'Include a study-tracker command.'\nassert len(review['risk'].strip()) >= 20, 'Describe one risk in at least 20 characters.'\nassert len(review['improvement'].strip()) >= 20, 'Describe one improvement in at least 20 characters.'\nprint('validation sqlite api json passed')",
  hiddenTests: [
    {
      id: "integration-review-links-risk-to-layer",
      name: "Integration review links risk to a known layer",
      code: "assert any(layer['name'].lower() in review['risk'].lower() for layer in review['layers'])"
    }
  ],
  curriculum: {
    level: 7,
    sequence: 8,
    version: "1.0.0",
    lessonKind: "run_file",
    teaches: ["evidence.portfolio"],
    requires: ["ops.architecture.note"],
    visibleCodeConcepts: ["evidence.portfolio"],
    quizConcepts: ["evidence.portfolio"],
    usesButDoesNotTeach: ["py.json"],
    proofOutputs: ["terminal_stdout"]
  }
});

integrationReviewLesson.depth = {
  primaryConceptId: "evidence.portfolio",
  secondaryConceptIds: [],
  maxNewConcepts: 1,
  conceptCapsules: [
    {
      conceptId: "evidence.portfolio",
      definition: "Assembling verifiable artifacts, logs, and failure-path proofs into a package suitable for review by senior engineers.",
      mentalModel: "Think of portfolio evidence as a lawyer's case file. You don't just tell the judge that your client is innocent; you present physical exhibits, records, and cross-examinations that back up every single claim.",
      syntaxShape: "A final verification report file.",
      tinyExample: "An integration matrix with risk/improvement columns.",
      commonMistake: "Failing to detail failure cases in the final review, leaving the evaluator unsure how robust the code is.",
      repairHint: "Include a risk/limitation analysis that names concrete failure modes.",
      usedIn: ["learn", "practice"]
    }
  ],
  codeWalkthrough: [
    {
      id: "w-rev-1",
      label: "Evaluate risk and improvement",
      codeFragment: "assert len(review['risk']) >= 20\nassert len(review['improvement']) >= 20",
      conceptIds: ["evidence.portfolio"],
      explanation: "Enforces that the student writes a descriptive risk assessment and an improvement path of at least 20 characters.",
      learnerShouldBeAbleToSay: "I must write a detailed description of the system's remaining risks and potential improvements."
    }
  ],
  guidedEdits: [
    {
      id: "g-rev-1",
      instruction: "Add a limitation entry specifically mapping database locks in SQLite.",
      conceptIds: ["evidence.portfolio"],
      targetCodeFragment: "review = {",
      expectedObservation: "The review artifact contains database-specific risks.",
      wrongTurnHint: "Provide an explicit note under a risk or limitation attribute."
    }
  ],
  errorClinic: [
    {
      id: "e-rev-1",
      conceptIds: ["evidence.portfolio"],
      brokenExample: "review = {'risk': 'none', 'improvement': 'nothing'}",
      symptom: "Rejection during senior code audit.",
      likelyCause: "Providing generic, non-informative feedback instead of professional critical self-evaluation.",
      fixStrategy: "Be specific about what could fail (e.g. database locks, slow API timeouts) and how you would mitigate it next."
    }
  ],
  codeLabBridge: {
    story: "With the full integration built and tested, we compile the final review gate to document readiness and improvements.",
    usesConcepts: ["evidence.portfolio"],
    learnerOwns: ["review"],
    checkerOwns: ["integration-review-links-risk-to-layer"],
    runExpectation: "prints validation sqlite api json passed"
  },
  understandingProofPrompt: "Why does professional self-evaluation of code risk and limitations increase project trustworthiness?",
  exitTicket: [
    "I know how to construct a capstone review package with layer evidence.",
    "I understand how to document remaining risks and improvement options."
  ]
};

export const level7Lessons: Lesson[] = [
  typeHintsLesson,
  regexValidationLesson,
  oopServiceLesson,
  sqlitePersistenceLesson,
  apiClientLesson,
  testingMocksLesson,
  integrationCapstoneLesson,
  integrationReviewLesson
];

// ---------------------------------------------------------------------------
// Quizzes
// ---------------------------------------------------------------------------

export const level7Quizzes: Quiz[] = [
  {
    id: "quiz-python-type-hints",
    lessonId: "lesson-python-type-hints",
    title: "Type hints checkpoint",
    passingScore: 80,
    questions: [
      {
        id: "question-python-type-hints-1",
        prompt: "What does this function signature tell a reviewer?\n```python\ndef format_session(topic: str, minutes: int) -> str:\n    return f\"{topic}: {minutes} min\"\n```",
        choices: ["A string and an integer in, a string out", "An optional topic and a string duration", "Both inputs must be strings and the result is always printed"],
        correctChoiceIndex: 0,
        explanation: "The type hints declare that topic must be str, minutes must be int, and the return value is str.",
        conceptIds: ["py.typing.hints"]
      },
      {
        id: "question-python-type-hints-2",
        prompt: "Your format_session function crashes with AttributeError when notes is None. The signature is:\n```python\ndef format_session(topic: str, minutes: int, notes: str | None = None) -> str:\n```\nWhat is missing in the body?",
        choices: ["The Optional annotation supplies a default string instead of checking notes", "The function uses notes before handling None", "Python coerces None into the name of the missing field"],
        correctChoiceIndex: 1,
        explanation: "An str | None parameter may be None. The function body must check for None before using string methods.",
        conceptIds: ["py.typing.optional"]
      },
      {
        id: "question-python-type-hints-3",
        prompt: "Python does not enforce type hints at runtime. Why add them at all?",
        choices: ["Convert inputs at the function boundary", "Reject mismatched types at runtime", "Document expectations for readers and enable static checks"],
        correctChoiceIndex: 2,
        explanation: "Type hints serve as documentation and enable static analysis tools (like mypy) to catch mismatches before runtime.",
        conceptIds: ["py.typing.hints"]
      }
    ]
  },
  {
    id: "quiz-python-regex-validation",
    lessonId: "lesson-python-regex-validation",
    title: "Regex validation checkpoint",
    passingScore: 80,
    questions: [
      {
        id: "question-python-regex-1",
        prompt: "What does this code return for '2026-05-08-extra'?\n```python\nimport re\nDATE_PATTERN = r\"^\\d{4}-\\d{2}-\\d{2}$\"\ndef is_valid_date(value):\n    return bool(re.fullmatch(DATE_PATTERN, value))\n```",
        choices: ["True", "False", "None"],
        correctChoiceIndex: 1,
        explanation: "re.fullmatch requires the entire string to match. '2026-05-08-extra' has trailing characters so fullmatch returns None (falsy).",
        conceptIds: ["py.validation.schema"]
      },
      {
        id: "question-python-regex-2",
        prompt: "Your date validator accepts '2026-05-08-garbage':\n```python\nimport re\nDATE_PATTERN = r\"\\d{4}-\\d{2}-\\d{2}\"\ndef is_valid_date(value):\n    return bool(re.match(DATE_PATTERN, value))\n```\nWhat is wrong?",
        choices: ["match accepts a valid prefix", "The separator allows any punctuation", "The pattern counts only the number of digits in the input"],
        correctChoiceIndex: 0,
        explanation: "re.match anchors only at the start, so the prefix '2026-05-08' matches and the trailing garbage is ignored. Anchor the pattern with $ or use re.fullmatch so the whole string must match.",
        conceptIds: ["py.validation.schema"]
      },
      {
        id: "question-python-regex-3",
        prompt: "A regex matches YYYY-MM-DD shape. What dates can still slip through?",
        choices: ["Dates containing alphabetic months", "Dates with single-digit day and month fields", "Impossible dates such as 2026-02-30"],
        correctChoiceIndex: 2,
        explanation: "Regex checks text shape only. A date like '2026-02-30' has valid digit pattern but is not a real calendar date.",
        conceptIds: ["py.validation.schema"]
      }
    ]
  },
  {
    id: "quiz-python-oop-service",
    lessonId: "lesson-python-oop-service",
    title: "OOP service checkpoint",
    passingScore: 80,
    questions: [
      {
        id: "question-python-oop-1",
        prompt: "A fresh tracker starts empty. total_minutes sums all durations. What prints?\n```python\ntracker = StudyTrackerService()\ntracker.add_session(\"python\", 30)\ntracker.add_session(\"git\", 15)\nprint(tracker.total_minutes())\n```",
        choices: ["30", "15", "45"],
        correctChoiceIndex: 2,
        explanation: "The total_minutes method sums all added sessions: 30 + 15 = 45.",
        conceptIds: ["py.dataclass"]
      },
      {
        id: "question-python-oop-2",
        prompt: "Two StudyTrackerService instances share the same session list. What is the likely cause?",
        choices: ["A class-level mutable list", "The two objects share all fields because they have the same class", "Each instance creates a new list in its initializer"],
        correctChoiceIndex: 0,
        explanation: "Defining sessions = [] at the class level creates one shared list; using self.sessions = [] in __init__ gives each instance its own.",
        conceptIds: ["py.dataclass"]
      },
      {
        id: "question-python-oop-3",
        prompt: "Why expose methods like total_minutes() instead of allowing direct access to a sessions list?",
        choices: ["Make every session immutable", "Keep totals independent of how the service stores records", "Expose the actual private list"],
        correctChoiceIndex: 1,
        explanation: "Methods provide controlled behavior (like summing minutes) while keeping the internal storage abstracted.",
        conceptIds: ["py.dataclass"]
      }
    ]
  },
  {
    id: "quiz-python-sqlite-persistence",
    lessonId: "lesson-python-sqlite-persistence",
    title: "SQLite persistence checkpoint",
    passingScore: 80,
    questions: [
      {
        id: "question-python-sqlite-1",
        prompt: "What does this SQL query return?\n```sql\nSELECT topic, SUM(minutes)\nFROM sessions GROUP BY topic;\n```",
        choices: ["One total duration per topic", "A single sum", "One row per distinct pair of topic and duration"],
        correctChoiceIndex: 0,
        explanation: "GROUP BY topic groups rows by topic, and SUM(minutes) calculates the total minutes for each group.",
        conceptIds: ["py.sqlite.query"]
      },
      {
        id: "question-python-sqlite-2",
        prompt: "Your query `SELECT topic, SUM(minutes) FROM sessions` returns one combined total instead of one total per topic. What is missing?",
        choices: ["GROUP BY topic", "ORDER BY minutes", "A DISTINCT keyword"],
        correctChoiceIndex: 0,
        explanation: "Without GROUP BY topic, SUM(minutes) aggregates every session row into a single total. Adding GROUP BY topic returns one total row per topic.",
        conceptIds: ["py.sqlite"]
      },
      {
        id: "question-python-sqlite-3",
        prompt: "Why store raw session rows instead of pre-calculated totals?",
        choices: ["Totals take more storage", "Raw data guarantees faster queries", "Raw rows can answer new questions about individual sessions"],
        correctChoiceIndex: 2,
        explanation: "Raw rows are the source of truth; they can be aggregated differently as new questions arise.",
        conceptIds: ["py.sqlite.query"]
      }
    ]
  },
  {
    id: "quiz-python-api-client",
    lessonId: "lesson-python-api-client",
    title: "API client checkpoint",
    passingScore: 80,
    questions: [
      {
        id: "question-python-api-1",
        prompt: "What does this API client snippet do?\n```python\ndef fetch_sessions(client, url):\n    response = client.get(url, timeout=5)\n    if response.status_code != 200:\n        raise ApiError(f\"HTTP {response.status_code}\")\n    return response.json()\n```",
        choices: ["It sets a timeout and raises an error on non-200 responses", "It retries each failed request until the timeout has elapsed", "It decodes every response body regardless of its status"],
        correctChoiceIndex: 0,
        explanation: "The client sets a timeout, verifies status code is 200, and raises ApiError for non-200 responses.",
        conceptIds: ["py.api.client"]
      },
      {
        id: "question-python-api-2",
        prompt: "Your API client returns an empty list for 503 Service Unavailable. Why is this dangerous?",
        choices: ["It triggers an automatic retry on the next page", "Failure looks like a valid empty result", "It prevents the client from distinguishing two successful requests"],
        correctChoiceIndex: 1,
        explanation: "Returning empty data on error makes it impossible for callers to distinguish between 'no sessions' and 'API is down'.",
        conceptIds: ["py.http.status"]
      },
      {
        id: "question-python-api-3",
        prompt: "Why test with a FakeClient instead of making real HTTP requests in unit tests?",
        choices: ["Guarantee the remote API matches the fixture", "Measure production latency", "Exercise failures deterministically without relying on a live service"],
        correctChoiceIndex: 2,
        explanation: "Fake clients make tests deterministic and avoid network flakiness, while still proving every code path.",
        conceptIds: ["py.api.client"]
      }
    ]
  },
  codeReadingQuiz(
    "quiz-python-integration-capstone",
    "lesson-python-integration-capstone",
    "Integration capstone checkpoint",
    "class SessionRepository:\n    def __init__(self, db_path):\n        self.conn = sqlite3.connect(db_path)\n        self.cur = self.conn.cursor()\n        self.create_table()\n\n    def create_table(self):\n        self.cur.execute('CREATE TABLE IF NOT EXISTS sessions (id INTEGER PRIMARY KEY, topic TEXT, minutes INTEGER)')\n        self.conn.commit()\n\n    def add_session(self, topic, minutes):\n        self.cur.execute('INSERT INTO sessions (topic, minutes) VALUES (?, ?)', (topic, minutes))\n        self.conn.commit()\n\n    def totals_by_topic(self):\n        self.cur.execute('SELECT topic, SUM(minutes) FROM sessions GROUP BY topic')\n        return self.cur.fetchall()",
    "the repository pattern and SQL parameterized queries",
    "It stores rows using bound values and sums by topic",
    "It creates a separate table for each topic before calculating the total",
    "It merges repeated topics into one row during each insert",
    "SessionRepository wraps SQL operations behind clean method calls. add_session uses ? placeholders to prevent SQL injection. totals_by_topic uses GROUP BY to aggregate minutes per topic.",
    ["py.sqlite.query"]
  ),
  {
    id: "quiz-python-integration-review",
    lessonId: "lesson-python-integration-review",
    title: "Integration review checkpoint",
    passingScore: 80,
    questions: [
      {
        id: "question-python-integration-review-1",
        prompt: "What does this review snippet identify?\n```python\nreview = {\n    \"layers\": [\n        {\"name\": \"sqlite\", \"risk\": \"transaction rollback untested\"}\n    ],\n    \"improvement\": \"Add rollback tests\"\n}\n```",
        choices: ["A layer, its risk and a proposed improvement", "The installation steps for an individual module", "A list of failed assertions"],
        correctChoiceIndex: 0,
        explanation: "The review identifies a specific risk for the sqlite layer and proposes a concrete improvement.",
        conceptIds: ["evidence.portfolio"]
      },
      {
        id: "question-python-integration-review-2",
        prompt: "Your integration review has no risk column. Why is this a concern?",
        choices: ["It prevents the test runner from identifying flaky tests", "It omits where changes could fail", "It hides the implementation of every dependency"],
        correctChoiceIndex: 1,
        explanation: "Professional review names specific risks; without them the review does not help prioritize what to fix next.",
        conceptIds: ["evidence.portfolio"]
      },
      {
        id: "question-python-integration-review-3",
        prompt: "What makes final review evidence strongest?",
        choices: ["A green badge and module list", "A diagram and feature backlog", "Test results, installed CLI output and documented limitations"],
        correctChoiceIndex: 2,
        explanation: "Strong evidence combines multiple types of proof: tests, commands, and honest scope documentation.",
        conceptIds: ["evidence.portfolio"]
      }
    ]
  },
  codeReadingQuiz(
    "quiz-python-testing-mocks",
    "lesson-python-testing-mocks",
    "Testing with mocks checkpoint",
    "from unittest.mock import patch\n\nclass ApiClient:\n    def get(self, url, timeout=None):\n        raise RuntimeError('network is disabled in tests; mock this method')\n\nclient = ApiClient()\n\ndef fetch_sessions(api, url, timeout=5):\n    return api.get(url, timeout=timeout)\n\ndef test_fetch_sessions():\n    with patch.object(ApiClient, 'get') as mock_get:\n        mock_get.return_value = [{'topic': 'python'}]\n        result = fetch_sessions(client, '/sessions')\n        mock_get.assert_called_once_with('/sessions', timeout=5)",
    "unittest.mock.patch",
    "It verifies the call arguments without a network request",
    "It sends a request first, then compares the live response to the configured rows",
    "It replaces fetch_sessions and verifies that the client remains unused",
    "patch temporarily replaces ApiClient.get with a MagicMock. The mock returns fake data and the assertion verifies the call arguments.",
    ["py.testing.mock"]
  )
];
