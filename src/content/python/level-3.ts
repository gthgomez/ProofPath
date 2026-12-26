import type { Lesson, Quiz, LessonPracticeBlock } from "@/domain/types";
import { proofLesson, checkpointQuiz, codeReadingQuiz } from "./shared";

// ---------------------------------------------------------------------------
// Practice rep pools
// ---------------------------------------------------------------------------

const whyFunctionsPracticeReps: LessonPracticeBlock[] = [
  {
    starterCode: "# Without a function, the same block runs twice.\nminutes_a = 30\ntotal_a = minutes_a + 10\nprint(f\"session a: {total_a} minutes\")\n\nminutes_b = 20\ntotal_b = minutes_b + 10\nprint(f\"session b: {total_b} minutes\")\n# How would a function remove the duplicated logic?",
    expectedOutput: "session a: 40 minutes\nsession b: 30 minutes",
    checkYourAnswer: "Both blocks do the same calculation. A function lets you write the logic once and call it twice with different inputs.",
    tier: "replicate"
  },
  {
    starterCode: "# Bug: one of the calculations uses the wrong value.\nminutes_a = 30\ntotal_a = minutes_a + 10\n\nminutes_b = 20\ntotal_b = minutes_b + 5  # <-- should be + 10 to match\nprint(f\"session a: {total_a} minutes\")\nprint(f\"session b: {total_b} minutes\")",
    expectedOutput: "session a: 40 minutes\nsession b: 30 minutes",
    checkYourAnswer: "total_b uses + 5 instead of + 10. A function would guarantee both branches use the same logic — a single edit fixes both.",
    tier: "diagnose"
  },
  {
    starterCode: "# Write a function that applies overhead to any minutes value.\ndef add_overhead(minutes):\n    # Add the overhead (10) to minutes and return the total.\n    return 0\n\nprint(add_overhead(30))\nprint(add_overhead(20))",
    expectedOutput: "40\n30",
    checkYourAnswer: "The function should return minutes + 10. Once defined, it removes the need to write + 10 at every call site.",
    tier: "synthesize"
  }
];

const defCallPracticeReps: LessonPracticeBlock[] = [
  {
    starterCode: "def greet():\n    print(\"greeting hello world\")\n\ngreet()",
    expectedOutput: "greeting hello world",
    checkYourAnswer: "def names the function. Calling greet() runs the body. Since there is no return statement, the function executes print directly.",
    tier: "replicate"
  },
  {
    starterCode: "def describe():\n    print(\"python study session details\")\n\ndescribe()",
    expectedOutput: "python study session details",
    checkYourAnswer: "Calling describe() runs the print statement inside its body. This makes the output visible in the terminal.",
    tier: "replicate"
  },
  {
    starterCode: "# Fix the function definition.\ndef log_session()\n    print(\"study session logged\")\n\nlog_session()",
    expectedOutput: "study session logged",
    checkYourAnswer: "The def line is missing a colon. Python requires : at the end of the def statement before the indented body.",
    tier: "diagnose"
  },
  {
    starterCode: "# Write a function named track_study that prints \"tracking: python for 30 min\"\n# then call it.\n",
    expectedOutput: "tracking: python for 30 min",
    checkYourAnswer: "Define the function with def track_study(): and add a print statement in the body. Then call track_study() on its own line.",
    tier: "synthesize"
  }
];

const parametersPracticeReps: LessonPracticeBlock[] = [
  {
    starterCode: "def describe_session(topic, minutes):\n    print(f\"session: {topic} took {minutes} min\")\n\ndescribe_session(\"python\", 30)",
    expectedOutput: "session: python took 30 min",
    checkYourAnswer: "topic and minutes are parameters — local names for the values the caller passes in. Change the call to (\"git\", 15) and re-run.",
    tier: "replicate"
  },
  {
    starterCode: "def add_minutes(a, b):\n    print(f\"calculated total is {a + b} minutes\")\n\nadd_minutes(30, 20)",
    expectedOutput: "calculated total is 50 minutes",
    checkYourAnswer: "a and b receive the values 30 and 20 from the call. The function adds them and prints the result.",
    tier: "replicate"
  },
  {
    starterCode: "# Bug: the function is called with the wrong number of arguments.\ndef log_session(topic, minutes):\n    print(f\"logged {topic} for {minutes} min\")\n\nlog_session(\"python\")",
    expectedOutput: "logged python for 30 min",
    checkYourAnswer: "log_session expects two arguments but receives one. Add the missing minutes argument: log_session(\"python\", 30).",
    tier: "diagnose"
  },
  {
    starterCode: "# Write a function named session_summary that takes topic and duration\n# and prints \"SUMMARY: topic for duration min\". Then call it with \"sql\" and 45.\n",
    expectedOutput: "SUMMARY: sql for 45 min",
    checkYourAnswer: "Define session_summary(topic, duration) with a print statement that uses both parameters. Call it with the two arguments.",
    tier: "synthesize"
  }
];

const returnPracticeReps: LessonPracticeBlock[] = [
  {
    starterCode: "def double(n):\n    return n * 2\n\nresult = double(15)\nprint(f\"double result value: {result}\")",
    expectedOutput: "double result value: 30",
    checkYourAnswer: "return sends the result back. result stores it. Without return the function sends back None.",
    tier: "replicate"
  },
  {
    starterCode: "def total_minutes(sessions):\n    total = 0\n    for s in sessions:\n        total = total + s[\"minutes\"]\n    return total\n\nprint(f\"total minutes sum: {total_minutes([{'minutes': 30}, {'minutes': 20}])}\")",
    expectedOutput: "total minutes sum: 50",
    checkYourAnswer: "The loop accumulates into total. return total at the end sends the accumulated value back to the caller.",
    tier: "replicate"
  },
  {
    starterCode: "# Bug: this function prints instead of returning.\ndef study_minutes(a, b):\n    print(a + b)\n\nresult = study_minutes(15, 25)\nprint(f\"study_minutes returned: {result}\")",
    expectedOutput: "study_minutes returned: 40",
    checkYourAnswer: "study_minutes prints the sum but returns None. Change print(a + b) to return a + b so the caller receives the number.",
    tier: "diagnose"
  },
  {
    starterCode: "# Write a function calc_total that takes a list of minute values and returns their sum.\n# Example: calc_total([10, 20, 15]) should return 45.\ndef calc_total(minutes_list):\n    total = 0\n    # Add each minute value to total.\n    return total\n\nprint(f\"total: {calc_total([10, 20, 15])}\")",
    expectedOutput: "total: 45",
    checkYourAnswer: "Loop through minutes_list, add each value to total, then return total. Without the loop body, total stays 0.",
    tier: "synthesize"
  }
];

const printVsReturnPracticeReps: LessonPracticeBlock[] = [
  {
    starterCode: "def bad_total(a, b):\n    print(a + b)\n\nresult = bad_total(30, 20)\nprint(\"bad_total result variable value:\")\nprint(result)",
    expectedOutput: "50\nbad_total result variable value:\nNone",
    checkYourAnswer: "The first line is visible because bad_total prints it. The caller stores None because this function finishes without returning a value.",
    tier: "replicate"
  },
  {
    starterCode: "def good_total(a, b):\n    return a + b\n\nresult = good_total(30, 20)\nprint(\"good_total result variable value:\")\nprint(result)",
    expectedOutput: "good_total result variable value:\n50",
    checkYourAnswer: "good_total returns a number. The caller can add to it, test it, or display it later.",
    tier: "replicate"
  },
  {
    starterCode: "# Bug: the function prints the total instead of returning it.\ndef track_total(a, b):\n    print(a + b)\n\nresult = track_total(10, 5)\nprint(f\"result is: {result}\")\nif result == 15:\n    print(\"test passed\")\nelse:\n    print(\"test failed: track_total did not return the total\")",
    expectedOutput: "result is: 15\ntest passed",
    checkYourAnswer: "track_total prints 15 but returns None. The if/else check fails because None is not 15. Change print(a + b) to return a + b so the function returns the value.",
    tier: "diagnose"
  },
  {
    starterCode: "# Write two functions: one that prints the sum and one that returns it.\n# Call both and show what each gives back to the caller.\ndef print_sum(a, b):\n    pass  # pass does nothing. Replace it with a print statement.\n\ndef return_sum(a, b):\n    pass  # Replace with a return statement.\n\nresult_p = print_sum(10, 20)\nresult_r = return_sum(10, 20)\nprint(f\"print_sum returned: {result_p}\")\nprint(f\"return_sum returned: {result_r}\")",
    expectedOutput: "30\nprint_sum returned: None\nreturn_sum returned: 30",
    checkYourAnswer: "print_sum should print a + b but not return anything. return_sum should return a + b. The final print lines prove the difference.",
    tier: "synthesize"
  }
];

const summaryNouns = [
  "def noun(count, word):",
  "    if count == 1:",
  "        return word",
  "    return word + 's'",
  ""
];

const summaryExample = [
  ...summaryNouns,
  "def format_summary(n, t, f):",
  "    first = f\"{n} {noun(n, 'session')}\"",
  "    middle = f\"{t} {noun(t, 'minute')}\"",
  "    last = f\"{f} focus {noun(f, 'session')}\"",
  '    return f"{first}, {middle}, {last}"'
];

