import type { Lesson, Quiz } from "@/domain/types";
import { proofLesson, codeReadingQuiz } from "./shared";

export const level0Lessons: Lesson[] = [
  proofLesson({
    id: "lesson-python-zero-files-folders",
    curriculum: {
      level: 0,
      sequence: 1,
      version: "1.1.0",
      lessonKind: "concept_only",
      teaches: ["tool.files.file", "tool.files.extension", "tool.files.path"],
      requires: [],
      usesButDoesNotTeach: ["py.print.literal"],
      visibleCodeConcepts: ["tool.files.file", "tool.files.extension", "tool.files.path"]
    },
    moduleId: "module-python-core",
    slug: "python-zero-files-folders",
    title: "Files, Folders, and Extensions",
    summary: "Make Python display a greeting. Then use the same trick to answer a question about a file.",
    bodyMarkdown: "In Practice, run print(\"Hello!\"). Python reads print as “show this”. The parentheses hold what to show. Matching quotes mark the text. Only Hello! appears. Add a second print line with a different greeting. Run again to see both messages, one per line.\n\nA line starting with # is a note for people. Python skips it. Run shows what your program does. In Code Lab, choose Run checks to compare your answer with the task.",
    estimatedMinutes: 5,
    difficulty: "foundation",
    skillIds: ["skill-python-basics"],
    quizId: "quiz-python-zero-files-folders",
    desktopTask: "Use print to show the letters after the last dot in main.py.",
    evidencePrompt: "Write the example filename and the text your code displayed.",
    language: "Python",
    tools: ["Files", "Folders", "Paths"],
    synopsis: "Your first program fits on one line. No installation or computer setup is needed here.",
    prerequisites: ["No coding experience needed.", "Find the Practice editor and the Run starter code button."],
    testingFocus: "The check reads one line from your program. For main.py, show only the letters after the dot.",
    objective: "Display a message and identify a Python file by its ending.",
    whyItMatters: "A message lets you see what your code did. A filename helps you find your code again.",
    coreConcept: "A file stores work, like a single document. A folder holds files. A path is the address of a file. The ending .py is a label called an extension. Changing a label never rewrites the contents.",
    workedExample: "print(\"Hello!\") displays Hello! In notes/plan.py, notes is the folder and plan.py is the file. The extension is .py. This exercise asks you to display only the letters py.",
    guidedExercise: "Change Hello! to a made-up name and run again. Then look at main.py. What letters follow the last dot? In Code Lab print only those letters.",
    missionConnection: "This helps you locate script files before executing them.",
    reflectionPrompt: "Which characters in print(\"Hi\") appear on the screen? Where would you look for a file called notes/plan.py?",
    practiceStarter: "# Predict what appears. Then run the line below.\nprint(\"Hello!\")",
    practiceExpected: "Hello!",
    practiceCheck: "Try a new greeting. Keep both quotes and parentheses. When you move to Code Lab, replace the greeting with the extension letters from main.py.",
    miniTitle: "Print the file ending",
    miniGoal: "Show just the letters after the last dot of main.py.",
    miniSteps: ["Find the last dot in main.py", "Put the letters after it between the two quotes in print(\"\")", "Run checks and compare the result with your prediction"],
    miniDeliverables: ["A working print line", "The file ending without the dot", "A second example using a message of your choice"],
    verifierCommand: "Run checks (the verifier compares your printed answer to the extension)",
    expectedEvidence: "A passing check where your own printed line identifies the extension.",
    projectConnection: "Sets the foundation for organizing files.",
    requiredCodeIncludes: [],
    requiredOutputIncludes: ["py"],
    runnerLanguage: "python",
    runnerStarterCode: "# This path holds a Python script: /workspace/project/main.py\n# Question: what is the EXTENSION of main.py?\n# Print just the extension letters on one line — no dot, no other text.\nprint(\"\")\n",
    runnerTestCode: "# Proof check: the verifier reads your script's own printed answer and\n# accepts only a line that is exactly the extension. This check prints\n# nothing itself, so the answer can only come from your code.",
    runnerExpectedExact: "py",
    commonMistakes: [
      "Including a dot when asked for letters only.",
      "Forgetting that directories (folders) are not files."
    ],
    customRepairs: {
      "Including a dot when asked for letters only.": "People often write .py. This exercise asks only for the letters. Remove the dot from your message.",
      "Forgetting that directories (folders) are not files.": "Folder names can have dots too. Look at the file after the last slash, then read the letters after its last dot."
    },
    practiceReps: [
      {
        tier: "transfer",
        starterCode: "# New context: your Study Tracker saves session data in /workspace/tracker/sessions.txt\n# Print just the extension of sessions.txt on one line.\nprint(\"\")",
        expectedOutput: "txt",
        checkYourAnswer: "Same idea, different file type: the extension is the letters after the last dot, so the line should be exactly txt."
      },
      {
        tier: "diagnose",
        starterCode: "# A classmate printed this answer for the main.py extension question:\n# .py\n# The check failed. Print a corrected answer on one line.\nprint(\"\")",
        expectedOutput: "py",
        checkYourAnswer: "The dot separates the name from its ending. The requested answer here is only the letters."
      }
    ],
    hiddenTests: [
      {
        id: "check-extension-hidden",
        name: "Check the printed extension",
        code: "# The learner's script is exec'd like an import before this check runs, so its\n# print output is already captured by the verifier. This hidden check prints\n# nothing itself; the learner's printed line must be exactly the extension.",
        expectedOutputExactLines: ["py"]
      }
    ]
  }),
  proofLesson({
    id: "lesson-python-zero-terminal",
    curriculum: {
      level: 0,
      sequence: 2,
      version: "1.1.0",
      lessonKind: "simulated_terminal",
      teaches: ["tool.terminal.command", "tool.terminal.prompt", "tool.terminal.stdout"],
      requires: ["tool.files.file"],
      usesButDoesNotTeach: ["py.print.literal"],
      visibleCodeConcepts: ["tool.terminal.command", "tool.terminal.prompt", "tool.terminal.stdout"]
    },
    moduleId: "module-python-core",
    slug: "python-zero-terminal",
    title: "The Terminal and Command Line",
    summary: "Distinguish commands from output in a terminal prompt.",
    bodyMarkdown: "Imagine a file called hello.py containing print(\"hello\"). A terminal lets you type instructions called commands. You see a prompt like $. You type python hello.py and press Enter. The program displays hello. This displayed text is called standard output, or stdout.",
    estimatedMinutes: 5,
    difficulty: "foundation",
    skillIds: ["skill-python-basics"],
    quizId: "quiz-python-zero-terminal",
    desktopTask: "Distinguish command input from standard output in a terminal.",
    evidencePrompt: "Write down the command you typed and the output you saw.",
    language: "Python",
    tools: ["Terminal", "Prompt", "CLI"],
    synopsis: "Learn which part of a terminal example you would type. This exercise runs inside ProofPath.",
    prerequisites: ["Recognize a Python filename.", "Change text between the quotes in print()."],
    testingFocus: "Print the command you would type. You do not need a separate terminal.",
    objective: "Tell the prompt, the command and the result apart.",
    whyItMatters: "When you follow instructions on a computer, you need to know which words to type.",
    coreConcept: "The prompt is already on screen. You type the command after it. The program produces the output.",
    workedExample: "$ python hello.py\nhello\n\nRead the first line in two parts. The $ is already there. You type python hello.py. The next line shows what the program printed.",
    guidedExercise: "Remove the prompt symbol and its space from the message. Here print displays your answer. On a computer you would type python hello.py directly into a terminal to run the file.",
    missionConnection: "This prepares you for writing CLI arguments.",
    reflectionPrompt: "The terminal shows $ python bell.py and then Ring! on another line. Which words would you type to run it again?",
    practiceStarter: "# Terminal example:\n# $ python hello.py\n# hello\n# Remove the prompt and its space from the message.\nprint(\"$ python hello.py\")",
    practiceExpected: "python hello.py",
    practiceCheck: "Your line should start with python and end with hello.py. The dollar sign belongs to the terminal.",
    miniTitle: "Identify the command",
    miniGoal: "Distinguish commands from output.",
    miniSteps: ["Find the text after the dollar sign", "Leave out the output on the next line", "Print the command as your answer"],
    miniDeliverables: ["One line showing the command", "A note identifying the output", "The prompt symbol you left out of the answer"],
    verifierCommand: "Run checks (the verifier compares your printed answer to the command)",
    expectedEvidence: "A passing check where your own printed line identifies the command.",
    projectConnection: "Prepares for terminal literacy.",
    requiredCodeIncludes: [],
    requiredOutputIncludes: ["python hello.py"],
    runnerLanguage: "python",
    runnerStarterCode: "# You want to run the script hello.py from the terminal.\n# Question: what command do you type (without the prompt symbol)?\n# Print the command on one line — the prompt symbol is not part of the command.\nprint(\"\")\n",
    runnerTestCode: "# Proof check: the verifier reads your script's own printed answer and\n# accepts only a line that is exactly the command. This check prints nothing\n# itself, so the answer can only come from your code.",
    runnerExpectedExact: "python hello.py",
    commonMistakes: [
      "Typing the prompt symbol ($) as part of the command text.",
      "Misspelling command words or mixing up order of flags."
    ],
    customRepairs: {
      "Typing the prompt symbol ($) as part of the command text.": "The prompt is printed by the terminal, not typed by you. If your line starts with $, remove it so the line is exactly: python hello.py",
      "Misspelling command words or mixing up order of flags.": "The program name comes first, then a space, then the script path: python hello.py"
    },
    practiceReps: [
      {
        tier: "transfer",
        starterCode: "# New context: your Study Tracker script is named tracker.py.\n# Print the command (without the prompt symbol) that runs it.\nprint(\"\")",
        expectedOutput: "python tracker.py",
        checkYourAnswer: "Same command shape, different script: python first, then the script path, so the line should be exactly python tracker.py."
      },
      {
        tier: "diagnose",
        starterCode: "# A classmate typed this at the terminal and got an error:\n# $ python hello.py\n# Print the corrected command on one line.\nprint(\"\")",
        expectedOutput: "python hello.py",
        checkYourAnswer: "The $ was already on screen as the prompt; typing it again makes the terminal look for a program named $."
      }
    ],
    hiddenTests: [
      {
        id: "check-command-hidden",
        name: "Check the printed command",
        code: "# The learner's script is exec'd like an import before this check runs, so its\n# print output is already captured by the verifier. This hidden check prints\n# nothing itself; the learner's printed line must be exactly the command.",
        expectedOutputExactLines: ["python hello.py"]
      }
    ]
  }),
  proofLesson({
    id: "lesson-python-zero-first-script",
    curriculum: {
      level: 0,
      sequence: 3,
      version: "1.0.0",
      lessonKind: "run_file",
      teaches: ["py.script.run", "py.print.literal"],
      requires: ["tool.terminal.command"],
      visibleCodeConcepts: ["py.script.run", "py.print.literal"]
    },
    moduleId: "module-python-core",
    slug: "python-zero-first-script",
    title: "Running Your First Script",
    summary: "Predict exactly what a script prints, repair a missing quote and write your own message.",
    bodyMarkdown: "A script is a file of instructions. Python reads its lines in order. In ProofPath, Run file starts the script. In a terminal, python first_run.py starts a script named first_run.py.",
    estimatedMinutes: 5,
    difficulty: "foundation",
    skillIds: ["skill-python-basics"],
    quizId: "quiz-python-zero-first-script",
    desktopTask: "Fill in the starter script's missing text and run it to print the literal string.",
    evidencePrompt: "Copy the exact output and explain why the quote marks disappear.",
    language: "Python",
    tools: ["Python CLI", "Script"],
    synopsis: "You are running your first script file.",
    prerequisites: ["Recognize the command that runs a Python file.", "Know where to read the displayed output."],
    testingFocus: "Check for one line containing exactly 'first run'.",
    commonMistakes: ["Leaving the string open", "Printing the quote marks too"],
    customRepairs: {
      "Leaving the string open": "Close the text with the same quote before the right parenthesis.",
      "Printing the quote marks too": "Use one pair of delimiters around the message without typing extra quotes inside."
    },
    objective: "Print one line of text without displaying the surrounding quotes.",
    whyItMatters: "Every python project runs scripts to perform work.",
    coreConcept: "Each print displays its message. With two print lines, the top message appears first.",
    workedExample: 'print("lake") displays lake. The quotes mark where the text begins and ends. They are not part of the message.',
    guidedExercise: "Change lake to a word of your choice in Practice. Then use the Code Lab starter and display the two lowercase words first run, with one space between them.",
    missionConnection: "Enables executing files from the command line.",
    reflectionPrompt: "If the code has two print lines, which message appears first? How would you swap them?",
    practiceStarter: '# Predict the exact letters that appear.\nprint("lake")',
    practiceExpected: "lake",
    practiceCheck: "The terminal should show lake. The quote marks surround the text in the program only.",
    miniTitle: "Run first script",
    miniGoal: "Print exactly first run on one line, in lowercase, without quotes.",
    miniSteps: ["Print 'first run'", "Save the script file carefully", "Rerun the script to verify the output"],
    miniDeliverables: ["Script printing 'first run'", "Rerun verification check output", "Understand standard output streams"],
    verifierCommand: "python first_run.py",
    expectedEvidence: "stdout showing 'first run' as the output from executing the first_run.py script.",
    projectConnection: "The baseline for running scripts.",
    requiredCodeIncludes: ["print"],
    requiredOutputIncludes: ["first run"],
    runnerLanguage: "python",
    runnerExpectedExact: "first run",
    runnerStarterCode: "# Print exactly: first run\nprint(\"\")\n",
    runnerTestCode: "# Proof check: the verifier reads your script's own printed output and\n# looks for the phrase 'first run'. This check prints nothing itself, so the\n# phrase can only come from your code.",
    practiceReps: [
      {
        tier: "transfer",
        starterCode: "# New context: the Study Tracker greets the learner when it starts.\n# Print the greeting welcome back on one line.\nprint(\"\")",
        expectedOutput: "welcome back",
        checkYourAnswer: "Same print-a-literal skill, different message: the text between the quotes is exactly what appears on screen."
      }
    ],
    hiddenTests: [
      {
        id: "check-first-run-hidden",
        name: "Check first run output exists",
        code: "# The learner's script is exec'd like an import before this check runs, so its\n# print output is already captured by the verifier. This hidden check prints\n# nothing itself, so it fails unless the learner's own code printed the phrase.",
        expectedOutputExact: "first run",
        expectedOutputIncludes: ["first run"]
      }
    ]
  }),
  proofLesson({
    id: "lesson-python-zero-change-rerun",
    curriculum: {
      level: 0,
      sequence: 4,
      version: "1.0.0",
      lessonKind: "run_file",
      teaches: ["tool.feedback_loop.rerun"],
      requires: ["py.script.run", "py.print.literal"],
      visibleCodeConcepts: ["tool.feedback_loop.rerun"]
    },
    moduleId: "module-python-core",
    slug: "python-zero-change-rerun",
    title: "The Change-and-Rerun Loop",
    summary: "Change one line, then check what actually changed on the screen.",
    bodyMarkdown: "Run the starter once and read the message. Edit just the words between the quotes. Predict the next output before running again. In ProofPath the Run button uses the text in your editor. On a desktop, save the file before you run it from a terminal.",
    estimatedMinutes: 5,
    difficulty: "foundation",
    skillIds: ["skill-python-basics"],
    quizId: "quiz-python-zero-change-rerun",
    desktopTask: "Modify an existing script, save, and rerun.",
    evidencePrompt: "Provide the before and after output of your script rerun.",
    language: "Python",
    tools: ["Text editor", "CLI"],
    synopsis: "You are practicing the fundamental development loop.",
    prerequisites: ["Running script from previous lesson.", "Understanding standard output streams."],
    testingFocus: "You will test that stdout is updated to 'rerun success'.",
    objective: "Change a message and confirm the next run shows the new text.",
    whyItMatters: "A small change is easy to check. Run again to see how it changed the output.",
    coreConcept: "Making changes requires saving and executing again to see updates.",
    workedExample: "print(\"Gate 1\")\n# First run shows Gate 1.\n# Change just 1 to 2 and run again. What will you see?",
    guidedExercise: "Change the printed string to 'rerun success'.",
    missionConnection: "Builds the foundational edit loop.",
    reflectionPrompt: "If you see the old greeting after an edit, which file and run would you check first?",
    practiceStarter: "# Change the greeting to rerun success.\nprint(\"hello\")",
    practiceExpected: "rerun success",
    practiceCheck: "Check the spelling in the quotes. Run the edited line again. In a desktop editor, save the file before running it.",
    miniTitle: "Change and rerun",
    miniGoal: "Change hello to rerun success and run the program again.",
    miniSteps: ["Print 'rerun success'", "Save the modified script file", "Rerun the script to verify the output"],
    miniDeliverables: ["Script printing 'rerun success'", "Rerun verification check output", "Understanding file save and run cycle"],
    verifierCommand: "python rerun.py",
    expectedEvidence: "stdout showing 'rerun success' as verified by the change-and-rerun loop test run.",
    projectConnection: "The standard workflow for checking edits.",
    requiredCodeIncludes: ["print"],
    requiredOutputIncludes: ["rerun success"],
    runnerExpectedExact: "rerun success",
    runnerLanguage: "python",
    runnerStarterCode: "# Change the printed string to: rerun success\nprint(\"hello\")",
    runnerTestCode: "# Proof check: the verifier reads your script's own printed output and\n# looks for the phrase 'rerun success'. This check prints nothing itself, so\n# the phrase can only come from your edited code.",
    practiceReps: [
      {
        tier: "transfer",
        starterCode: "# The Study Tracker should confirm each save.\n# Edit the printed message to: sessions saved\n# Save, then run again and compare the output.\nprint(\"hello\")",
        expectedOutput: "sessions saved",
        checkYourAnswer: "In this editor, run again after changing the message. On a desktop, also save the file before running it in a terminal."
      }
    ],
    hiddenTests: [
      {
        id: "check-rerun-hidden",
        name: "Check rerun success is present",
        code: "# The learner's script is exec'd like an import before this check runs, so its\n# print output is already captured by the verifier. This hidden check prints\n# nothing itself, so it fails unless the learner's edited code printed the phrase.",
        expectedOutputIncludes: ["rerun success"]
      }
    ]
  }),
  proofLesson({
    id: "lesson-python-zero-first-error",
    curriculum: {
      level: 0,
      sequence: 5,
      version: "1.0.0",
      lessonKind: "run_file",
      intentionalFailure: true,
      teaches: ["debug.syntax_error.basic", "debug.line_number.basic", "stderr.basic"],
      requires: ["py.print.literal", "tool.feedback_loop.rerun"],
      visibleCodeConcepts: ["debug.syntax_error.basic", "debug.line_number.basic", "stderr.basic"]
    },
    moduleId: "module-python-core",
    slug: "python-zero-first-error",
    title: "Your First Syntax Error",
    summary: "Use an error message to find and fix an unfinished line.",
    bodyMarkdown: "The starter is broken on purpose. Run it once. A SyntaxError means Python could not read an instruction. The error message, often shown under stderr, is a clue. Find the line number and check where each pair of quotes or parentheses closes. A line beginning with # still counts as a line.",
    estimatedMinutes: 5,
    difficulty: "foundation",
    skillIds: ["skill-python-basics"],
    quizId: "quiz-python-zero-first-error",
    desktopTask: "Locate and resolve a syntax error in a script.",
    evidencePrompt: "Provide before and after transcripts of syntax error resolution.",
    language: "Python",
    tools: ["Traceback", "Stderr"],
    synopsis: "You are learning to read syntax errors.",
    prerequisites: ["Running and editing files from previous lesson.", "Be familiar with saving files in editor."],
    testingFocus: "You will test that the syntax error is resolved and stdout is clean.",
    objective: "Find the unfinished message and fix it with one character.",
    whyItMatters: "An error gives you a clue about where to look. The problem might start earlier than the line Python points to.",
    coreConcept: "Python needs matching quotes. A SyntaxError means it could not read an instruction. Look at the indicated line and the one above it.",
    workedExample: "# Broken line: print(\"Start)\n# The opening quote has no partner.\n# Put the missing quote after the t.\nprint(\"Start\")",
    guidedExercise: "Read the message before changing anything. Find the opening quote and point to where its partner belongs. Make that single edit, then run again.",
    missionConnection: "Builds debugging confidence.",
    reflectionPrompt: "How does the line number help in tracebacks?",
    practiceStarter: "# First run the line and read the error. Then close the quote.\nprint(\"fixed syntax)",
    practiceExpected: "fixed syntax",
    practiceCheck: "You should see fixed syntax by itself. If the error remains, check that the two quotes match and that the closing parenthesis is outside them.",
    miniTitle: "Fix syntax error",
    miniGoal: "Close the unfinished message so the program prints fixed syntax.",
    miniSteps: ["Locate line with SyntaxError", "Fix unclosed string in print", "Rerun the script to verify the output"],
    miniDeliverables: ["Script printing 'fixed syntax' without errors", "Rerun verification check output", "Understand SyntaxError traceback details"],
    verifierCommand: "python error.py",
    expectedEvidence: "stdout showing 'fixed syntax' without syntax warnings or traceback errors.",
    projectConnection: "First introduction to reading tracebacks.",
    requiredCodeIncludes: ["print"],
    requiredOutputIncludes: ["fixed syntax"],
    runnerExpectedExact: "fixed syntax",
    runnerLanguage: "python",
    runnerStarterCode: "# Fix error by closing the quotes\nprint(\"fixed syntax)",
    runnerTestCode: "# Proof check: the verifier reads your script's own printed output and\n# looks for the phrase 'fixed syntax'. This check prints nothing itself, and\n# it only runs once the syntax error is gone.",
    practiceReps: [
      {
        tier: "transfer",
        starterCode: "# New context: the Study Tracker prints a status line, but this one has\n# the same kind of syntax error you just fixed.\n# Read the error, fix the quote, and make it print: sessions saved\nprint(\"sessions saved)",
        expectedOutput: "sessions saved",
        checkYourAnswer: "Same diagnosis in a new file: the traceback names the line; every opening quote needs a closing quote."
      }
    ],
    hiddenTests: [
      {
        id: "check-fixed-syntax-hidden",
        name: "Check syntax error is fixed",
        code: "# The learner's script is exec'd like an import before this check runs. While\n# the quote is still unclosed the file cannot even run, and after the fix this\n# hidden check prints nothing itself, so the phrase must come from the learner's code.",
        expectedOutputIncludes: ["fixed syntax"]
      }
    ]
  })
];

