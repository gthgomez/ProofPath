/** Original application and error-diagnosis questions. Version IDs in shared.ts
 * whenever the prompt, response mapping or meaning changes. */
type Scenario = [prompt: string, answer: string, distractor: string, alternative: string, explanation: string];

export const transferQuestions: Record<string, Scenario[]> = {
  "quiz-python-zero-files-folders": [
    [
      "Which file in reports.v2/plan.py is the script?",
      "plan.py",
      "reports.v2",
      "reports.v2/plan",
      "A slash separates path components. The last component includes the file name and its extension."
    ],
    [
      "A browser saves demo.py.txt. What is its final extension?",
      ".txt",
      ".py",
      ".py.txt",
      "Read from the final dot. The earlier .py is part of the name."
    ],
  ],
  "quiz-python-zero-terminal": [
    [
      "The prompt is $. Which command runs report.py in this directory?",
      "python report.py",
      "$ python report.py",
      "print(report.py)",
      "The shell supplies the prompt. Python receives the script path as an argument."
    ],
    [
      "After $ python hello.py you see Hello and a new $. What should you copy to repeat the run?",
      "python hello.py",
      "Hello",
      "python Hello",
      "Hello is output. Repeat the command that produced it."
    ],
  ],
  "quiz-python-zero-first-script": [
    [
      "What appears on screen after print(\"lake\")?",
      "lake",
      "\"lake\"",
      "print(\"lake\")",
      "The quotes mark the edges of a string. Only the four letters inside reach the terminal."
    ],
    [
      "Which line prints go! exactly?",
      "print(\"go!\")",
      "print(\"go\")!",
      "print(\"go!')",
      "Put punctuation inside the matching quotes. An exclamation mark after the call is invalid here."
    ],
    [
      "Run print(\"sun\") followed by print(\"rain\"). What appears?",
      "sun then rain on separate lines",
      "sunrain on one line",
      "rain then sun on separate lines",
      "Each call starts after the previous call finishes. print ends each message with a newline."
    ],
  ],
  "quiz-python-zero-change-rerun": [
    [
      "You saved \"blue\" but the terminal still shows an earlier \"red\". What reveals the new result?",
      "Run the saved file again",
      "Save again without running",
      "Scroll to the earlier command",
      "Saving changes the file. It does not replace previously printed text."
    ],
    [
      "You saved src/day.py and ran python day.py from the project root. Which change targets your edit?",
      "Run python src/day.py",
      "Rename src to day",
      "Clear the terminal first",
      "A matching filename in another folder can run perfectly while ignoring your edits."
    ],
  ],
  "quiz-python-zero-first-error": [
    [
      "Which line has a matching closing quote and closing parenthesis?",
      "print(\"map\")",
      "print(\"map)",
      "print(\"map\") )",
      "The quoted word ends before the call closes. The second closing parenthesis would have no matching opener."
    ],
    [
      "The first line prints A. Line two has an unterminated string. What does running this file print before the syntax error?",
      "Neither message",
      "Only A",
      "A and the incomplete string",
      "Python parses the whole script before running its first statement."
    ],
  ],
  "quiz-python-literals": [
    [
      "Which value represents a line of text?",
      "\"42\"",
      "42",
      "False",
      "Quotes make numeric characters a string, even when the text looks like a count."
    ],
    [
      "Which expression has Boolean type?",
      "False",
      "\"False\"",
      "0",
      "A zero can behave as false in a condition while remaining an integer."
    ],
  ],
  "quiz-python-assignment": [
    [
      "After a = 3, b = a, a = 8, what is b?",
      "3",
      "8",
      "a",
      "The assignment to b binds the current value. Reassigning a does not change b."
    ],
    [
      "How do you store the label \"open\" in state?",
      "state = \"open\"",
      "\"open\" = state",
      "state == \"open\"",
      "Assignment places the receiving name on the left. A comparison only asks a question."
    ],
  ],
  "quiz-python-print-values": [
    [
      "With town = \"Lima\", what does print(\"town\") display?",
      "town",
      "Lima",
      "\"Lima\"",
      "Quotes make town literal text. Remove them to look up the value of the name."
    ],
    [
      "You assigned fruit = \"pear\". Which line shows pear using that name?",
      "print(fruit)",
      "print(\"fruit\")",
      "fruit = print",
      "A bare name supplies its value. Assignment by itself produces no output."
    ],
  ],
  "quiz-python-numbers": [
    [
      "With a = 14 and b = 6, which expression gives the remaining minutes after using b?",
      "a - b",
      "b - a",
      "a + b",
      "Subtract the amount used from the starting balance. Reversing the operands changes the sign."
    ],
    [
      "What does print(2 + 3 * 4) display?",
      "14",
      "20",
      "24",
      "Multiplication groups first. Parentheses around 2 + 3 would change the result."
    ],
  ],
  "quiz-python-strings": [
    [
      "What does \"  Red Pen  \".strip().lower() return?",
      "red pen",
      "redpen",
      "Red Pen",
      "strip removes outer whitespace. lower changes case while keeping the internal space."
    ],
    [
      "Why does name.strip() leave the original name unchanged?",
      "It returns a new string",
      "It only removes tabs",
      "It modifies the next print call",
      "Capture the returned text with name = name.strip() before using it."
    ],
  ],
  "quiz-python-fstrings": [
    [
      "With n = 4, what does print(\"items {n}\") display?",
      "items {n}",
      "items 4",
      "items n",
      "Without the f prefix, braces are ordinary characters."
    ],
    [
      "With city = \"Oslo\", which expression builds Oslo! from the variable?",
      "f\"{city}!\"",
      "f\"city!\"",
      "\"{city}!\"",
      "An f-string evaluates expressions only inside braces. The exclamation mark belongs outside them."
    ],
  ],
  "quiz-python-lists": [
    [
      "For colors = [\"red\", \"blue\", \"gold\"], which access returns gold?",
      "colors[2]",
      "colors[3]",
      "colors[1]",
      "Counting starts at zero. Index three would reach past the end."
    ],
    [
      "A list contains exactly one item. What happens when you request index 1?",
      "IndexError",
      "You get the first element",
      "You get an empty list",
      "The sole valid nonnegative index is zero. A missing element differs from an empty result."
    ],
  ],
  "quiz-python-dicts": [
    [
      "With row = {\"city\": \"Bath\"}, how do you read Bath?",
      "row[\"city\"]",
      "row[\"Bath\"]",
      "row[0]",
      "Lookup uses the stored key. The value is not an alternate key."
    ],
    [
      "What happens if row has only the key \"minutes\" and you read row[\"minute\"]?",
      "KeyError",
      "A value of zero",
      "A partial match on minutes",
      "Keys must match exactly. A singular spelling requests a different entry."
    ],
  ],
  "quiz-python-list-of-dicts": [
    [
      "For rows = [{\"n\": 6}, {\"n\": 4}], what is rows[1][\"n\"]?",
      "4",
      "6",
      "{\"n\": 4}",
      "The index chooses a dictionary, then its key selects the number."
    ],
    [
      "Which expression gets the first record's title from books?",
      "books[0][\"title\"]",
      "books[\"title\"][0]",
      "books[1][\"title\"]",
      "Select an item from the list before applying the dictionary key."
    ],
  ],
  "quiz-python-decisions": [
    [
      "At exactly 12 units, which condition includes the lower limit of 12?",
      "units >= 12",
      "units > 12",
      "units < 12",
      "Greater than alone excludes equality. Check the boundary itself."
    ],
    [
      "A branch runs for score < 60. Which value just misses that branch?",
      "60",
      "59",
      "0",
      "At 60 the strict comparison is false, so execution goes to the alternative."
    ],
  ],
  "quiz-python-loops": [
    [
      "A loop starts at total = 0 and adds each price in [5, 2, 4]. What is the final total?",
      "11",
      "4",
      "3",
      "Accumulation retains earlier prices. Four is only the final price and three is the count."
    ],
    [
      "Where should print(total) go to display only the final sum?",
      "After the loop, aligned with for",
      "Inside the loop after addition",
      "Before the first iteration",
      "The loop body runs once per item. Dedenting waits until all additions finish."
    ],
  ],
  "quiz-python-foundation-capstone": [
    [
      "Durations are 30, 5 and 40. Count values of at least 30 while summing all minutes. What do you get?",
      "75 minutes and 2 qualifying records",
      "70 minutes and 2 qualifying records",
      "75 minutes and 1 qualifying record",
      "Five contributes to the total even though it fails the duration condition. Thirty meets the limit."
    ],
    [
      "Which empty-input result follows from initializing both counters to zero before iteration?",
      "Both counters remain zero",
      "The count starts at one",
      "Both counters become undefined",
      "An empty loop never enters the body. The initial values are the entire result."
    ],
  ],
  "quiz-python-strings-cleanup": [
    [
      "What slug results from \"  Ice Tea  \" after strip, lower and replacement of spaces with hyphens?",
      "ice-tea",
      "--ice-tea--",
      "Ice-Tea",
      "Trimming before replacement prevents outer spaces from turning into hyphens."
    ],
    [
      "Why does \"ice  tea\".replace(\" \", \"-\") give two hyphens?",
      "Each space is replaced independently",
      "The first hyphen is a prefix",
      "replace repeats the final character",
      "The two adjacent spaces each match. Collapsing whitespace is a separate step."
    ],
  ],
  "quiz-python-module-guard": [
    [
      "Which name does a file normally see in __name__ when run directly?",
      "__main__",
      "__file__",
      "The name of its first function",
      "Direct execution uses the main module. Importing uses a module name instead."
    ],
    [
      "How can another script import your functions without printing a demo?",
      "Place the demo call inside the main guard",
      "Put function definitions inside the main guard",
      "Call the demo before the guard",
      "Definitions should be available to importers. Restrict only the example execution."
    ],
  ],
  "quiz-python-why-functions": [
    [
      "A fee of 3 is added in six places. What makes a later fee change less error prone?",
      "Call one function that owns the fee",
      "Copy the latest formula into another file",
      "Use six names for the same literal",
      "A shared rule gives maintainers one place to test and change the calculation."
    ],
    [
      "Which pair of calculations benefits from one parameterized function?",
      "Two distances converted from miles to kilometers",
      "A name formatter and a distance conversion",
      "A log message and a database update",
      "Same rule and different inputs make a natural function. Unrelated tasks deserve separate names."
    ],
  ],
  "quiz-python-def-call": [
    [
      "What happens if a file defines greet but never calls it?",
      "The function becomes available without running its body",
      "The body runs once automatically",
      "Python prints its returned text",
      "A definition binds a name. Parentheses on a call start execution."
    ],
    [
      "Which statement stores the result returned by fetch_total?",
      "amount = fetch_total()",
      "amount = fetch_total",
      "fetch_total = amount",
      "Without parentheses you bind the function object rather than obtaining its result."
    ],
  ],
  "quiz-python-parameters": [
    [
      "For def label(city, day), which value binds to day in label(\"Lyon\", \"Fri\")?",
      "Fri",
      "Lyon",
      "city",
      "The second positional argument fills the second parameter."
    ],
    [
      "A function requires two parameters without defaults. What does a call with one value do?",
      "Raises TypeError for a missing argument",
      "Fills the other parameter with None",
      "Copies the supplied argument twice",
      "Required arguments must have values before the function body can start."
    ],
  ],
  "quiz-python-return": [
    [
      "A function returns 8, then has a print statement on the next line in the same block. Does it print?",
      "No, return ends the call",
      "Yes, before delivering 8",
      "Only if the caller assigns the result",
      "A return transfers control immediately to the caller."
    ],
    [
      "Which line lets the caller multiply the result by two?",
      "return amount",
      "print(amount)",
      "return print(amount)",
      "print displays the number but its own result is None. Return the number itself for arithmetic."
    ],
  ],
  "quiz-python-print-vs-return": [
    [
      "A receipt function should print nothing and provide a subtotal. Which implementation fits?",
      "return price * count",
      "print(price * count)",
      "return print(price * count)",
      "Keep calculation separate from display so callers can format the result."
    ],
    [
      "def show() only prints \"ok\". What is saved by status = show()?",
      "None",
      "The string ok",
      "A Boolean success flag",
      "Without an explicit return the call produces None, regardless of terminal output."
    ],
  ],
  "quiz-python-functions-capstone": [
    [
      "Which argument fits a function that loops over records and adds r[\"minutes\"]?",
      "A list of session dictionaries",
      "A single number of minutes",
      "One formatted summary string",
      "The loop expects each item to have a minutes key. A formatted string yields characters."
    ],
    [
      "How can you test the formatter without also testing aggregation?",
      "Supply one known dictionary and compare its returned line",
      "Run the entire app and check its total",
      "Print the formatting function object",
      "A small known input isolates formatting. A correct total can hide broken labels."
    ],
  ],
  "quiz-python-read-traceback": [
    [
      "A traceback ends in IndexError. Where should you start looking for the failed access?",
      "The final code frame above the exception",
      "The first import in the program",
      "The location where the list was first created",
      "The innermost frame identifies the failing operation. Earlier frames show how execution got there."
    ],
    [
      "What does the final line of an ordinary traceback identify?",
      "Exception type and message",
      "Only the program start time",
      "The complete values of all variables",
      "The final line names the failure. Use the frames above it to locate the cause."
    ],
  ],
  "quiz-python-nameerror": [
    [
      "You set count = 4 and call print(Count). What is wrong?",
      "Python treats Count and count as different names",
      "print cannot accept an integer",
      "An integer must be quoted",
      "Name lookup is case sensitive. Match the spelling used during assignment."
    ],
    [
      "How should a script display the exact word ready with no previous assignments?",
      "print(\"ready\")",
      "print(ready)",
      "ready()",
      "An unquoted word is a name lookup. Quoting it makes a string."
    ],
  ],
  "quiz-python-typeerror": [
    [
      "What is the result of \"3\" + \"4\"?",
      "The string 34",
      "The integer 7",
      "A conversion error",
      "When both operands are strings, plus concatenates them. Convert first for arithmetic."
    ],
    [
      "The text \"9\" must become ten after adding one. Which works?",
      "int(\"9\") + 1",
      "\"9\" + 1",
      "\"9\" + \"1\"",
      "Converting the text makes both operands numeric. Adding two strings would build 91."
    ],
  ],
  "quiz-python-valueerror": [
    [
      "Which string can int convert directly?",
      "\" 17 \"",
      "\"17.5\"",
      "\"seventeen\"",
      "Integer parsing accepts surrounding whitespace, but decimal points and words are invalid here."
    ],
    [
      "Why does int(\"\") fail even though the input is a string?",
      "It contains no digits to parse",
      "int accepts only Boolean values",
      "The value already equals zero",
      "An empty string is an invalid integer representation. It does not imply a zero."
    ],
  ],
  "quiz-python-try-except": [
    [
      "A conversion succeeds inside try. What happens to its except ValueError handler?",
      "It is skipped",
      "It runs to confirm success",
      "It clears the converted value",
      "A matching exception activates the handler. A successful conversion continues past it."
    ],
    [
      "Which handler is narrow enough for invalid decimal text passed to int?",
      "except ValueError:",
      "except NameError:",
      "except IndexError:",
      "The parser recognizes the string type but cannot interpret the value as an integer."
    ],
  ],
  "quiz-python-breakpoint-debugger": [
    [
      "At a debugger prompt which command displays the current value of count?",
      "p count",
      "n count",
      "c count",
      "The p command evaluates an expression. Continue resumes execution and next advances a line."
    ],
    [
      "How do you advance one line without deliberately stepping into a called function?",
      "Use n for next",
      "Use c for continue",
      "Use q for quit",
      "Next stops at the following line in the current frame. Continue runs to another stop."
    ],
  ],
  "quiz-python-assertions": [
    [
      "In a normal test run what happens when assert total == 0 sees total equal to 1?",
      "An AssertionError signals a mismatch",
      "The assertion sets total to zero",
      "It prints a warning and continues",
      "A failed assertion interrupts execution. Equality checks do not assign values."
    ],
    [
      "Which test catches a function that returns the string \"5\" instead of the number 5?",
      "assert parse(\"5\") == 5",
      "assert parse(\"5\")",
      "assert \"5\"",
      "Nonempty text is truthy. Comparing to an integer checks the required result."
    ],
  ],
  "quiz-python-debugging-capstone": [
    [
      "A parser rejects non-numeric input correctly but returns 0 for all valid strings. Which check fails?",
      "assert parse_duration(\"8\") == 8",
      "assert parse_duration(\"bad\") is None",
      "assert parse_duration(\"0\") == 0",
      "A nonzero valid input exposes the constant result. The error path alone gives false confidence."
    ],
    [
      "What belongs in a regression test for the blank-input bug?",
      "A blank fixture and the expected fallback",
      "Only a comment about the issue",
      "Only an example already known to work",
      "Run the failing case before and after the change to show that it discriminates."
    ],
  ],
  "quiz-python-virtual-env": [
    [
      "After activation, how can you install requirements using the active interpreter?",
      "python -m pip install -r requirements.txt",
      "python -m venv requirements.txt",
      "pip freeze > requirements.txt",
      "The install command reads pinned requirements. Freeze writes the current environment instead."
    ],
    [
      "Which artifact should you normally share for recreation across machines?",
      "The dependency list and Python version",
      "An absolute path to your interpreter",
      "A copied virtual environment directory",
      "Environment directories can embed platform-specific binaries and paths. Recreate them from documented inputs."
    ],
  ],
  "quiz-python-integration-capstone": [
    [
      "Rows are (art, 7), (art, 4), (math, 3). What subtotal belongs to art after grouping?",
      "11 minutes",
      "14 minutes",
      "2 minutes",
      "Grouping selects the two art rows. SUM adds durations rather than counting rows."
    ],
    [
      "Which repository behavior shows inserts survive restart?",
      "Reopen the same file and read the expected rows",
      "Query the still-open connection before commit",
      "Recreate an empty in-memory table",
      "A live connection can see its own pending changes. Reopening a file checks durability."
    ],
  ],
  "quiz-python-testing-mocks": [
    [
      "Your fake returns records but the client calls the wrong path. What catches the error?",
      "Assert the call arguments on the mock",
      "Check only the returned records",
      "Replace the records with an empty list",
      "A fake response alone can hide a wrong request. Verify the interaction as well as the result."
    ],
    [
      "Why use a context manager when patching a client method?",
      "It restores the original method after the block",
      "It makes requests faster after testing",
      "It stores responses for every later test",
      "Scoping a patch prevents state leaking into unrelated tests."
    ],
  ],
  "quiz-python-values": [
    [
      "With name = \"Bea\", what does f\"Hi {name}\" produce?",
      "Hi Bea",
      "Hi name",
      "Hi {name}",
      "An f-string substitutes the current value between braces."
    ],
    [
      "How do you insert a line break inside a conventional quoted string?",
      "Use the escape sequence \\n",
      "Type the two characters /n",
      "Insert an ordinary space",
      "A backslash followed by n encodes a newline in a regular Python string."
    ],
  ],
  "quiz-python-functions": [
    [
      "How can the caller reuse a calculated price?",
      "Return the numeric price",
      "Print the price only",
      "Assign a local variable without returning it",
      "Only the function result is bound to the caller's assignment."
    ],
    [
      "For def times(n), which expression calls the function with five?",
      "times(5)",
      "times[5]",
      "times = 5",
      "Parentheses invoke the function with an argument."
    ],
  ],
  "quiz-python-traceback-clinic": [
    [
      "What error does int(\"bad\") raise?",
      "ValueError",
      "IndexError",
      "NameError",
      "The input is a string, but the characters are invalid for an integer."
    ],
    [
      "A traceback includes a caller and a failing conversion. Where should you inspect first?",
      "The line with the conversion",
      "The first blank line",
      "The last comment in the caller",
      "The innermost frame locates the failing expression."
    ],
  ],
  "quiz-typescript-runtime-validation": [
    [
      "A response is typed unknown. Which check accepts only finite numeric scores?",
      "typeof score === \"number\" && Number.isFinite(score)",
      "Boolean(score)",
      "typeof score === \"string\"",
      "Zero is a valid finite number. A truthiness test rejects zero and can accept a string."
    ],
    [
      "An interface requires a title, but a JSON response omits it. What will a type assertion alone do?",
      "Leave the missing field absent",
      "Create a blank title",
      "Throw a schema validation error",
      "Type assertions disappear at runtime. Validate unfamiliar data before using it."
    ],
  ],
  "quiz-git-stage-commit-inspect": [
    [
      "You stage a file, edit it again and run git commit without other flags. Which version is recorded?",
      "The version you staged",
      "The latest unsaved editor buffer",
      "Every change in the working tree",
      "A plain commit records the index. A later change stays outside until you stage it."
    ],
    [
      "Which command previews changes already selected for the next commit?",
      "git diff --staged",
      "git diff",
      "git log -1",
      "Ordinary diff compares the working tree with the index. The staged form compares the index with HEAD."
    ],
  ],
  "quiz-testing-regression-harness": [
    [
      "Positive whole minutes begin at 1. Which pair tests both sides of the limit?",
      "0 rejected and 1 accepted",
      "1 accepted and 2 accepted",
      "0 rejected and -1 rejected",
      "One input on each side detects accidental inclusion of zero and exclusion of one."
    ],
    [
      "A new test passes even on the broken implementation. What should you inspect first?",
      "Whether its input and assertion reproduce the bug",
      "Whether the repaired code has a shorter name",
      "Whether the test file should be hidden",
      "A regression test needs to distinguish the faulty behavior from the corrected behavior."
    ],
  ],
  "quiz-debugging-failure-log": [
    [
      "Which entry describes a symptom rather than a guess at its cause?",
      "A blank field displays NaN",
      "The parser probably skips validation",
      "The formatter needs rewriting",
      "A symptom reports what happened. A hypothesis proposes an explanation that can be tested."
    ],
    [
      "A repair handles empty strings. Which note records a remaining uncertainty?",
      "Whitespace-only inputs have not been tried",
      "The blank fixture now passes",
      "The old code was replaced",
      "Residual risk names an untested case. A passing example describes what has already been checked."
    ],
  ],
  "quiz-security-threat-model": [
    [
      "A grade report should be visible only to its owner. What is the protected asset?",
      "The student's private results",
      "The color of the report button",
      "The route name",
      "Identify the information whose disclosure would cause harm before choosing a control."
    ],
    [
      "Which evidence best supports an owner-only policy?",
      "A test with an owner and a different signed-in account",
      "A screenshot of the owner screen",
      "A diagram of the login page",
      "A successful owner request does not show what happens to a second account. Test both outcomes."
    ],
  ],
  "quiz-security-secrets-auth": [
    [
      "A mobile app needs a third-party credential. Where should the privileged request be made?",
      "On a server with managed secret storage",
      "In an app constant",
      "In a mobile configuration file included in the bundle",
      "Distributed app files are available to their recipients. Keep privileged credentials off the device."
    ],
    [
      "A user has signed in. What must still be established before returning a private document?",
      "Permission to read this document",
      "That the device is online",
      "That the request shows a user name",
      "Authentication identifies an account. Authorization checks what that account may access."
    ],
  ],
  "quiz-security-access-control-lab": [
    [
      "Which result should an owner-only document test require for another signed-in user?",
      "Access denied without private content",
      "A read-only copy of the document",
      "A successful response without the edit button",
      "An owner-only policy covers reading too. Removing an edit action does not protect the data."
    ],
    [
      "What does a test suite miss if it checks only denied requests?",
      "Whether the rightful owner still has access",
      "Whether the denial message exists",
      "Whether the test account is distinct",
      "A policy that denies everyone would pass a negative-only suite. Include a permitted case."
    ],
  ],
  "quiz-security-input-validation": [
    [
      "A duration must be an integer from 1 through 60. Which input must fail?",
      "A numeric value of 2.5",
      "A numeric value of 60",
      "A numeric value of 1",
      "The decimal lies inside the range but violates the integer requirement."
    ],
    [
      "What should a form do with a missing required date?",
      "Explain the missing field before saving",
      "Silently choose today",
      "Store an empty string as a date",
      "A required field represents a deliberate choice. A guessed date could change the record's meaning."
    ],
  ],
  "quiz-security-injection-output-encoding": [
    [
      "A comment includes angle brackets that should appear literally. How should the view display it?",
      "Use the framework's text rendering",
      "Insert it as raw markup",
      "Discard every punctuation mark",
      "Text rendering preserves the author's words without treating them as document structure."
    ],
    [
      "Where should encoding be chosen if one value appears in multiple output formats?",
      "At each destination according to its context",
      "Once before storage for every destination",
      "Only in the input form",
      "A text node and a URL have different rules. A single stored encoding cannot represent every context correctly."
    ],
  ],
  "quiz-security-dependency-logging": [
    [
      "What belongs in a diagnostic log for a failed sign-in?",
      "An error category and opaque request ID",
      "The full submitted form",
      "The session credential",
      "A request identifier supports correlation without recording authentication material."
    ],
    [
      "A dependency changes unexpectedly between builds. Which evidence helps explain the change?",
      "A diff of the dependency lockfile",
      "A screenshot of the splash screen",
      "The date of the previous meeting",
      "A lockfile records resolved versions. Comparing revisions identifies packages that changed."
    ],
  ],
  "quiz-cloud-env-config": [
    [
      "A required service URL is missing. What should startup report?",
      "The missing setting's name",
      "All configuration values",
      "A generic success message",
      "Naming the missing field makes the error actionable without revealing unrelated settings."
    ],
    [
      "Which file is suitable for documenting required environment variables in source control?",
      "An example file containing placeholders",
      "An export of live credentials",
      "A developer's private configuration",
      "Placeholders communicate names and format. Each environment supplies its real values separately."
    ],
  ],
  "quiz-cloud-ci-deploy-checks": [
    [
      "A build succeeds but a required test fails. What should the release gate do?",
      "Block that candidate until the check passes",
      "Release because compilation succeeded",
      "Repeat only the successful build",
      "Compiling and meeting the tested behavior are separate requirements."
    ],
    [
      "A change lands after a green run. What evidence covers the revised build?",
      "Passing checks on the new revision",
      "The earlier green run",
      "A screenshot of the old release",
      "Verification applies to the code that ran. A later change needs its own result."
    ],
  ],
  "quiz-cloud-rollback-drill": [
    [
      "Which detail identifies the version to restore during a drill?",
      "A previously qualified artifact identifier",
      "The word latest",
      "The current branch name",
      "A moving tag or branch can change. A fixed identifier names the tested fallback."
    ],
    [
      "After a simulated rollback, which observation demonstrates recovery?",
      "The affected health check returns to its expected state",
      "The rollback command started",
      "The incident log has a title",
      "Starting the action is not proof that the service works. Recheck the original symptom."
    ],
  ],
  "quiz-cloud-logs-costs": [
    [
      "Traffic doubles and total cost doubles. What happens to cost per request?",
      "It stays the same",
      "It doubles",
      "It halves",
      "Dividing twice the cost by twice the traffic leaves the ratio unchanged."
    ],
    [
      "An alert reports rising errors after an update. Which comparison is most useful?",
      "Error rates before and after the same revision change",
      "Today's error count alone",
      "The size of the release note",
      "Rates account for traffic volume. Match the time window to the change under investigation."
    ],
  ],
  "quiz-data-quality-rules": [
    [
      "A batch has 12 rows and 3 are rejected. How many pass if every row is classified once?",
      "9 accepted",
      "12 accepted",
      "15 accepted",
      "Each rejected row belongs outside the accepted total. Reconcile both counts against the original batch."
    ],
    [
      "A field must be present and nonblank. Which case distinguishes these two checks?",
      "A present string containing only spaces",
      "An absent key",
      "A normal name",
      "A spaces-only value exists but contains no useful text after trimming."
    ],
  ],
  "quiz-data-contracts-fixtures": [
    [
      "The contract requires a numeric count. Which pair isolates the type requirement?",
      "3 and \"3\" with all other fields unchanged",
      "3 and 4 in unrelated rows",
      "Two rows with the count omitted",
      "Changing one property at a time ties the observed failure to the intended rule."
    ],
    [
      "Why keep an expected output with a fixture?",
      "To detect unintended changes in behavior",
      "To guarantee that all future data are valid",
      "To avoid running the transformation",
      "A fixture supplies input. A separate expectation lets the test compare the actual transformation."
    ],
  ],
  "quiz-data-rejected-row-proof": [
    [
      "Two rows contain the same invalid value. How can a reviewer distinguish them?",
      "Keep a source row number with each rejection",
      "Store one copy of the value",
      "Record only the number rejected",
      "A row identifier preserves the connection between each rejection and its source."
    ],
    [
      "Which rejection reason helps a data owner repair a row?",
      "Quantity must be a positive whole number",
      "Something went wrong",
      "Processing stopped",
      "State the violated constraint so the owner knows what to correct."
    ],
  ],
  "quiz-data-pipeline-lineage": [
    [
      "Two reports disagree. Which lineage detail helps identify a stale input?",
      "The source snapshot each report read",
      "The color of each chart",
      "The file extension of the reports",
      "Different source versions can produce different totals even with identical transforms."
    ],
    [
      "A transformation removes duplicate IDs. Which record explains the smaller output?",
      "Input and output counts plus the deduplication rule",
      "The destination filename alone",
      "Only the final total",
      "Counts locate the change and the rule explains why records were removed."
    ],
  ],
  "quiz-data-reproducible-report": [
    [
      "A report uses the phrase last month. What makes a rerun reproducible?",
      "Record exact date boundaries and the time zone",
      "Choose the current date each run",
      "Keep only the month name",
      "Relative dates move over time. Fixed bounds identify the intended records."
    ],
    [
      "A report excludes rows with missing prices. What should the author disclose?",
      "The exclusion rule and how many rows it affected",
      "Only the final average",
      "That all products had a price",
      "An average over known prices may not represent all products. Show what was excluded."
    ],
  ],
};