const functionsCapstonePracticeReps: LessonPracticeBlock[] = [
  {
    starterCode: [
      "sessions = [",
      '    {"topic": "python", "minutes": 30},',
      '    {"topic": "git", "minutes": 15},',
      '    {"topic": "python", "minutes": 25},',
      "]",
      "",
      "def parse_row(row):",
      "    return f\"{row['topic']}: {row['minutes']} min\"",
      "",
      "def total_minutes(records):",
      "    total = 0",
      "    for r in records:",
      "        total += r['minutes']",
      "    return total",
      "",
      "def focus_sessions(records):",
      "    count = 0",
      "    for r in records:",
      "        if r['minutes'] >= 30:",
      "            count += 1",
      "    return count",
      "",
      ...summaryExample,
      "",
      "result = format_summary(",
      "    len(sessions), total_minutes(sessions), focus_sessions(sessions)",
      ")",
      "print(result)",
      "print(parse_row(sessions[0]))",
    ].join("\n"),
    expectedOutput: "3 sessions, 70 minutes, 1 focus session\npython: 30 min",
    checkYourAnswer: "The first line uses both calculations. The last line tries the row label on its own. Which function would you edit to change only the label? Keep just the first output line for Code Lab.",
    tier: "replicate"
  },
  {
    starterCode: [
      "# Bug: one function body has incorrect logic.",
      "# Find the bug and fix it so the summary is correct.",
      "sessions = [",
      '    {"topic": "python", "minutes": 30},',
      '    {"topic": "git", "minutes": 15},',
      '    {"topic": "python", "minutes": 25},',
      "]",
      "",
      "def parse_row(row):",
      "    return f\"{row['topic']}: {row['minutes']} min\"",
      "",
      "def total_minutes(records):",
      "    total = 0",
      "    for r in records:",
      "        total += r['minutes']",
      "    return total",
      "",
      "def focus_sessions(records):",
      "    count = 0",
      "    for r in records:",
      '        if r["minutes"] > 30:',
      "            count += 1",
      "    return count",
      "",
      ...summaryExample,
      "",
      "print(",
      "    format_summary(",
      "        len(sessions), total_minutes(sessions), focus_sessions(sessions)",
      "    )",
      ")",
    ].join("\n"),
    expectedOutput: "3 sessions, 70 minutes, 1 focus session",
    checkYourAnswer: "focus_sessions uses > 30 instead of >= 30, so the buggy run prints 0 focus sessions (no session is strictly over 30). A 30-minute session should count as focus. Change > 30 to >= 30 in the if condition so the summary prints 3 sessions, 70 minutes, 1 focus session.",
    tier: "diagnose"
  },
  {
    starterCode: [
      "# From scratch: decompose the tracker into four functions.",
      "# Define:",
      "#   parse_row(row)        -> 'topic: minutes min'",
      "#   total_minutes(records)-> sum of all minutes",
      "#   focus_sessions(records)-> count with 30+ minutes",
      "#   format_summary(n,t,f) -> use a singular noun only for a count of 1.",
      "# Example: 2 sessions, 65 minutes, 2 focus sessions",
      "# Then print the summary for the sessions below.",
      "",
      "sessions = [",
      '    {"topic": "python", "minutes": 30},',
      '    {"topic": "git", "minutes": 15},',
      '    {"topic": "python", "minutes": 25},',
      "]",
      "",
      "# Define parse_row, total_minutes, focus_sessions, format_summary here.",
      "",
      "# Call them to produce: 3 sessions, 70 minutes, 1 focus session",
    ].join("\n"),
    expectedOutput: "3 sessions, 70 minutes, 1 focus session",
    checkYourAnswer: "Test each helper separately in Practice. In your final call, give format_summary three numbers in order, the number of records, the total minutes and the focus count.",
    tier: "synthesize"
  }
];

const pythonFunctionPracticeReps: LessonPracticeBlock[] = [
  {
    starterCode: "def describe_session(topic, minutes):\n    return \"\"\n\nprint(describe_session(\"python\", 30))",
    expectedOutput: "python: 30 minutes planned",
    checkYourAnswer: "This rep practices parameters and return. The function should use the topic and minutes it receives, not hardcoded values.",
    tier: "synthesize"
  },
  {
    starterCode: "def group_minutes(sessions):\n    totals = {}\n    # Add each session's minutes by topic.\n    return totals\n\nprint(group_minutes([{\"topic\": \"python\", \"minutes\": 30}]))",
    expectedOutput: "{'python': 30} grouped by topic",
    checkYourAnswer: "Start with one record before trying several. The returned dictionary should use the topic as the key and minutes as the value.",
    tier: "synthesize"
  },
  {
    starterCode: "def group_minutes(sessions):\n    totals = {}\n    return totals\n\nprint(group_minutes([]))",
    expectedOutput: "{} for empty sessions input",
    checkYourAnswer: "An empty input should return an empty dictionary. This failure case proves the function does not depend on hidden global data.",
    tier: "synthesize"
  },
  {
    starterCode: "# Run the working function and observe the output.\ndef add_tracked(a, b):\n    return a + b\n\ntotal = add_tracked(45, 15)\nprint(f\"add_tracked result: {total}\")",
    expectedOutput: "add_tracked result: 60",
    checkYourAnswer: "add_tracked returns the sum of its two parameters. The caller stores the returned value and prints it.",
    tier: "replicate"
  },
  {
    starterCode: "# Bug: the function computes the total but returns the wrong value.\ndef daily_total(minutes_list):\n    total = 0\n    for m in minutes_list:\n        total += m\n    return 0\n\nprint(daily_total([10, 20, 30]))",
    expectedOutput: "daily_total([10, 20, 30]) should return 60",
    checkYourAnswer: "daily_total computes total correctly in the loop but returns 0 instead of total. Change return 0 to return total.",
    tier: "diagnose"
  }
];

// ---------------------------------------------------------------------------
// Micro-lesson 1 — Why Functions Exist (concept_only)
// ---------------------------------------------------------------------------

const whyFunctionsLesson = proofLesson({
  id: "lesson-python-why-functions",
  moduleId: "module-python-core",
  slug: "python-why-functions",
  title: "Why Functions Exist",
  summary: "Understand what problem functions solve before learning the syntax.",
  bodyMarkdown: "Imagine adding ten minutes of setup time to every study session. You copy the addition into two places. Then the rule changes and you edit only one copy. Which result will be wrong?\n\nA function gives one set of instructions a name. Calling it means asking Python to run those instructions. You have already called a supplied function with label_session(30). Next you will define your own.",
  estimatedMinutes: 4,
  difficulty: "foundation",
  skillIds: ["skill-python-functions"],
  quizId: "quiz-python-why-functions",
  desktopTask: "Compare two code blocks — one duplicated and one using a function — and explain what changed.",
  evidencePrompt: "Write one sentence explaining what the function removes and what remains in each call site.",
  language: "Python",
  tools: ["Python 3", "terminal"],
  synopsis: "You are seeing the problem functions solve before touching the syntax.",
  prerequisites: ["Know how to assign variables (Level 1 lessons).", "Understand how variables are named and printed."],
  testingFocus: "Code Lab checks the two calculations and the two printed lines. Explain separately how keeping one rule could prevent the mismatch.",
  objective: "State in one sentence what problem a function solves.",
  whyItMatters: "When a rule changes, updating every copy is easy to get wrong.",
  coreConcept: "A function gives a set of instructions a name. You can use that name in many places. If the rule changes, fix it in one place.",
  workedExample: "# The inputs differ. The allowance should match.\nfirst = 30 + 10\nsecond = 20 + 10\nprint(first)\nprint(second)\n# Where would you need to edit if setup took 5 minutes?",
  guidedExercise: "Identify two lines in a script that do the same thing, then describe what a function would replace.",
  missionConnection: "The CLI Study Tracker has at least three places that inspect session minutes. Functions keep those rules consistent.",
  reflectionPrompt: "Name a real task in your daily life you do the same way every time. How is that like a function?",
  practiceStarter: "# Without a function:\nminutes_a = 30\noverage_a = minutes_a + 10\nprint(f\"session a: {overage_a} minutes\")\n\nminutes_b = 20\noverage_b = minutes_b + 10\nprint(f\"session b: {overage_b} minutes\")",
  practiceExpected: "session a: 40 minutes\nsession b: 30 minutes",
  practiceCheck: "The durations differ. The added allowance should be the same. Try changing only one copy and explain why the other result stays the same.",
  practiceReps: whyFunctionsPracticeReps,
  miniTitle: "Spot the duplicate logic",
  miniGoal: "Correct the copied calculation so both sessions include ten minutes of setup. Keep the two original labels and print one result per line. Explain which part you would reuse.",
  miniSteps: ["Compare the two calculations", "Fix the allowance so both add 10 minutes", "Describe which instruction you could reuse"],
  miniDeliverables: ["One sentence describing the shared logic", "A sketch of what the function call would look like", "A short reflection note on when copy-paste code should become a function"],
  verifierCommand: "python why_functions.py",
  expectedEvidence: "Short written explanation naming the duplicated calculation.",
  projectConnection: "Every Study Tracker aggregation (totals, averages, filters) will be a function you call once per session.",
  requiredCodeIncludes: ["minutes_a", "minutes_b"],
  requiredOutputIncludes: ["session a", "session b"],
  runnerLanguage: "python",
  runnerStarterCode: "# Apply the same 10 minute allowance to both sessions.\nminutes_a = 30\noverage_a = minutes_a + 10\nprint(f\"session a: {overage_a} minutes\")\n\nminutes_b = 20\noverage_b = minutes_b + 1\nprint(f\"session b: {overage_b} minutes\")",
  runnerTestCode: [
    // The offline runner evaluates one comparison per assertion.
    "assert minutes_a == 30, 'Keep the first session at 30 minutes.'",
    "assert minutes_b == 20, 'Keep the second session at 20 minutes.'",
    "assert isinstance(overage_a, int), 'Use a whole number for the first total.'",
    "assert isinstance(overage_b, int), 'Use a whole number for the second total.'",
    "assert overage_a == minutes_a + 10, 'Add 10 to the first duration.'",
    "assert overage_b == minutes_b + 10, 'Check the two copies of the allowance.'"
  ].join("\n"),
  runnerExpectedExact: "session a: 40 minutes\nsession b: 30 minutes",
  hiddenTests: [],
  curriculum: {
    level: 3,
    sequence: 1,
    version: "2.0.0",
    lessonKind: "concept_only",
    teaches: ["py.function.motivation"],
    requires: ["py.variable.assignment", "py.f_string"],
    visibleCodeConcepts: ["py.variable.assignment", "py.f_string"],
    quizConcepts: ["py.function.motivation"],
    usesButDoesNotTeach: ["py.assertion", "py.function.def", "py.return"],
    proofOutputs: ["terminal_stdout"]
  }
});