// Enrich Level 0 lessons with depth contracts
level0Lessons[0].depth = {
  primaryConceptId: "tool.files.file",
  secondaryConceptIds: ["tool.files.extension", "tool.files.path"],
  maxNewConcepts: 3,
  conceptCapsules: [
    {
      conceptId: "tool.files.file",
      definition: "A file is a named container on a computer that stores data or program code.",
      mentalModel: "Think of a file as a physical document inside a folder that you can read, write, or run.",
      syntaxShape: "filename.extension",
      tinyExample: "main.py",
      commonMistake: "Forgetting that directories (folders) are not files.",
      repairHint: "Ensure the path points to a file, not a parent directory folder.",
      usedIn: ["learn", "practice", "code_lab"]
    },
    {
      conceptId: "tool.files.extension",
      definition: "The ending of a filename, such as .py. It suggests what kind of file this is.",
      mentalModel: "Think of the extension as a label that tells the computer which software should open and run the file.",
      syntaxShape: ".py, .txt, .csv",
      tinyExample: "py",
      commonMistake: "Including a dot when asked for letters only.",
      repairHint: "Specify 'py' instead of '.py'.",
      usedIn: ["learn", "practice", "code_lab"]
    },
    {
      conceptId: "tool.files.path",
      definition: "A string describing the route or address of a file or folder in a computer directory hierarchy.",
      mentalModel: "Think of a file path as a mailing address showing every street (folder) name to reach the house (file).",
      syntaxShape: "/folder/subfolder/file.extension",
      tinyExample: "/workspace/project/main.py",
      commonMistake: "Confusing relative path references with absolute paths.",
      repairHint: "Verify the start folder of the path match your project workspace.",
      usedIn: ["learn", "practice"]
    }
  ],
  codeWalkthrough: [
    {
      id: "w-files-greeting",
      label: "Display a message",
      codeFragment: 'print("Hello!")',
      conceptIds: ["py.print.literal"],
      explanation: "The words between the quotes are the text you will see.",
      learnerShouldBeAbleToSay: "Changing the text changes the greeting."
    },
    {
      id: "w-files-1",
      label: "File Path structure",
      codeFragment: "/workspace/project/main.py",
      conceptIds: ["tool.files.path"],
      explanation: "This is a full path showing the workspace, project folder, and filename.",
      learnerShouldBeAbleToSay: "This path locates main.py inside the workspace folders"
    }
  ],
  guidedEdits: [
    {
      id: "g-files-greeting",
      instruction: "Change Hello! to Hi. Leave the quotes and parentheses in place. Run the code again.",
      conceptIds: ["py.print.literal"],
      targetCodeFragment: 'print("Hello!")',
      expectedObservation: "Hi appears on the screen.",
      wrongTurnHint: 'Check that the line reads print("Hi").'
    }
  ],
  errorClinic: [
    {
      id: "e-files-greeting",
      conceptIds: ["py.print.literal"],
      brokenExample: 'print("Hello!)',
      symptom: "Python reports a SyntaxError instead of showing a greeting.",
      likelyCause: "The message begins with a quote but has no closing quote.",
      fixStrategy: "Place a second quote between the exclamation mark and the closing parenthesis."
    }
  ],
  codeLabBridge: {
    story: "Identify the extension from the path '/workspace/project/main.py'.",
    usesConcepts: ["tool.files.extension"],
    learnerOwns: ["the text between the quotes"],
    checkerOwns: ["check-extension-hidden"],
    runExpectation: "py"
  },
  understandingProofPrompt: "Explain the difference between a filename, a directory folder, and a path.",
  exitTicket: [
    "I can identify file extensions in paths.",
    "I know Python script files end in the .py suffix."
  ]
};