whyFunctionsLesson.depth = {
  primaryConceptId: "py.function.motivation",
  secondaryConceptIds: [],
  maxNewConcepts: 1,
  conceptCapsules: [
    {
      conceptId: "py.function.motivation",
      definition: "The reason functions exist: to remove duplicated logic by naming a reusable step.",
      mentalModel: "Think of a function as a recipe card: instead of writing the steps every time, you just say 'follow the card'.",
      syntaxShape: "Not syntax — a concept. The syntax comes in the next lesson.",
      tinyExample: "add_overhead(minutes) replaces two identical blocks.",
      commonMistake: "Thinking functions are only needed for long programs. Even two identical lines are worth naming.",
      repairHint: "If you copy-pasted a block of code, that block is a candidate for a function.",
      usedIn: ["learn"]
    }
  ],
  codeWalkthrough: [
    {
      id: "w-why-1",
      label: "Spot the duplication",
      codeFragment: "overage_a = minutes_a + 10\n# ...\noverage_b = minutes_b + 10",
      conceptIds: ["py.function.motivation"],
      explanation: "The '+ 10' logic appears twice. If the business rule changes to '+ 15', both places need editing.",
      learnerShouldBeAbleToSay: "These two lines do the same thing — a function would let me write it once"
    }
  ],
  guidedEdits: [
    {
      id: "g-why-1",
      instruction: "Change the overhead from 10 to 15 in both blocks. Count how many edits you made.",
      conceptIds: ["py.function.motivation"],
      targetCodeFragment: "overage_a = minutes_a + 10",
      expectedObservation: "You edited two lines. With a function you would edit one.",
      wrongTurnHint: "Change both lines. The goal is to notice the cost of duplication."
    }
  ],
  errorClinic: [],
  codeLabBridge: {
    story: "The Study Tracker's minute calculations are duplicated in three places. Identifying them is the first step to writing reusable functions.",
    usesConcepts: ["py.function.motivation"],
    learnerOwns: ["the allowance calculation in both copies"],
    checkerOwns: ["the two example durations and the expected output"],
    runExpectation: "Print the two session lines, first 40 minutes and then 30 minutes."
  },
  understandingProofPrompt: "Name one calculation in the Study Tracker that is currently duplicated and describe what a function call would look like.",
  exitTicket: [
    "I can identify duplicated logic and explain what a function would replace.",
    "I know functions exist to make logic reusable and testable."
  ]
};

// ---------------------------------------------------------------------------
// Micro-lesson 2 — Define and Call (run_file)
// ---------------------------------------------------------------------------

const defCallLesson = proofLesson({
  id: "lesson-python-def-call",
  moduleId: "module-python-core",
  slug: "python-def-call",
  title: "Define and Call a Function",
  summary: "Write your first def block and call it to produce a result.",
  bodyMarkdown: "The def line gives a function a name. Empty parentheses mean no inputs are needed. The colon starts the instructions, called the body. Indent those lines by four spaces. Python saves them for later. Back at the left edge, write the name with parentheses to run those instructions. That is the call.",
  estimatedMinutes: 5,
  difficulty: "foundation",
  skillIds: ["skill-python-functions"],
  quizId: "quiz-python-def-call",
  desktopTask: "Define greet and call it once. In Practice only, add a second call to see which lines repeat.",
  evidencePrompt: "Show the line that defines the function and the separate line that calls it. Explain what happens if you remove the call.",
  language: "Python",
  tools: ["Python 3", "terminal"],
  synopsis: "You are writing your first def block and calling it to confirm it works.",
  prerequisites: ["Understand why functions exist (previous lesson).", "Know how running scripts produces output in the terminal."],
  testingFocus: "The test calls the function and checks that the function prints expected greeting.",
  objective: "Define a function with def and call it to produce an output.",
  whyItMatters: "A named step lets another part of your program repeat the same action without copying the instructions.",
  coreConcept: "def name(): creates a function named name. The body is indented by four spaces. name() calls it and runs the body. The function ends when the indentation level returns to the left.",
  workedExample: "def ring():\n    print(\"ding\")\n\nprint(\"ready\")\nring()\n# Predict the order. Which line first runs the indented instruction?",
  guidedExercise: "Run the greeting. In Practice, remove only the last line and rerun. Then put it back twice and predict the output. Use exactly one call in Code Lab.",
  missionConnection: "Every Study Tracker feature — parsing, grouping, reporting — will be a def block you call once per run.",
  reflectionPrompt: "What happens if you call greet before defining it? Read the error message carefully.",
  practiceStarter: "def greet():\n    print(\"hello learner greeting\")\n\ngreet()",
  practiceExpected: "hello learner greeting",
  practiceCheck: "The output should show 'hello learner greeting'. If it is empty, the function body was not called or does not print.",
  practiceReps: defCallPracticeReps,
  miniTitle: "Define and call greet",
  miniGoal: "Define greet() so every call prints hello learner greeting. Call it once in the script. Code Lab will call it again to try it independently.",
  miniSteps: ["Write def greet():", "Add print('hello learner greeting') in the body", "Call greet()"],
  miniDeliverables: ["Python file with the greet function", "Printed call result showing greeting", "Short reflection note on print vs function body definition"],
  verifierCommand: "python greet.py",
  expectedEvidence: "Terminal output showing the greet function execution, plus a written note explaining call syntax.",
  projectConnection: "This is the pattern for every Study Tracker function: def, body, call.",
  requiredCodeIncludes: ["def greet", "print", "greet()"],
  requiredOutputIncludes: ["hello"],
  runnerLanguage: "python",
  runnerStarterCode: "def greet():\n    print(\"hello learner greeting\")\n\n# Call the function below so its message appears.\n",
  runnerTestCode: "assert 'greet' in globals() and callable(greet), 'Keep the function named greet and call it below the definition.'",
  runnerExpectedExact: "hello learner greeting",
  hiddenTests: [
    {
      id: "def-call-callable",
      name: "Calling greet produces the greeting",
      code: "assert callable(greet), 'Keep the function named greet.'\ngreet()",
      expectedOutputExact: "hello learner greeting\nhello learner greeting"
    }
  ],
  curriculum: {
    level: 3,
    sequence: 2,
    version: "2.0.0",
    lessonKind: "run_file",
    teaches: ["py.function.def", "py.function.call"],
    requires: ["py.function.motivation", "py.variable.assignment"],
    visibleCodeConcepts: ["py.function.def", "py.function.call"],
    quizConcepts: ["py.function.def", "py.function.call"],
    usesButDoesNotTeach: ["py.assertion"],
    proofOutputs: ["terminal_stdout", "auto_code_run"]
  }
});

defCallLesson.depth = {
  primaryConceptId: "py.function.def",
  secondaryConceptIds: ["py.function.call"],
  maxNewConcepts: 2,
  conceptCapsules: [
    {
      conceptId: "py.function.def",
      definition: "Defining a named, reusable block using the def keyword.",
      mentalModel: "def is like writing a recipe: it describes what to do, but nothing happens until you cook it (call it).",
      syntaxShape: "def function_name():\n    # body",
      tinyExample: "def greet():",
      commonMistake: "Forgetting the colon after () or forgetting to indent the body.",
      repairHint: "Check that the def line ends with : and the body is indented four spaces.",
      usedIn: ["learn", "practice", "code_lab"]
    },
    {
      conceptId: "py.function.call",
      definition: "Running a defined function by writing its name followed by ().",
      mentalModel: "Calling a function is like pressing the 'start' button: the recipe runs now.",
      syntaxShape: "function_name()",
      tinyExample: "greet()",
      commonMistake: "Forgetting the () — writing just greet refers to the function object without running it.",
      repairHint: "Always include () to actually call the function.",
      usedIn: ["learn", "practice", "code_lab"]
    }
  ],
  codeWalkthrough: [
    {
      id: "w-dc-1",
      label: "Define the function",
      codeFragment: 'def greet():\n    print("hello learner greeting")',
      conceptIds: ["py.function.def"],
      explanation: "The indented print belongs to greet. Python stores that instruction until you call greet.",
      learnerShouldBeAbleToSay: "def creates the function but does not run it"
    },
    {
      id: "w-dc-2",
      label: "Call the function",
      codeFragment: "greet()",
      conceptIds: ["py.function.call"],
      explanation: "The parentheses tell Python to run the stored print line. A second call repeats it.",
      learnerShouldBeAbleToSay: "greet() runs the body and displays its message"
    }
  ],
  guidedEdits: [
    {
      id: "g-dc-1",
      instruction: "In Practice, change the message in print to 'study session' and run again.",
      conceptIds: ["py.function.def"],
      targetCodeFragment: 'print("hello learner greeting")',
      expectedObservation: "The screen now shows study session when greet() runs.",
      wrongTurnHint: "Keep the function name and the call. Change just the text between the quotes."
    }
  ],
  errorClinic: [
    {
      id: "e-dc-1",
      conceptIds: ["py.function.def"],
      brokenExample: "def greet()\n    print('hello')",
      symptom: "SyntaxError: expected ':'",
      likelyCause: "Missing colon at the end of the def line.",
      fixStrategy: "Add : after the closing parenthesis: def greet():"
    },
    {
      id: "e-dc-2",
      conceptIds: ["py.function.call"],
      brokenExample: "result = greet\nprint(result)",
      symptom: "Prints <function greet at 0x...> instead of 'hello'.",
      likelyCause: "greet without () refers to the function object, not the result of calling it.",
      fixStrategy: "Call greet() on a line by itself. That already runs the print inside the function."
    }
  ],
  codeLabBridge: {
    story: "Every Study Tracker feature begins with a def block. Practice the pattern before adding parameters.",
    usesConcepts: ["py.function.def", "py.function.call"],
    learnerOwns: ["greet"],
    checkerOwns: ["def-call-callable"],
    runExpectation: "One call prints hello learner greeting on one line."
  },
  understandingProofPrompt: "Which line saves the instructions? What happens if you remove the parentheses from the call?",
  exitTicket: [
    "I can write a def block with an indented body.",
    "I know () is required to call a function."
  ]
};

// ---------------------------------------------------------------------------
// Micro-lesson 3 — Parameters and Arguments (run_file)
// ---------------------------------------------------------------------------

const parametersLesson = proofLesson({
  id: "lesson-python-parameters",
  moduleId: "module-python-core",
  slug: "python-parameters",
  title: "Parameters and Arguments",
  summary: "Give your function inputs using parameters so it works with different data.",
  bodyMarkdown: "A function can reuse its instructions with different inputs. In def describe(topic, minutes), the names inside the parentheses are parameters. The comma separates them. In describe(\"art\", 5), the values \"art\" and 5 are arguments. Python pairs them in order. Inside that call, topic means \"art\" and minutes means 5. A second call gets its own pair.",
  estimatedMinutes: 6,
  difficulty: "foundation",
  skillIds: ["skill-python-functions"],
  quizId: "quiz-python-parameters",
  desktopTask: "Write a function that accepts a topic and minutes and prints a session label.",
  evidencePrompt: "Record two different call outputs and explain what changed between them.",
  language: "Python",
  tools: ["Python 3", "terminal"],
  synopsis: "You are learning how to make a function flexible by giving it named inputs.",
  prerequisites: ["Know how to define and call a function (previous lesson).", "Know how running scripts produces output in the terminal."],
  testingFocus: "The test calls the function with two different argument sets and checks that they are printed.",
  objective: "Write a function with two parameters and call it with two different argument sets.",
  whyItMatters: "The same instructions can describe different sessions when you give them different inputs.",
  coreConcept: "def f(topic, minutes): declares two parameters. When you call f('python', 30), topic gets 'python' and minutes gets 30 for that call. Each call gets fresh parameter values.",
  workedExample: "def describe(topic, minutes):\n    print(f'{topic}: {minutes} min')\n\ndescribe('art', 5)\ndescribe('music', 20)\n# Which part stays the same on both lines?",
  guidedExercise: "Change only the second call in Practice. If the first line changes too, check whether the body still uses its two parameters. Restore the original calls in Code Lab.",
  missionConnection: "The Study Tracker's describe_session function will accept any topic and minutes and produce a consistent label.",
  reflectionPrompt: "What happens if you call the function with one argument instead of two? Read the error message.",
  practiceStarter: "def describe_session(topic, minutes):\n    print(f\"session: {topic} took {minutes} min\")\n\ndescribe_session(\"python\", 30)\ndescribe_session(\"git\", 15)",
  practiceExpected: "session: python took 30 min\nsession: git took 15 min",
  practiceCheck: "Each call produces a different output from the same function body. If both lines print the same thing, the function may use hardcoded values instead of parameters.",
  practiceReps: parametersPracticeReps,
  miniTitle: "Build describe_session",
  miniGoal: "Print one line per describe_session(topic, minutes) call using both inputs. Keep the two given calls. The first should print session: python took 30 min. Match the same pattern for the next session.",
  miniSteps: ["Define the function with two parameters", "Build the print output using both parameters", "Call it twice with different arguments"],
  miniDeliverables: ["Python file with describe_session", "Two different printed output lines", "One reflection note on parameters vs global variables"],
  verifierCommand: "python describe_session.py",
  expectedEvidence: "Two printed lines showing different topics and minute counts in the output.",
  projectConnection: "describe_session is the core display function the Study Tracker will use for every session line.",
  requiredCodeIncludes: ["def describe_session", "topic", "minutes", "print"],
  requiredOutputIncludes: ["python", "30", "git", "15"],
  runnerLanguage: "python",
  runnerStarterCode: "def describe_session(topic, minutes):\n    # Format the arguments instead of repeating the same session.\n    print(\"session: python took 30 min\")\n\ndescribe_session(\"python\", 30)\ndescribe_session(\"git\", 15)",
  runnerTestCode: "assert 'describe_session' in globals() and callable(describe_session), 'Keep the function named describe_session.'",
  runnerExpectedExact: "session: python took 30 min\nsession: git took 15 min",
  hiddenTests: [
    {
      id: "parameters-different-inputs",
      name: "A new call shows both supplied inputs",
      code: [
        "assert callable(describe_session), 'Keep the two input names inside the function.'",
        "describe_session('reading', 23)",
        "describe_session('Art Class', 0)",
        "describe_session('reading', 11)"
      ].join("\n"),
      expectedOutputExact: [
        "session: python took 30 min",
        "session: git took 15 min",
        "session: reading took 23 min",
        "session: Art Class took 0 min",
        "session: reading took 11 min"
      ].join("\n")
    }
  ],
  curriculum: {
    level: 3,
    sequence: 3,
    version: "2.0.0",
    lessonKind: "run_file",
    teaches: ["py.parameter", "py.argument"],
    requires: ["py.function.def", "py.function.call", "py.f_string"],
    visibleCodeConcepts: ["py.parameter", "py.argument", "py.f_string"],
    quizConcepts: ["py.parameter", "py.argument"],
    usesButDoesNotTeach: ["py.assertion"],
    proofOutputs: ["terminal_stdout", "auto_code_run"]
  }
});

parametersLesson.depth = {
  primaryConceptId: "py.parameter",
  secondaryConceptIds: ["py.argument"],
  maxNewConcepts: 2,
  conceptCapsules: [
    {
      conceptId: "py.parameter",
      definition: "A placeholder name in the function definition that receives the caller's argument value.",
      mentalModel: "Think of a parameter as a labelled inbox slot: topic is the slot label, and 'python' is what the caller drops in.",
      syntaxShape: "def function(parameter_name):",
      tinyExample: "topic, minutes",
      commonMistake: "Assuming that a name outside the function overrides a parameter with the same name.",
      repairHint: "Inside the function the parameter refers to the argument for this call. Try passing two different values.",
      usedIn: ["learn", "practice", "code_lab"]
    },
    {
      conceptId: "py.argument",
      definition: "The actual value passed to a function at the call site.",
      mentalModel: "An argument is what you drop into the inbox: the concrete value, not the label.",
      syntaxShape: "function_name(value_1, value_2)",
      tinyExample: '"python", 30',
      commonMistake: "Swapping the order of two positional arguments gives each parameter the other value.",
      repairHint: "Check that argument order matches parameter order in the def line.",
      usedIn: ["learn", "practice"]
    }
  ],
  codeWalkthrough: [
    {
      id: "w-par-1",
      label: "Define two parameters",
      codeFragment: "def describe_session(topic, minutes):",
      conceptIds: ["py.parameter"],
      explanation: "topic and minutes are local names available inside the function for the duration of one call.",
      learnerShouldBeAbleToSay: "topic and minutes are the inbox slots for this function"
    },
    {
      id: "w-par-2",
      label: "Pass two arguments",
      codeFragment: 'describe_session("python", 30)',
      conceptIds: ["py.argument"],
      explanation: "'python' goes into topic and 30 goes into minutes for this call.",
      learnerShouldBeAbleToSay: "The arguments fill the parameters in order"
    }
  ],
  guidedEdits: [
    {
      id: "g-par-1",
      instruction: "Call describe_session with 'sql' and 45 and predict the output before running.",
      conceptIds: ["py.argument"],
      targetCodeFragment: 'describe_session("python", 30)',
      expectedObservation: "The first line becomes session: sql took 45 min. The second line stays the same.",
      wrongTurnHint: "Only change the arguments in the call, not the function body."
    }
  ],
  errorClinic: [
    {
      id: "e-par-1",
      conceptIds: ["py.parameter"],
      brokenExample: "def describe_session(topic, minutes):\n    print(f\"session: {topic} took {minutes} min\")\n\ndescribe_session('python')",
      symptom: "TypeError: describe_session() missing 1 required positional argument: 'minutes'",
      likelyCause: "The call passes one argument but the function expects two.",
      fixStrategy: "Provide both arguments: describe_session('python', 30)"
    }
  ],
  codeLabBridge: {
    story: "describe_session(topic, minutes) is the Study Tracker's first parameterised function.",
    usesConcepts: ["py.parameter", "py.argument"],
    learnerOwns: ["describe_session"],
    checkerOwns: ["parameters-different-inputs"],
    runExpectation: "Display a separate line for each call, using its topic and duration."
  },
  understandingProofPrompt: "Why does calling describe_session('git', 15) produce different output than describe_session('python', 30) even though the function body is identical?",
  exitTicket: [
    "I know parameters are local names inside the function and arguments are the values I pass in.",
    "I can call the same function with different arguments to get different results."
  ]
};

// ---------------------------------------------------------------------------
// Micro-lesson 4 — Return Values (run_file)
// ---------------------------------------------------------------------------