level0Lessons[1].depth = {
  primaryConceptId: "tool.terminal.command",
  secondaryConceptIds: ["tool.terminal.prompt", "tool.terminal.stdout"],
  maxNewConcepts: 3,
  conceptCapsules: [
    {
      conceptId: "tool.terminal.prompt",
      definition: "A visual symbol (like $ or >) indicating the command line is ready for text input.",
      mentalModel: "Think of the prompt as a blinking green light at a traffic stop, waiting for you to go.",
      syntaxShape: "$ or >",
      tinyExample: "$",
      commonMistake: "Typing the prompt symbol ($) as part of the command text.",
      repairHint: "Omit the $ or > symbol when copying commands to run.",
      usedIn: ["learn", "practice"]
    },
    {
      conceptId: "tool.terminal.command",
      definition: "An instruction you type at the prompt.",
      mentalModel: "The first word names the tool. The next word here names the file.",
      syntaxShape: "program_name arguments",
      tinyExample: "python hello.py",
      commonMistake: "Misspelling command words or mixing up order of flags.",
      repairHint: "Write python first, then a space, then the correct path of the script file.",
      usedIn: ["learn", "practice", "code_lab"]
    },
    {
      conceptId: "tool.terminal.stdout",
      definition: "The usual place where a program sends messages such as a greeting.",
      mentalModel: "Think of stdout as a printer output tray showing you the text results of your program.",
      syntaxShape: "stdout text",
      tinyExample: "hello",
      commonMistake: "Mistaking error details (stderr) for standard program output.",
      repairHint: "Look for the message the program was supposed to print.",
      usedIn: ["learn", "practice"]
    }
  ],
  codeWalkthrough: [
    {
      id: "w-term-1",
      label: "Run script command",
      codeFragment: "python hello.py",
      conceptIds: ["tool.terminal.command"],
      explanation: "Runs hello.py script using python command.",
      learnerShouldBeAbleToSay: "python runs hello.py script"
    }
  ],
  guidedEdits: [
    {
      id: "g-term-command",
      instruction: "Remove the dollar sign and following space inside the quotes.",
      targetCodeFragment: 'print("$ python hello.py")',
      conceptIds: ["tool.terminal.command"],
      expectedObservation: "The displayed command starts with python.",
      wrongTurnHint: "Keep the space between python and hello.py."
    }
  ],
  errorClinic: [
    {
      id: "e-term-output",
      conceptIds: ["tool.terminal.stdout"],
      brokenExample: 'print("hello")',
      symptom: "The line shows what the program displayed.",
      likelyCause: "You copied the result on the second line.",
      fixStrategy: "Read the first line again. Copy the command after the prompt."
    }
  ],
  codeLabBridge: {
    story: "Identify the command to run hello.py.",
    usesConcepts: ["tool.terminal.command"],
    learnerOwns: ["the command text"],
    checkerOwns: ["the check comparing the command"],
    runExpectation: "python hello.py"
  },
  understandingProofPrompt: "Explain the difference between a prompt symbol, a command, and stdout output.",
  exitTicket: [
    "I can write simple CLI commands.",
    "I know how to distinguish prompt characters from actual commands."
  ]
};