const returnLesson = proofLesson({
  id: "lesson-python-return",
  moduleId: "module-python-core",
  slug: "python-return",
  title: "Return Values",
  summary: "Use return to send the function's result back to the caller.",
  bodyMarkdown: "Read result = total(5, 2) from the right. Python jumps into total with 5 and 2. At return, the function stops and hands its answer back. If the answer is 7, Python now assigns 7 to result. Reaching the end of a function without returning a value gives None, a special value for no result.",
  estimatedMinutes: 6,
  difficulty: "foundation",
  skillIds: ["skill-python-functions"],
  quizId: "quiz-python-return",
  desktopTask: "Write a function that takes two study times and returns their sum.",
  evidencePrompt: "Show the two numbers you tried and the result your program stored.",
  language: "Python",
  tools: ["Python 3", "terminal"],
  synopsis: "You are learning how to pass data out of a function so the caller can use it.",
  prerequisites: ["Know how to define a function and pass parameters (previous lessons).", "Understand print output in functions."],
  testingFocus: "The test calls the function and checks the returned value matches expected data.",
  objective: "Write a function that returns a value the caller can store and test.",
  whyItMatters: "If a later calculation needs your answer, return gives that calculation a value to work with.",
  coreConcept: "return value sends value back to the caller. Without return the function evaluates to None. The caller does not see any intermediate variables inside the function.",
  workedExample: "def total(a, b):\n    return a + b\n\nresult = total(5, 2)\nprint(result)\nprint(result + 1)\n# Which line actually displays the answer?",
  guidedExercise: "Replace the temporary zero with the sum of the two inputs. In Practice try a zero in each position separately. Test a third pair and predict the result before you run.",
  missionConnection: "The tracker will hand the calculated minutes to another function to prepare a report.",
  reflectionPrompt: "What will print(total_minutes(5, 10)) display? Try a different pair and predict the answer.",
  practiceStarter: "def total_minutes(a, b):\n    # Return the sum of a and b.\n    return 0\n\nresult = total_minutes(30, 20)\nprint(f\"total minutes sum is: {result}\")",
  practiceExpected: "total minutes sum is: 50",
  practiceCheck: "If the output shows 0, the function is returning 0 instead of the sum. Change return 0 to return a + b.",
  practiceReps: returnPracticeReps,
  miniTitle: "Write and test total_minutes",
  miniGoal: "Define total_minutes(a, b) so it returns the sum, then confirm the returned value.",
  miniSteps: ["Write the function body", "Return a + b", "Call it and print the result"],
  miniDeliverables: ["Python file with total_minutes", "Terminal print output", "Short reflection note explaining print vs return"],
  verifierCommand: "python total_minutes.py",
  expectedEvidence: "Terminal output showing the correct total sum printed, plus a written note distinguishing print and return.",
  projectConnection: "Return is how the Study Tracker's aggregation functions hand their results to the reporting layer.",
  requiredCodeIncludes: ["def total_minutes", "return"],
  requiredOutputIncludes: ["50"],
  runnerLanguage: "python",
  runnerStarterCode: "def total_minutes(a, b):\n    # Return the sum of a and b.\n    return 0\n\nresult = total_minutes(30, 20)\nprint(f\"total minutes sum is: {result}\")",
  runnerTestCode: [
    "assert total_minutes(30, 20) == 50, 'total_minutes should return 50 for inputs 30 and 20'",
    "assert total_minutes(0, 0) == 0, 'total_minutes(0, 0) should be 0'",
    "print('return passed')"
  ].join("\n"),
  hiddenTests: [
    {
      id: "return-value-not-none",
      name: "Function does not return None",
      code: "assert total_minutes(8, 13) == 21, 'Return the sum even when the inputs change.'\nassert total_minutes(12, 0) == 12, 'When the second input is zero, keep the first amount.'"
    }
  ],
  curriculum: {
    level: 3,
    sequence: 4,
    version: "1.0.0",
    lessonKind: "run_file",
    teaches: ["py.return"],
    requires: ["py.function.def", "py.parameter", "py.arithmetic"],
    visibleCodeConcepts: ["py.return"],
    quizConcepts: ["py.return"],
    usesButDoesNotTeach: ["py.assertion"],
    proofOutputs: ["terminal_stdout", "auto_code_run"]
  }
});

returnLesson.depth = {
  primaryConceptId: "py.return",
  secondaryConceptIds: [],
  maxNewConcepts: 1,
  conceptCapsules: [
    {
      conceptId: "py.return",
      definition: "A statement that ends a function and sends a computed value back to the caller.",
      mentalModel: "Think of return as the checkout window: you hand the finished product to the customer who ordered it.",
      syntaxShape: "return value",
      tinyExample: "return totals",
      commonMistake: "Using print(result) inside the function instead of return result, so the caller receives None.",
      repairHint: "Replace print statements inside the function with return to send data to the caller.",
      usedIn: ["learn", "practice", "code_lab"]
    }
  ],
  codeWalkthrough: [
    {
      id: "w-ret-1",
      label: "Return the sum",
      codeFragment: "def total_minutes(a, b):\n    return a + b",
      conceptIds: ["py.return"],
      explanation: "return a + b evaluates the sum and sends it back. The caller receives 50, not None.",
      learnerShouldBeAbleToSay: "return sends the computed value out of the function"
    },
    {
      id: "w-ret-2",
      label: "Compare the returned value",
      codeFragment: "result = total_minutes(30, 20)\nprint(result == 50)",
      conceptIds: ["py.return"],
      explanation: "The comparison asks whether the returned number is 50. Python prints True if the values match.",
      learnerShouldBeAbleToSay: "the comparison gives True if the function hands back the expected number"
    }
  ],
  guidedEdits: [
    {
      id: "g-ret-1",
      instruction: "Change return 0 to return a + b. Predict the last number in the printed line.",
      conceptIds: ["py.return"],
      targetCodeFragment: "return 0",
      expectedObservation: "The last number changes from 0 to 50.",
      wrongTurnHint: "Change the indented return line. The supplied print displays the result for you."
    }
  ],
  errorClinic: [
    {
      id: "e-ret-1",
      conceptIds: ["py.return"],
      brokenExample: "def total_minutes(a, b):\n    print(a + b)",
      symptom: "You see the sum but the name result holds None. Check how the function ends.",
      likelyCause: "print() displays the value but does not return it.",
      fixStrategy: "Change print(a + b) to return a + b."
    }
  ],
  codeLabBridge: {
    story: "The Study Tracker's aggregation functions must return data so tests can verify correctness.",
    usesConcepts: ["py.return"],
    learnerOwns: ["total_minutes"],
    checkerOwns: ["return-value-not-none"],
    runExpectation: "prints return passed"
  },
  understandingProofPrompt: "If total_minutes only printed the sum, what would the caller receive? Display that value to check.",
  exitTicket: [
    "I know return sends a value back to the caller.",
    "I know a function without return gives back None."
  ]
};

// ---------------------------------------------------------------------------
// Micro-lesson 5 — Print vs Return (run_file)
// ---------------------------------------------------------------------------

const printVsReturnLesson = proofLesson({
  id: "lesson-python-print-vs-return",
  moduleId: "module-python-core",
  slug: "python-print-vs-return",
  title: "Print vs Return",
  summary: "Understand why returning data beats printing it when functions need to cooperate.",
  bodyMarkdown: "A greeting is useful because someone sees it. A total is useful because another calculation can use it. print writes to the screen and gives back None, Python’s value for “no result here”. return hands its value to the caller. A function can do both. Here, keep the jobs separate so you can see what each does.",
  estimatedMinutes: 5,
  difficulty: "foundation",
  skillIds: ["skill-python-functions"],
  quizId: "quiz-python-print-vs-return",
  desktopTask: "Compare two functions that add the same numbers. One prints the sum, the other returns it. Store the result of each call and try adding 5 to each one.",
  evidencePrompt: "Record the lines you saw, the values each call gave back and which result you could add 5 to.",
  language: "Python",
  tools: ["Python 3", "terminal"],
  synopsis: "Track two things separately, the lines that appear on your screen and the values stored by the caller.",
  prerequisites: [
    "Know how return works (previous lesson).",
    "Understand how print displays output in the terminal."
  ],
  testingFocus: "Code Lab compares the screen output and the returned values, then tries different inputs.",
  objective: "Choose between showing a message and returning a reusable answer.",
  whyItMatters: "A test can compare printed text or returned values. Returning a number makes it easy to use in another calculation.",
  coreConcept: "A function that displays its answer and then reaches the end returns None. A function that returns a sum hands that number to the caller, which can decide whether to print it.",
  workedExample: "def show(a, b):\n    print(a + b)\n\ndef give_back(a, b):\n    return a + b\n\nx = show(8, 2)\ny = give_back(8, 2)\nprint(x)\nprint(y)\n# Predict all three lines. Which variable holds a number?",
  guidedExercise: "Run both versions. Add print(good_result + 5) in Practice. Replace good_result with bad_result and explain the error. Remove the extra line for Code Lab.",
  missionConnection: "The tracker can display a total or save it to a report when the calculation hands the caller a number.",
  reflectionPrompt: "Can you think of a case where you would legitimately want to print inside a function? Name the case and explain why it is different.",
  practiceStarter: "def bad_total(a, b):\n    print(a + b)\n\ndef good_total(a, b):\n    return a + b\n\nbad_result = bad_total(30, 20)\ngood_result = good_total(30, 20)\n\nprint(f\"bad_result is: {bad_result}\")\nprint(f\"good_result is: {good_result}\")",
  practiceExpected: "50\nbad_result is: None\ngood_result is: 50",
  practiceCheck: "bad_result should be None. good_result should be 50. If both are None, check whether good_total reaches a return line that hands back the sum.",
  practiceReps: printVsReturnPracticeReps,
  miniTitle: "Compare print vs return",
  miniGoal: "Keep bad_total printing the sum with no return value. Change good_total to return the sum silently. Keep both result lines below the calls.",
  miniSteps: ["Write bad_total with print", "Write good_total with return", "Print both stored results and compare them"],
  miniDeliverables: [
    "Python file containing both bad_total and good_total functions",
    "Terminal output showing the difference between None and 50",
    "One sentence explaining which result another calculation can use"
  ],
  verifierCommand: "python print_vs_return.py",
  expectedEvidence: "Terminal output showing bad_result is None and good_result is 50, verifying the return differences.",
  projectConnection: "The Study Tracker's group_minutes, filter_sessions, and format_summary must all return data.",
  requiredCodeIncludes: ["def bad_total", "def good_total", "return"],
  requiredOutputIncludes: ["None", "50"],
  runnerLanguage: "python",
  runnerStarterCode: "def bad_total(a, b):\n    print(a + b)\n\ndef good_total(a, b):\n    # Return a number the caller can use.\n    print(a + b)\n\nbad_result = bad_total(30, 20)\ngood_result = good_total(30, 20)\n\nprint(f\"bad_result is: {bad_result}\")\nprint(f\"good_result is: {good_result}\")",
  runnerTestCode: [
    "assert bad_result is None, 'Keep bad_total as the version that only prints.'",
    "assert good_result == 50, 'Use return so the caller receives the sum.'"
  ].join("\n"),
  runnerExpectedExact: "50\nbad_result is: None\ngood_result is: 50",
  hiddenTests: [
    {
      id: "pvr-returning-function-usable",
      name: "Only the display function prints",
      code: [
        "for left, right in ((10, 5), (0, 7), (0, 0), (12, 3)):",
        "    assert bad_total(left, right) is None, 'The display function should only print.'",
        "    number = good_total(left, right)",
        "    assert type(number) is int and number == left + right, 'Return the sum of the supplied inputs.'"
      ].join("\n"),
      expectedOutputExact: "50\nbad_result is: None\ngood_result is: 50\n15\n7\n0\n15"
    }
  ],
  curriculum: {
    level: 3,
    sequence: 5,
    version: "2.0.0",
    lessonKind: "run_file",
    teaches: ["py.print_vs_return"],
    requires: ["py.return", "py.print.variable"],
    visibleCodeConcepts: ["py.print_vs_return", "py.return"],
    quizConcepts: ["py.print_vs_return"],
    usesButDoesNotTeach: ["py.assertion"],
    proofOutputs: ["terminal_stdout", "auto_code_run"]
  }
});