level0Lessons[2].depth = {
  primaryConceptId: "py.script.run",
  secondaryConceptIds: ["py.print.literal"],
  maxNewConcepts: 2,
  conceptCapsules: [
    {
      conceptId: "py.script.run",
      definition: "Calling the python runner to parse and execute all code lines stored in a script file.",
      mentalModel: "Think of running a script as playing a music tape from start to finish.",
      syntaxShape: "python script_path.py",
      tinyExample: "python first_run.py",
      commonMistake: "Running python command without specifying any filename.",
      repairHint: "Always append the target script path after the python executable name.",
      usedIn: ["learn", "practice"]
    },
    {
      conceptId: "py.print.literal",
      definition: "A function that prints text or number values directly to standard output.",
      mentalModel: "Think of print() as writing on a billboard for everyone to read.",
      syntaxShape: 'print("your message")',
      tinyExample: 'print("first run")',
      commonMistake: "Forgetting quotes around text literals inside print.",
      repairHint: "Enclose string messages in matching double or single quotes.",
      usedIn: ["learn", "practice", "code_lab"]
    }
  ],
  codeWalkthrough: [
    {
      id: "w-first-script-1",
      label: "Print literal string",
      codeFragment: 'print("first run")',
      conceptIds: ["py.print.literal"],
      explanation: "Prints the literal string first run to the console.",
      learnerShouldBeAbleToSay: "This prints first run without declaring variables"
    }
  ],
  guidedEdits: [
    {
      id: "g-run-1",
      instruction: "In Practice, change lake to hello inside the quotes. Predict the letters you will see.",
      conceptIds: ["py.print.literal"],
      targetCodeFragment: 'print("lake")',
      expectedObservation: "The terminal prints hello when run.",
      wrongTurnHint: "Ensure the letters hello are typed inside double quotes."
    }
  ],
  errorClinic: [
    {
      id: "e-run-1",
      conceptIds: ["py.print.literal"],
      brokenExample: 'print(first run)',
      symptom: "SyntaxError: invalid syntax",
      likelyCause: "Forgetting to wrap text literals in quote marks.",
      fixStrategy: "Add double quotes around the text: print(\"first run\")."
    }
  ],
  codeLabBridge: {
    story: "Fill in the missing string between the quotes so the print statement outputs the text literal 'first run'.",
    usesConcepts: ["py.print.literal"],
    learnerOwns: ["the string between the quotes"],
    checkerOwns: ["check-first-run"],
    runExpectation: "first run"
  },
  understandingProofPrompt: "What do the quotes tell Python, and which characters appear in the output?",
  exitTicket: [
    "I can print literal values to standard output.",
    "I can execute python scripts from the terminal."
  ]
};

level0Lessons[3].depth = {
  primaryConceptId: "tool.feedback_loop.rerun",
  secondaryConceptIds: [],
  maxNewConcepts: 1,
  conceptCapsules: [
    {
      conceptId: "tool.feedback_loop.rerun",
      definition: "The feedback cycle of editing a file, saving it, executing it, and observing stdout/stderr.",
      mentalModel: "Think of this loop like tuning an instrument: make a small adjustment, play a note, listen, and repeat.",
      syntaxShape: "edit -> save -> run -> inspect",
      tinyExample: "save rerun.py -> run python rerun.py",
      commonMistake: "Rerunning the command without saving changes in the editor first.",
      repairHint: "Always use save (Ctrl+S or file menu) before running the file in the terminal.",
      usedIn: ["learn", "practice", "code_lab"]
    }
  ],
  codeWalkthrough: [
    {
      id: "w-rerun-1",
      label: "Print rerun success literal",
      codeFragment: 'print("rerun success")',
      conceptIds: ["tool.feedback_loop.rerun"],
      explanation: "Prints the new text literal rerun success after saving changes.",
      learnerShouldBeAbleToSay: "This prints rerun success to show the script was updated"
    }
  ],
  guidedEdits: [
    {
      id: "g-rerun-1",
      instruction: "Change output to 'success again' and run.",
      conceptIds: ["tool.feedback_loop.rerun"],
      targetCodeFragment: 'print("rerun success")',
      expectedObservation: "The output updates to success again.",
      wrongTurnHint: "Verify your text editor shows the file as saved."
    }
  ],
  errorClinic: [
    {
      id: "e-rerun-1",
      conceptIds: ["tool.feedback_loop.rerun"],
      brokenExample: '# print("rerun success")',
      symptom: "The terminal prints nothing or old text.",
      likelyCause: "Commenting out the print statement.",
      fixStrategy: "Uncomment print(\"rerun success\")."
    }
  ],
  codeLabBridge: {
    story: "Change the printed output to rerun success.",
    usesConcepts: ["tool.feedback_loop.rerun"],
    learnerOwns: ["print"],
    checkerOwns: ["check-rerun-success"],
    runExpectation: "rerun success"
  },
  understandingProofPrompt: "In a desktop editor, how could you see whether the terminal ran the file you just changed?",
  exitTicket: [
    "I understand the edit-save-run cycle.",
    "I know how to confirm changes are saved before rerunning."
  ]
};