printVsReturnLesson.depth = {
  primaryConceptId: "py.print_vs_return",
  secondaryConceptIds: [],
  maxNewConcepts: 1,
  conceptCapsules: [
    {
      conceptId: "py.print_vs_return",
      definition: "The distinction between displaying output (print — returns None) and sending data to the caller (return — sends the value).",
      mentalModel: "Ask two questions. What appears on the screen? What value comes back to the person calling the function?",
      syntaxShape: "print(val)  # shows it, returns None\nreturn val  # sends it to caller",
      tinyExample: "return totals",
      commonMistake: "Using print inside a function and then being surprised the caller gets None.",
      repairHint: "Replace print with return when the caller needs to use the value.",
      usedIn: ["learn", "practice", "code_lab"]
    }
  ],
  codeWalkthrough: [
    {
      id: "w-pvr-1",
      label: "Printing version returns None",
      codeFragment: "def bad_total(a, b):\n    print(a + b)\n\nresult = bad_total(30, 20)\nprint(result)  # None",
      conceptIds: ["py.print_vs_return"],
      explanation: "bad_total prints 50 to the terminal then returns None implicitly. The caller stores None.",
      learnerShouldBeAbleToSay: "print inside a function is visible to humans but gives None to the caller"
    },
    {
      id: "w-pvr-2",
      label: "Returning version is usable",
      codeFragment: "def good_total(a, b):\n    return a + b\n\nresult = good_total(30, 20)\nprint(result)  # 50",
      conceptIds: ["py.print_vs_return"],
      explanation: "good_total returns 50. The caller stores 50 and can pass it to another function.",
      learnerShouldBeAbleToSay: "return makes the value available to any code that calls the function"
    }
  ],
  guidedEdits: [
    {
      id: "g-pvr-1",
      instruction: "In Practice, print good_result + 5. Try the same calculation with bad_result.",
      conceptIds: ["py.print_vs_return"],
      targetCodeFragment: "good_result = good_total(30, 20)",
      expectedObservation: "The first calculation gives 55. Adding 5 to None raises TypeError because None is not a number.",
      wrongTurnHint: "Print each variable on its own and find which one holds a number."
    }
  ],
  errorClinic: [
    {
      id: "e-pvr-1",
      conceptIds: ["py.print_vs_return"],
      brokenExample: "def add(a, b):\n    print(a + b)\n\nprint(add(1, 2) + 5)",
      symptom: "You see 3 and then a TypeError when Python tries to add 5 to None.",
      likelyCause: "The function prints instead of returning.",
      fixStrategy: "Replace print(a + b) with return a + b. The caller now receives 3, and the last line displays 8."
    }
  ],
  codeLabBridge: {
    story: "Every Study Tracker function that calculates data must return it so tests and the CLI layer can use it.",
    usesConcepts: ["py.print_vs_return"],
    learnerOwns: ["good_total"],
    checkerOwns: ["pvr-returning-function-usable"],
    runExpectation: "Display 50, then show that bad_result is None and good_result is 50."
  },
  understandingProofPrompt: "Which result would you pass to a second calculation, and what would you check to test a printed message?",
  exitTicket: [
    "I know print() returns None and return sends data to the caller.",
    "I can write a function that is testable by using return."
  ]
};

// ---------------------------------------------------------------------------
// Micro-lesson 6 — Functions Capstone: Decompose the Tracker (proof_pack)
// ---------------------------------------------------------------------------

// Reuse the Level 2 example. The learner now owns the functions and the
// final call. The optional noun helper keeps grammar separate from counting.
const functionsCapstoneStarter = [
  "sessions = [",
  '    {"topic": "python", "minutes": 30},',
  '    {"topic": "git", "minutes": 15},',
  '    {"topic": "python", "minutes": 25},',
  "]",
  "",
  "# Supplied helper. noun(1, 'minute') returns 'minute'.",
  "# noun(0, 'minute') and noun(2, 'minute') both return 'minutes'.",
  ...summaryNouns,
  "# Write four functions here. Each returns its answer.",
  "# parse_row(row) formats a single record like 'python: 30 min'.",
  "# total_minutes(records) adds every duration, including short sessions.",
  "# focus_sessions(records) counts durations of at least 30 minutes.",
  "# format_summary(n, t, f) uses the session count, minutes and focus count.",
  "# Choose the singular word at 1 only. Try the helper above.",
  "",
  "# Use the last three functions to print just this one line for sessions.",
  "# 3 sessions, 70 minutes, 1 focus session",
  "# Test parse_row separately in Practice."
].join("\n");

const functionsCapstoneLesson = proofLesson({
  id: "lesson-python-functions-capstone",
  moduleId: "module-python-core",
  slug: "python-functions-capstone",
  title: "Functions Capstone: Decompose the Tracker",
  summary: "Split the study tracker into helpers that can each be checked with a new example.",
  bodyMarkdown: "Earlier, summarize gave you both numbers at once. Now write the pieces yourself. Give each one a name, inputs and an answer. The word records inside a function means the list that was passed in. Test a second list to catch accidental use of the original sessions.\n\nStart with a single row. parse_row should turn a record with topic 'art' and 10 minutes into 'art: 10 min'. For any list, total_minutes adds every duration and focus_sessions counts those of at least 30 minutes. Both return zero for an empty list. Then format_summary turns the three numbers into a sentence.\n\nYou may see count += 1 in the examples. For this number, that is a shorter way to write count = count + 1. Both work.",
  estimatedMinutes: 18,
  difficulty: "applied",
  skillIds: ["skill-python-basics", "skill-testing-debugging"],
  quizId: "quiz-python-functions-capstone",
  desktopTask: "Write and test four helpers. Print one summary line for the original records, then test the helpers with a different list.",
  evidencePrompt: "Record a passing summary, a new example that could have exposed a mistake, and the function you would change to adjust the 30-minute rule.",
  language: "Python",
  tools: ["Python 3", "terminal"],
  synopsis: "Write the helpers behind the tracker. Check one row, then the totals, then a sentence built from those answers.",
  prerequisites: [
    "Define a function, pass it values and return a result.",
    "Trace the two counters in the previous tracker exercise."
  ],
  testingFocus: "Each helper runs with new inputs. A repeated record counts again. Keep the supplied example for your printed summary.",
  objective: "Write and test four small functions that turn study records into a readable summary.",
  whyItMatters: "Real codebases grow beyond one script. Decomposition is how you keep programs maintainable: each function is testable in isolation, debugged once, and reused without copying logic.",
  coreConcept: "Decomposition means splitting one block of code into smaller named pieces, each with one job. The original behavior stays the same, but each piece becomes independently testable and reusable. A well-decomposed function can be understood without reading the rest of the program.",
  workedExample: "# The supplied noun helper adds s unless the count is 1.\n# These are the required answers from your format_summary.\n# format_summary(1, 1, 0)\n# 1 session, 1 minute, 0 focus sessions\n# format_summary(2, 75, 2)\n# 2 sessions, 75 minutes, 2 focus sessions\n\n# Use different quotes for the word inside an f-string.\nn = 2\nprint(f\"{n} {noun(n, 'session')}\")  # 2 sessions",
  guidedExercise: "Use Practice to test parse_row on one record. Write one calculation at a time, running it on an empty list and on two identical records. Use the supplied noun helper separately for each count. Finally, remove extra print calls so only the summary appears.",
  missionConnection: "Later you will read sessions from a file. A helper that accepts a list can work with those records as well as today’s examples.",
  reflectionPrompt: "Which of the four functions would be hardest to test if it also printed its result? How does returning data instead of printing it make the function more reusable?",
  practiceStarter: functionsCapstoneStarter,
  practiceExpected: "3 sessions, 70 minutes, 1 focus session",
  practiceCheck: "If the minutes are right but the count is low, try two records of exactly 30 minutes. If the number is right but the words look wrong, try format_summary with zeros and ones. Keep the summary on a single line.",
  practiceReps: functionsCapstonePracticeReps,
  miniTitle: "Decompose the tracker into functions",
  miniGoal: "Return a row label, a total, a focus count and a summary from four separate helpers. Use singular words for 1 and plural words for all other counts. Print only the summary for the supplied records.",
  miniSteps: [
    "Check parse_row on a record in Practice",
    "Sum all durations and count those of at least 30 minutes",
    "Format the numbers, choosing each noun separately",
    "Use the last three helpers to print one summary for the supplied records"
  ],
  miniDeliverables: [
    "Python file with four function definitions",
    "Printed summary matching the Level 2 capstone output",
    "One sentence describing how decomposition improves testability"
  ],
  verifierCommand: "python decompose_tracker.py",
  expectedEvidence: "Terminal output showing the correct summary line, plus four function definitions that each handle one responsibility.",
  projectConnection: "This decomposition is the foundation for all future Study Tracker features — every new capability will follow the same pattern of single-responsibility functions.",
  requiredCodeIncludes: ["def parse_row", "def total_minutes", "def focus_sessions", "def format_summary", "return"],
  requiredOutputIncludes: ["3 sessions", "70 minutes", "1 focus"],
  runnerLanguage: "python",
  runnerStarterCode: functionsCapstoneStarter,
  runnerTestCode: [
    "assert 'parse_row' in globals() and callable(parse_row), 'Start by defining parse_row(row).'",
    "assert 'total_minutes' in globals() and callable(total_minutes), 'Define total_minutes(records).'",
    "assert 'focus_sessions' in globals() and callable(focus_sessions), 'Define focus_sessions(records).'",
    "assert 'format_summary' in globals() and callable(format_summary), 'Define format_summary(n, t, f).'",
    "assert parse_row({'topic': 'art', 'minutes': 10}) == 'art: 10 min', 'Return the topic, colon, space, minutes and min.'",
    "assert total_minutes(sessions) == 70, 'Add every duration before returning the total.'",
    "assert focus_sessions(sessions) == 1, 'Include exactly 30 in your count.'",
    "assert total_minutes([]) == 0 and focus_sessions([]) == 0, 'Start at zero and return after the loop, even for an empty list.'",
    "assert format_summary(3, 70, 1) == '3 sessions, 70 minutes, 1 focus session', 'Return the complete summary. Print it just once outside the function.'",
    "assert format_summary(1, 1, 0) == '1 session, 1 minute, 0 focus sessions', 'Check each noun separately. Use the singular word only at 1.'"
  ].join("\n"),
  runnerExpectedExact: "3 sessions, 70 minutes, 1 focus session",
  hiddenTests: [
    {
      id: "func-capstone-parse-row",
      name: "Preserve each topic and duration",
      code: [
        "for title, duration in [('test', 10), ('New Skill', 0), ('New Skill', 65), ('art', 65)]:",
        "    assert parse_row({'topic': title, 'minutes': duration}) == f'{title}: {duration} min', 'Read the topic and minutes from the row.'"
      ].join("\n")
    },
    {
      id: "func-capstone-focus-edge",
      name: "Calculate from the provided records",
      code: [
        "for durations in ([], [0], [29], [30], [31], [29, 30, 31], [30, 30], [2, 5, 2], [64, 11, 32, 8], [30, 15, 25]):",
        "    batch = [{'topic': 'reading', 'minutes': duration} for duration in durations]",
        "    minutes_answer = total_minutes(batch)",
        "    focus_answer = focus_sessions(batch)",
        "    assert type(minutes_answer) is int and minutes_answer == sum(durations), 'Add all records in the supplied list.'",
        "    assert type(focus_answer) is int and focus_answer == sum(duration >= 30 for duration in durations), 'Count each qualifying session once.'"
      ].join("\n")
    },
    {
      id: "func-capstone-format",
      name: "Compose the summary from its arguments",
      code: [
        "assert format_summary(0, 0, 0) == '0 sessions, 0 minutes, 0 focus sessions', 'Build the line using each count and its own noun.'",
        "assert format_summary(1, 34, 1) == '1 session, 34 minutes, 1 focus session', 'Build the line using each count and its own noun.'",
        "assert format_summary(2, 60, 2) == '2 sessions, 60 minutes, 2 focus sessions', 'Build the line using each count and its own noun.'",
        "assert format_summary(4, 49, 1) == '4 sessions, 49 minutes, 1 focus session', 'Build the line using each count and its own noun.'"
      ].join("\n")
    }
  ],
  curriculum: {
    level: 3,
    sequence: 6,
    version: "2.0.0",
    lessonKind: "proof_pack",
    teaches: ["py.single_responsibility.basic", "py.decomposition.helper_function"],
    requires: ["py.function.def", "py.parameter", "py.return", "py.for_loop", "py.if_else", "py.record.list_of_dicts", "py.f_string"],
    visibleCodeConcepts: ["py.decomposition.helper_function", "py.single_responsibility.basic", "py.function.def", "py.parameter", "py.return"],
    quizConcepts: ["py.decomposition.helper_function", "py.single_responsibility.basic"],
    usesButDoesNotTeach: ["py.assertion"],
    proofOutputs: ["terminal_stdout"]
  },
  codeShape: [
    "# One loop from Level 2 updates both numbers.",
    "total_minutes = 0",
    "focus_count = 0",
    "for session in sessions:",
    "    total_minutes += session['minutes']",
    "    if session['minutes'] >= 30:",
    "        focus_count += 1",
    "",
    "# Now give each job its own function. Replace the dots with code.",
    "def parse_row(row):",
    "    ...  # format one row",
    "def total_minutes(records):",
    "    ...  # loop and sum",
    "def focus_sessions(records):",
    "    ...  # loop and count",
    "def format_summary(n, t, f):",
    "    ...  # format string"
  ].join("\n")
});

functionsCapstoneLesson.depth = {
  primaryConceptId: "py.decomposition.helper_function",
  secondaryConceptIds: ["py.single_responsibility.basic"],
  maxNewConcepts: 2,
  conceptCapsules: [
    {
      conceptId: "py.decomposition.helper_function",
      definition: "Breaking a larger block of code into smaller, named helper functions, each with a single responsibility.",
      mentalModel: "Think of a chef's kitchen: one person chops (parse_row), one person stirs (total_minutes), one person tastes (focus_sessions), and one person plates (format_summary). Each station is independent but contributes to the same dish.",
      syntaxShape: "def helper_name(inputs):\n    # one job\n    return result",
      tinyExample: "def total_minutes(records):\n    total = 0\n    for row in records:\n        total = total + row['minutes']\n    return total",
      commonMistake: "Creating a function that does two things at once (e.g., summing minutes AND printing the result inside the same function body).",
      repairHint: "Name one rule you might change. If changing how the message looks could also change the sum, separate the two jobs.",
      usedIn: ["learn", "practice", "code_lab"]
    },
    {
      conceptId: "py.single_responsibility.basic",
      definition: "Each function should have exactly one well-defined responsibility and do it completely.",
      mentalModel: "A Swiss Army knife has many tools, but you use one blade at a time. Each function is one blade — it does its job and hands off to the next tool.",
      syntaxShape: "Not a specific syntax — a design principle applied when choosing what code to put inside a function.",
      tinyExample: "total_minutes only sums minutes; it does not count focus sessions.",
      commonMistake: "Writing a function that aggregates, filters, formats, and prints all at once.",
      repairHint: "Try calculating a total without displaying it. Can another caller reuse the answer? Move the final print outside the calculation.",
      usedIn: ["learn", "practice"]
    }
  ],
  codeWalkthrough: [
    {
      id: "w-fcap-1",
      label: "Flat script — all in one block",
      codeFragment: [
        "total_minutes = 0",
        "focus_count = 0",
        "for session in sessions:",
        "    total_minutes += session['minutes']",
        "    if session['minutes'] >= 30:",
        "        focus_count += 1",
        "summary = f\"{len(sessions)} sessions, {total_minutes} minutes, {focus_count} focus session\"",
      ].join("\n"),
      conceptIds: ["py.decomposition.helper_function"],
      explanation: "The loop adds minutes and counts focus sessions. The following line builds the summary. The shorter update total_minutes += value means total_minutes = total_minutes + value for this integer counter.",
      learnerShouldBeAbleToSay: "This block mixes summing, counting, and formatting — three responsibilities in one place"
    },
    {
      id: "w-fcap-2",
      label: "Decomposed — each step is its own function",
      codeFragment: [
        "def total_minutes(records):",
        "    total = 0",
        "    for r in records:",
        "        total += r['minutes']",
        "    return total",
        "",
        "def focus_sessions(records):",
        "    count = 0",
        "    for r in records:",
        "        if r['minutes'] >= 30:",
        "            count += 1",
        "    return count",
      ].join("\n"),
      conceptIds: ["py.decomposition.helper_function", "py.single_responsibility.basic"],
      explanation: "Now each function has one job. total_minutes only sums. focus_sessions only counts. Each can be tested and debugged independently.",
      learnerShouldBeAbleToSay: "total_minutes does not know about focus sessions, and focus_sessions does not know about totals — they are independent"
    },
    {
      id: "w-fcap-3",
      label: "Compose the functions",
      codeFragment: [
        "result = format_summary(",
        "    len(sessions),",
        "    total_minutes(sessions),",
        "    focus_sessions(sessions)",
        ")",
      ].join("\n"),
      conceptIds: ["py.decomposition.helper_function"],
      explanation: "The call site passes function results to other functions. This is composition: small pieces wired together to produce the final output.",
      learnerShouldBeAbleToSay: "The call site combines results from multiple single-responsibility functions"
    }
  ],
  guidedEdits: [
    {
      id: "g-fcap-1",
      instruction: "In Practice, edit the first worked program. Change the focus threshold from 30 to 25 minutes and predict which answer changes.",
      conceptIds: ["py.single_responsibility.basic"],
      targetCodeFragment: "if r['minutes'] >= 30:",
      expectedObservation: "The focus count changes because only the focus_sessions function needs editing. The other three functions are unchanged.",
      wrongTurnHint: "Only edit the condition inside focus_sessions. Do not touch total_minutes or format_summary."
    },
    {
      id: "g-fcap-2",
      instruction: "Restore the 30-minute rule in Practice. Add a session of 45 minutes and predict both new numbers before running.",
      conceptIds: ["py.decomposition.helper_function"],
      targetCodeFragment: '    {"topic": "python", "minutes": 25},',
      expectedObservation: "The total becomes 115 and focus sessions become 2, computed automatically by independent functions.",
      wrongTurnHint: "Add the new dictionary after the last session in the list, keeping the same shape."
    }
  ],
  errorClinic: [
    {
      id: "e-fcap-1",
      conceptIds: ["py.single_responsibility.basic"],
      brokenExample: "def total_minutes(records):\n    total = 0\n    for r in records:\n        total += r['minutes']\n        if r['minutes'] >= 30:\n            count += 1\n    return total",
      symptom: "The first long session raises UnboundLocalError. Python tried to add 1 to count before it had a value.",
      likelyCause: "Putting focus-counting logic inside the total_minutes function, which breaks single responsibility.",
      fixStrategy: "Remove the focus-counting block from total_minutes and put it in its own function focus_sessions."
    }
  ],
  codeLabBridge: {
    story: "The four helper functions — parse_row, total_minutes, focus_sessions, format_summary — are the foundation of the CLI Study Tracker's data pipeline.",
    usesConcepts: ["py.decomposition.helper_function", "py.single_responsibility.basic"],
    learnerOwns: ["parse_row", "total_minutes", "focus_sessions", "format_summary"],
    checkerOwns: ["fresh rows and lists", "new combinations of counts and durations"],
    runExpectation: "Print just 3 sessions, 70 minutes, 1 focus session"
  },
  understandingProofPrompt: "Explain how decomposing the flat tracker script into four functions improves testability. Give one specific example of a bug that would be easier to fix in the decomposed version than in the flat version.",
  exitTicket: [
    "I can identify when a block of code does more than one thing and split it into separate functions.",
    "I can compose multiple single-responsibility functions to produce a combined result.",
    "I know that returning data from functions makes them independently testable."
  ]
};