level0Lessons[4].depth = {
  primaryConceptId: "debug.syntax_error.basic",
  secondaryConceptIds: ["debug.line_number.basic", "stderr.basic"],
  maxNewConcepts: 3,
  conceptCapsules: [
    {
      conceptId: "debug.syntax_error.basic",
      definition: "An error raised when code violates the grammar rules of the Python language.",
      mentalModel: "Think of a syntax error as a grammatical typo that makes a sentence unreadable to the reader.",
      syntaxShape: "SyntaxError: message",
      tinyExample: 'print("hello)',
      commonMistake: "Panicking instead of reading the error message detail.",
      repairHint: "Look for mismatched quotes, missing colons, or unclosed brackets.",
      usedIn: ["learn", "practice", "code_lab"]
    },
    {
      conceptId: "debug.line_number.basic",
      definition: "The exact line number indicated by the error reporter pointing to where parsing failed.",
      mentalModel: "Think of the line number as a book citation pointing to the exact page and paragraph containing the typo.",
      syntaxShape: "File 'name.py', line number",
      tinyExample: "line 2",
      commonMistake: "Editing line 3 or 4 when the error indicator reports line 2.",
      repairHint: "Go directly to the reported line number and examine the syntax around it.",
      usedIn: ["learn", "practice"]
    },
    {
      conceptId: "stderr.basic",
      definition: "The standard error stream, called stderr, carries error messages. Ordinary printed results go to standard output, called stdout.",
      mentalModel: "Think of stderr as a red warning light flashing on the dashboard separate from normal gauges.",
      syntaxShape: "stderr details",
      tinyExample: "Traceback (most recent call last):",
      commonMistake: "Ignoring the stderr stream because it looks complicated.",
      repairHint: "Look at the traceback printout to see why execution failed.",
      usedIn: ["learn", "practice"]
    }
  ],
  codeWalkthrough: [
    {
      id: "w-err-1",
      label: "Print syntax literal",
      codeFragment: 'print("fixed syntax")',
      conceptIds: ["debug.syntax_error.basic"],
      explanation: "Prints the fixed syntax text literal after quotes are closed.",
      learnerShouldBeAbleToSay: "This prints fixed syntax once quotes are matched"
    }
  ],
  guidedEdits: [
    {
      id: "g-err-1",
      instruction: "Add a closing double quote.",
      conceptIds: ["debug.syntax_error.basic"],
      targetCodeFragment: 'print("fixed syntax)',
      expectedObservation: "The script runs without error.",
      wrongTurnHint: "Make sure you use double quotes."
    }
  ],
  errorClinic: [
    {
      id: "e-err-1",
      conceptIds: ["debug.syntax_error.basic"],
      brokenExample: 'print("fixed syntax)',
      symptom: "SyntaxError: unterminated string literal",
      likelyCause: "Forgetting to close the string quote.",
      fixStrategy: "Add a double quote right before the closing parenthesis."
    }
  ],
  codeLabBridge: {
    story: "Fix the syntax error by closing the string quote.",
    usesConcepts: ["debug.syntax_error.basic"],
    learnerOwns: ["print"],
    checkerOwns: ["check-fixed-syntax"],
    runExpectation: "fixed syntax"
  },
  understandingProofPrompt: "How do you locate the exact line where a SyntaxError occurred using a traceback?",
  exitTicket: [
    "I can find error line numbers in Python tracebacks.",
    "I know how to resolve mismatched quote errors."
  ]
};