// ---------------------------------------------------------------------------
// Deprecated — original monolithic lesson (kept for progress resolution)
// ---------------------------------------------------------------------------

const deprecatedFunctionsLesson = proofLesson({
  id: "lesson-python-functions",
  moduleId: "module-python-core",
  slug: "python-functions",
  title: "Functions That Earn Their Name (Deprecated)",
  summary: "Original Level 3 lesson — replaced by five focused micro-lessons.",
  bodyMarkdown: "This lesson has been split into focused micro-lessons. Learners who completed it are automatically placed out of the new sequence.",
  estimatedMinutes: 8,
  difficulty: "foundation",
  skillIds: ["skill-python-functions", "skill-testing-debugging"],
  quizId: "quiz-python-functions",
  desktopTask: "Create a Python function that groups study tasks by track and write two assertions for it.",
  evidencePrompt: "Record the file path, command output, and what failed before it passed.",
  language: "Python",
  tools: ["Python 3", "terminal", "assertions or pytest"],
  synopsis: "You are learning how to write a small Python function with clear inputs and outputs. That makes the function easier to test because you can call it with sample data and inspect what it returns.",
  prerequisites: ["Know that Python code runs from a .py file.", "Be ready to create a list or dictionary of sample study sessions."],
  testingFocus: "You will test that the function returns the right totals for normal input and does not depend on printing or hidden global state.",
  objective: "Write one small Python function that can be tested without running the whole program.",
  whyItMatters: "The CLI Study Tracker only becomes maintainable when the grouping logic is separate from input and printing.",
  coreConcept: "A function is a named reusable step. A testable function takes input values through parameters, returns an answer, and does not secretly depend on printed output. Reading files and printing are side effects, which means they interact with the outside world.",
  workedExample: "def group_minutes(sessions): starts a function. Calling group_minutes([{'topic': 'python', 'minutes': 30}, {'topic': 'python', 'minutes': 20}]) should return {'python': 50}.",
  guidedExercise: "Write a function that accepts three study-session objects and returns total minutes by topic.",
  missionConnection: "This becomes the weekly aggregation core for CLI Study Tracker.",
  reflectionPrompt: "Which input shape made your function easiest to test, and what would break if printing lived inside it?",
  practiceStarter: "def group_minutes(sessions):\n    # Return total minutes by topic.\n    return {}\n",
  practiceExpected: "{'python': 50, 'git': 15}",
  practiceCheck: "Your function should return a dictionary instead of printing inside the function. Return means send the answer back to the caller. Add one assertion for the normal case and one assertion for an empty list.",
  practiceReps: pythonFunctionPracticeReps,
  miniTitle: "Build a study-minute grouper",
  miniGoal: "Create a tiny Python module that groups study sessions by topic without printing from the core function.",
  miniSteps: ["Create a sessions list with at least three entries", "Write group_minutes so it returns a dictionary", "Add two assertions: normal input and empty input"],
  miniDeliverables: ["Python file with the function", "Two passing assertions", "One sentence explaining why returning data is easier to test"],
  verifierCommand: "python study_minutes.py",
  expectedEvidence: "Console output or assertion result showing python totals and the empty-list case.",
  projectConnection: "This becomes the calculation core for the CLI Study Tracker mission.",
  requiredCodeIncludes: ["def group_minutes", "return"],
  requiredOutputIncludes: ["python", "50", "git", "15"],
  runnerLanguage: "python",
  runnerStarterCode: "def group_minutes(sessions):\n    # Return total minutes by topic.\n    return {}\n",
  runnerTestCode: "sessions = [\n    {'topic': 'python', 'minutes': 30},\n    {'topic': 'python', 'minutes': 20},\n    {'topic': 'git', 'minutes': 15},\n]\nassert group_minutes(sessions) == {'python': 50, 'git': 15}\nprint('python=50 git=15 passed')",
  hiddenTests: [
    {
      id: "handles-empty-list",
      name: "Handles empty input",
      code: "assert group_minutes([]) == {}, 'group_minutes of empty list should be empty dict'"
    }
  ],
  curriculum: {
    level: 3,
    sequence: 99,
    version: "1.0.0",
    deprecated: true,
    preserveProgress: true,
    showInActivePath: false,
    showInReviewQueue: false,
    legacyEvidenceOnly: true,
    lessonKind: "run_file",
    teaches: ["py.function.def", "py.parameter", "py.return", "py.print_vs_return"],
    requires: ["py.variable.assignment", "py.for_loop", "py.if_else"],
    usesButDoesNotTeach: ["py.assertion"],
    replacedByLessonIds: [
      "lesson-python-why-functions",
      "lesson-python-def-call",
      "lesson-python-parameters",
      "lesson-python-return",
      "lesson-python-print-vs-return"
    ]
  }
});

deprecatedFunctionsLesson.depth = {
  primaryConceptId: "py.function.def",
  secondaryConceptIds: ["py.parameter", "py.return"],
  maxNewConcepts: 3,
  conceptCapsules: [],
  codeWalkthrough: [],
  guidedEdits: [],
  errorClinic: [],
  codeLabBridge: {
    story: "This lesson is deprecated. See the five replacement micro-lessons.",
    usesConcepts: ["py.function.def"],
    learnerOwns: [],
    checkerOwns: [],
    runExpectation: "prints passed"
  },
  understandingProofPrompt: "This lesson is deprecated. Complete lesson-python-print-vs-return instead.",
  exitTicket: ["This lesson is deprecated."]
};

// ---------------------------------------------------------------------------
// Exports
// ---------------------------------------------------------------------------

export const level3Lessons: Lesson[] = [
  whyFunctionsLesson,
  defCallLesson,
  parametersLesson,
  returnLesson,
  printVsReturnLesson,
  functionsCapstoneLesson
];

/** Kept in the content pack so old learner progress IDs still resolve. */
export const deprecatedLevel3Lessons: Lesson[] = [
  deprecatedFunctionsLesson
];

// ---------------------------------------------------------------------------
// Quizzes — one per micro-lesson
// ---------------------------------------------------------------------------

export const level3Quizzes: Quiz[] = [
  codeReadingQuiz(
    "quiz-python-why-functions",
    "lesson-python-why-functions",
    "Why Functions Checkpoint",
    "minutes_a = 5\nminutes_b = 7\noverage_a = minutes_a + 10\noverage_b = minutes_b + 10",
    "why functions exist",
    "Define one calculation and call it with different inputs",
    "Copying the expression makes rate changes apply consistently across callers",
    "Reuse the first computed result for each input, even when the input changes",
    "Duplicated logic means editing in two places. A function captures the pattern and lets you call it with different inputs.",
    ["py.function.motivation"]
  ),
  codeReadingQuiz(
    "quiz-python-def-call",
    "lesson-python-def-call",
    "Define and Call Checkpoint",
    'def greet():\n    return "hello"\n\nresult = greet\nprint(result)',
    "defining and calling functions",
    "greet is the function itself. Call greet() for its result.",
    "A function with no parameters runs when its name appears in an expression",
    "Reading greet returns the value computed on its most recent call",
    "greet (no parentheses) refers to the function itself — Python prints something like <function greet at 0x...>. greet() with parentheses calls it.",
    ["py.function.def", "py.function.call"]
  ),
  codeReadingQuiz(
    "quiz-python-parameters",
    "lesson-python-parameters",
    "Parameters Checkpoint",
    'def describe(topic, minutes):\n    return f"{topic}: {minutes} min"\n\ndescribe("python", 30)',
    "function parameters",
    "Each call binds the arguments to local names",
    "A parameter stores the argument from the previous call unless explicitly cleared",
    "Changing the parameter names also renames variables in the caller",
    'Parameters are local to the function. "python" goes into topic, 30 into minutes for this call. Next call can pass different values.',
    ["py.parameter", "py.argument"]
  ),
  codeReadingQuiz(
    "quiz-python-return",
    "lesson-python-return",
    "Return Values Checkpoint",
    "def total(a, b):\n    print(a + b)\n\nresult = total(30, 20)\nprint(result)",
    "return values",
    "It prints 50 but assigns None to result",
    "The value displayed by print becomes the return value of total",
    "Assigning the call to a name suppresses the printed line",
    "print() outputs text but returns None. Without a return statement, a function always returns None.",
    ["py.return"]
  ),
  codeReadingQuiz(
    "quiz-python-print-vs-return",
    "lesson-python-print-vs-return",
    "Print vs Return Checkpoint",
    'def good(a, b):\n    return a + b\n\ndef bad(a, b):\n    print(a + b)',
    "print vs return",
    "Only good returns a value usable in arithmetic",
    "Only bad returns a number because the terminal displays it",
    "Both calls produce the same number because printing returns its argument",
    "return sends the value to the caller for further use. print shows it on screen but gives the caller nothing.",
    ["py.print_vs_return"]
  ),
  codeReadingQuiz(
    "quiz-python-functions-capstone",
    "lesson-python-functions-capstone",
    "Functions Capstone Checkpoint",
    `sessions = [{"topic": "python", "minutes": 30}]

def parse_row(row):
    return f"{row['topic']}: {row['minutes']} min"

def total_minutes(records):
    total = 0
    for r in records:
        total += r['minutes']
    return total

result = parse_row(sessions[0])
print(result)`,
    "function decomposition",
    "Each function can be tested independently",
    "Only the file reader can be tested because the other functions do not print",
    "Every test still needs a real file because parse_row accepts a row",
    "Decomposition means each function has a single responsibility. parse_row only formats a row — it does not loop, accumulate, or print. This makes it independently testable and reusable across the program.",
    ["py.decomposition.helper_function", "py.single_responsibility.basic"]
  ),
  // Deprecated quiz — kept so old quiz attempt IDs still resolve
  checkpointQuiz(
    "quiz-python-functions",
    "lesson-python-functions",
    "Functions Checkpoint (Deprecated)",
    "defining functions",
    "Structure reusable code blocks using def, parameters, and return statement values.",
    "Rely on global variables and print results directly without returning data.",
    "Pass arguments directly into print statements without parameter naming.",
    "Functions define behavior. Parameters receive inputs. Return sends back results.",
    ["py.function.def", "py.parameter", "py.return", "py.print_vs_return"]
  )
];