export const level0Quizzes: Quiz[] = [
  codeReadingQuiz(
    "quiz-python-zero-files-folders",
    "lesson-python-zero-files-folders",
    "Files and Paths Checkpoint",
    "/workspace/project/main.py",
    "file paths and extensions",
    "The .py extension identifies this as a Python script file",
    "The extension identifies the folder that holds this file",
    "The last folder in the path tells Python which interpreter to run",
    "The .py extension tells the operating system this is a Python script, and the path /workspace/project/main.py shows exactly where it lives in the folder tree.",
    ["tool.files.file", "tool.files.extension", "tool.files.path"]
  ),
  codeReadingQuiz(
    "quiz-python-zero-terminal",
    "lesson-python-zero-terminal",
    "Terminal Checkpoint",
    "$ python hello.py",
    "terminal commands",
    'The command is "python hello.py" — the $ is just the prompt symbol',
    "Enter hello.py first and pass python as the script argument",
    "Type the dollar sign before python to tell the shell where the command starts",
    'The $ prompt symbol waits for input. Only "python hello.py" is the command. Typing $ would cause an error.',
    ["tool.terminal.command", "tool.terminal.prompt", "tool.terminal.stdout"]
  ),
  codeReadingQuiz(
    "quiz-python-zero-first-script",
    "lesson-python-zero-first-script",
    "Running Scripts Checkpoint",
    'print("first run")',
    "running Python scripts",
    'It prints the text "first run" to standard output',
    "It names the script first run and waits for a second instruction",
    "It includes both quotation marks in the output because they delimit the text",
    "print() writes its argument to stdout. This is how a script produces visible output.",
    ["py.script.run", "py.print.literal"]
  ),
  codeReadingQuiz(
    "quiz-python-zero-change-rerun",
    "lesson-python-zero-change-rerun",
    "Rerun Loop Checkpoint",
    'print("rerun success")',
    "the edit-save-run cycle",
    "You must save the file before rerunning, or the old version still runs",
    "Once the editor shows your changes, the terminal reads the open tab on each run",
    "Saving sends the new text straight to the existing terminal session",
    "Python runs whatever is in the file on disk. If you edit but don't save (Ctrl+S), the old code runs again.",
    ["tool.feedback_loop.rerun"]
  ),
  codeReadingQuiz(
    "quiz-python-zero-first-error",
    "lesson-python-zero-first-error",
    "First Syntax Error Checkpoint",
    'print("fixed syntax)',
    "reading syntax errors",
    "It causes a SyntaxError because the closing quote is missing",
    'It prints "fixed syntax" correctly because Python auto-fixes missing quotes',
    'It causes a NameError because "syntax" is undefined',
    "Every opening quote needs a matching closing quote. Without it, Python cannot find where the string ends.",
    ["debug.syntax_error.basic", "debug.line_number.basic", "stderr.basic"]
  )
];
