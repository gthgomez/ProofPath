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
    [
      "Which path names report.py inside a folder named notes?",
      "notes/report.py",
      "report.py/notes",
      "notes.report.py",
      "Put the containing folder before the slash and the file after it."
    ],
    [
      "What changes when you rename notes.txt to notes.py without editing it?",
      "Renaming can affect which app opens the file",
      "Python automatically translates the text",
      "A new folder appears",
      "An extension is a naming convention. It does not translate the contents."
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
      "python print(\"Hello\")",
      "hello.py python",
      "Hello is output. Repeat the command that produced it."
    ],
    [
      "Which line shows program output after the command $ python total.py runs a script that prints 8?",
      "8",
      "$",
      "total.py",
      "The prompt belongs to the shell. A script name identifies the file, while printed text is output."
    ],
    [
      "A terminal says it cannot open total.py. What should you verify before editing the program?",
      "The directory and filename",
      "The quote style of the printed text",
      "The line numbers of the print statements",
      "The interpreter needs to locate the requested file before running its contents."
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
    [
      "Why does print(\"hill) fail before displaying hill?",
      "Python cannot find the end of the text",
      "Python requires single quotes for every word",
      "Python cannot print a four-letter word",
      "The opening double quote requires another double quote before the closing parenthesis."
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
    [
      "You changed one line and the program now fails. Which comparison isolates the cause?",
      "Rerun the old and new files with the same input",
      "Rerun the newest file only, changing the input each time",
      "Use the old file with a different input for comparison",
      "Keeping the input fixed separates the effect of the edit from the effect of a new example."
    ],
    [
      "You changed print(\"day\") to print(\"night\") in an editor without autosave. Which sequence updates a terminal run?",
      "Save, run the same file, inspect the latest line",
      "Run first and save afterward",
      "Save a copy but run the original",
      "A separate interpreter reads the file on disk when you launch it."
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
    [
      "Which edit fixes print('red\") without changing the intended word?",
      "Replace the double quote with a single quote",
      "Remove the final parenthesis",
      "Add a second opening parenthesis",
      "The same kind of quote must open and close a simple text literal."
    ],
    [
      "An error points just after a line with an opening parenthesis. What else is worth checking?",
      "The unfinished expression on the previous line",
      "The last line that printed before the edit",
      "The order in which the files were saved",
      "The parser reports where it notices a problem. The mistake may begin a line earlier."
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
    [
      "Which literal is an integer?",
      "12",
      "12.0",
      "\"12\"",
      "A decimal point makes a float here. Quotes make text."
    ],
    [
      "Why can \"False\" appear in a text field without becoming a Boolean?",
      "It is enclosed in quotes",
      "Python has no Boolean type",
      "The uppercase F makes it a number",
      "The spelling inside a string does not change its type."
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
    [
      "What happens if the only assignments are x = 2 and x = \"two\"?",
      "x now refers to a string",
      "x keeps its original number",
      "Python rejects the second assignment",
      "A name may be rebound to a value of a different type."
    ],
    [
      "Which name can Python use for a variable?",
      "trip_cost",
      "trip-cost",
      "2trips",
      "Underscores can join words. A hyphen is an operator and a digit cannot begin a name."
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
    [
      "If a = 2 and b = 7, what does print(b, a) show?",
      "7 2",
      "2 7",
      "b a",
      "The order of the arguments determines their order on the line."
    ],
    [
      "Which code displays both the label and the value when cost = 5?",
      "print(\"cost\", cost)",
      "print(\"cost\", \"cost\")",
      "print(cost, cost)",
      "Quote the fixed label and leave the name unquoted to display its stored number."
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
    [
      "What is 17 % 5?",
      "2",
      "3",
      "3.4",
      "Five fits three times, leaving a remainder of two."
    ],
    [
      "How many complete groups of four can be formed from eleven items?",
      "11 // 4 gives 2",
      "11 % 4 gives 3",
      "11 / 4 gives 2.75",
      "The floor quotient counts full groups. The remainder counts leftover items."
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
    [
      "What does \"Go\" + \"Home\" produce?",
      "GoHome",
      "Go Home",
      "Go+Home",
      "Joining strings adds only their existing characters. Include an explicit space when needed."
    ],
    [
      "A search should match \" Berlin \" and \"BERLIN\". What must both inputs undergo?",
      "Trim edges and normalize case",
      "Trim edges only",
      "Replace internal spaces only",
      "Common casing and whitespace conventions remove both differences."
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
      "f\"city\" + \"!\"",
      "\"{city}\" + \"!\"",
      "An f-string evaluates expressions only inside braces. The exclamation mark belongs outside them."
    ],
    [
      "If points = 3, what appears with print(f\"Total {points + 2}\")?",
      "Total 5",
      "Total points + 2",
      "Total 32",
      "The expression in braces is evaluated before formatting the line."
    ],
    [
      "With left = 3 and right = 4, which f-string builds exactly 3/4 without spaces?",
      "f\"{left}/{right}\"",
      "f\"{left}{right}\"",
      "f\"{left} / {right}\"",
      "Keep punctuation outside braces. Putting the slash inside an expression requests division."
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
    [
      "Which expression reads the last item from a nonempty list of unknown length?",
      "items[-1]",
      "items[0]",
      "items[len(items)]",
      "Negative indexing counts backward from the end. The length is one past the last nonnegative index."
    ],
    [
      "A list is [\"a\", \"b\"]. What happens after appending \"c\"?",
      "The length becomes three and b stays at index one",
      "The length stays two and b is replaced",
      "The new item takes index zero",
      "Appending extends the end without shifting existing elements."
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
    [
      "Which statement changes the stored duration to 20?",
      "row[\"duration\"] = 20",
      "row[\"duration\"] == 20",
      "row[20] = \"duration\"",
      "Assign through the intended key. Equality compares and does not update the entry."
    ],
    [
      "How many different keys remain after d = {\"a\": 1} and d[\"a\"] = 2?",
      "One key containing the new value",
      "Two copies of the same key",
      "No keys because the first value vanished",
      "A dictionary stores one value per distinct key. Reassignment replaces it."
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
    [
      "What does len([{\"a\": 1, \"b\": 2}, {\"a\": 3}]) measure?",
      "Two records",
      "Three stored values",
      "One common field",
      "len examines the outer list. It does not traverse the dictionaries."
    ],
    [
      "Which edit targets only the second session's duration?",
      "sessions[1][\"minutes\"] = 8",
      "sessions[0][\"minutes\"] = 8",
      "sessions[\"minutes\"] = 8",
      "The outer structure is a list, so choose the record by index first."
    ],
  ],
  "quiz-python-decisions": [
    [
      "Which condition accepts exactly 12 units and all larger quantities?",
      "units >= 12",
      "units > 12 or units < 12",
      "units == 12",
      "Greater than alone excludes equality. Check the boundary itself."
    ],
    [
      "A branch runs for score < 60. Which value just misses that branch?",
      "60",
      "59",
      "0",
      "At 60 the strict comparison is false, so execution goes to the alternative."
    ],
    [
      "An if condition is true. What happens to its paired else block?",
      "It is skipped for that decision",
      "It runs after the if branch finishes",
      "It runs before Python checks the condition",
      "A single if and else choose mutually exclusive paths."
    ],
    [
      "Which condition accepts ages 18 through 20 inclusive?",
      "18 <= age <= 20",
      "18 < age <= 20",
      "age >= 18 or age <= 20",
      "Both endpoints should be allowed. Strict inequalities would leave only 19."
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
      "Inside the loop just before adding the next duration",
      "The loop body runs once per item. Dedenting waits until all additions finish."
    ],
    [
      "A loop prints one line for each item in [3, 3, 8]. How many lines appear?",
      "Three lines",
      "Two lines because duplicates merge",
      "Eight lines",
      "Iteration visits positions, including repeated values."
    ],
    [
      "A total over [4, 6] becomes 6. Where might the reset be?",
      "Inside the loop before adding each item",
      "Before entering the loop once",
      "After printing the final sum",
      "Resetting each time discards the four before adding six."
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
    [
      "Which placement counts all records while summing only valid records?",
      "Count each row before validating it",
      "Increment once after the loop ends",
      "Count only rows that pass validation",
      "Every iteration contributes to the record count. Only valid values contribute to the sum."
    ],
    [
      "Which example can expose accidental double counting in a totals report?",
      "Two identical durations in different records",
      "Only an empty batch",
      "Only a record with zero minutes",
      "Separate records with equal values should each contribute exactly once. A zero could hide an extra addition."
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
      "Each space becomes a hyphen",
      "The first replacement changes the second match",
      "Repeated spaces count as a single match",
      "The two adjacent spaces each match. Collapsing whitespace is a separate step."
    ],
    [
      "What should a cleaner do before treating a spaces-only topic as present?",
      "Trim first and check for an empty result",
      "Count raw characters before trimming",
      "Convert to lowercase and keep all spaces",
      "The raw string has length but contains no meaningful label after trimming."
    ],
    [
      "What happens when you replace spaces with hyphens in an already clean slug?",
      "The text stays the same",
      "Hyphens double",
      "A trailing hyphen marks the end of the text",
      "Replacement acts only on matches. This makes a second pass safe for that example."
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
    [
      "A print call appears before the main guard. What happens on the first import?",
      "The unguarded call runs",
      "Every statement is skipped",
      "Only the guarded call runs",
      "Python executes top-level statements when loading a module. The guard covers only its own block."
    ],
    [
      "What code belongs outside the guard in a reusable tool?",
      "The function definition other modules import",
      "The interactive input prompt",
      "The full demonstration run",
      "Expose reusable definitions while avoiding interaction at import time."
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
      "A distance conversion and a duration conversion",
      "A display of miles and a conversion of miles into minutes",
      "Same rule and different inputs make a natural function. Unrelated tasks deserve separate names."
    ],
    [
      "A conversion rate changes by customer. What should become a parameter?",
      "The rate used in the calculation",
      "The punctuation in the function definition",
      "The keyword return",
      "Make the changing input explicit. Keep the shared rule inside the function."
    ],
    [
      "Two copied rules disagree after an edit. What should you establish before combining them?",
      "Whether both callers require the same behavior",
      "Which file has fewer characters",
      "Which copy has the shorter variable names",
      "Similar code can encode different policies. Compare expected behavior first."
    ],
  ],
  "quiz-python-def-call": [
    [
      "What happens if a file defines greet but never calls it?",
      "Python binds the name but waits to run the body",
      "Python runs the body once and saves the result for later calls",
      "Python runs the body immediately to check the return value",
      "A definition binds a name. Parentheses on a call start execution."
    ],
    [
      "Which statement stores the result returned by fetch_total?",
      "amount = fetch_total()",
      "amount = print(fetch_total())",
      "amount = fetch_total",
      "Without parentheses you bind the function object rather than obtaining its result."
    ],
    [
      "A function has no parameters. Which call raises an argument error?",
      "greet(\"Kai\")",
      "greet()",
      "print(greet)",
      "The definition accepts no arguments. Passing even one supplies too many."
    ],
    [
      "How many times does a function body run after one definition and two calls?",
      "Twice",
      "Once at definition",
      "Three times including definition",
      "Only calls execute the body. Saving the definition does not call it."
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
    [
      "Which call uses keyword arguments to set topic to the string math and minutes to the integer 5?",
      "describe(minutes=5, topic=\"math\")",
      "describe(topic=5, minutes=\"math\")",
      "describe(topic=\"math\", minutes=\"5\")",
      "Keyword arguments bind by name. Quoted words alone remain positional values."
    ],
    [
      "What is the role of amount in def double(amount)?",
      "A fresh local name per call",
      "A global name",
      "A stored value shared by all future calls",
      "Each invocation receives its own argument binding for that parameter."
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
    [
      "A function returns 3 when n is positive and has no other return. What does it return for zero?",
      "None implicitly",
      "Zero automatically",
      "Three by default",
      "Falling through the end of a function produces None."
    ],
    [
      "Which caller keeps a returned value for later use?",
      "saved = compute()",
      "compute()",
      "print(compute())",
      "A plain call discards the result in a script. Printing it displays the value without binding it to saved."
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
    [
      "What happens with print(total()) if total prints 7 without returning a value?",
      "7 and then None",
      "Only 7",
      "Only None",
      "The inner print runs first. The outer print then receives the implicit return value."
    ],
    [
      "Where should display happen if callers sometimes need raw numbers and sometimes text?",
      "In the caller after a numeric return",
      "Inside the arithmetic operation only",
      "Instead of a return in every helper",
      "A numeric result can be reused by a display layer or another calculation."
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
      "Compare one row’s return value to the expected text",
      "Compare the full file total without inspecting the returned line",
      "Check the row count after calling the whole application",
      "A small known input isolates formatting. A correct total can hide broken labels."
    ],
    [
      "A function both reads a file and totals rows. How can you test totals without a file?",
      "Pass parsed rows into a helper",
      "Move the file path into a global variable",
      "Add a second read before each calculation",
      "Passing rows directly separates calculation behavior from file access."
    ],
    [
      "A report formatter works for one row but totals are wrong for two. Which input should a totals test supply?",
      "Two rows with different known durations",
      "A single formatted line",
      "Only the first row's title",
      "Different amounts reveal whether aggregation stops after a single record."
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
    [
      "A traceback lists main, then parse, then int conversion. What explains the path into parse?",
      "The preceding caller frame",
      "The final line containing only the exception message",
      "The first line of library output",
      "Caller frames show which earlier operation invoked the failing code."
    ],
    [
      "A line number changes after adding comments. What should a repair test depend on?",
      "The input and expected behavior",
      "The old error line number alone",
      "The exact number of source lines",
      "Line numbers help locate the code. A behavior check should survive harmless edits."
    ],
  ],
  "quiz-python-nameerror": [
    [
      "You set count = 4 and call print(Count). What is wrong?",
      "Names are case sensitive",
      "The variable needs a type declaration",
      "The earlier assignment printed the value and cleared its binding",
      "Name lookup is case sensitive. Match the spelling used during assignment."
    ],
    [
      "How should a script display the exact word ready with no previous assignments?",
      "print(\"ready\")",
      "print(ready)",
      "print(str(ready))",
      "An unquoted word is a name lookup. Quoting it makes a string."
    ],
    [
      "Which expression refers to a defined name after total_minutes = 8?",
      "total_minutes",
      "total_minute",
      "totalMinutes",
      "All characters matter when matching names, including underscores and the final s."
    ],
    [
      "A name is assigned only when a condition is true. What happens if it is read at module level after a false condition?",
      "A NameError on first access",
      "It takes the last value tested in the condition",
      "It defaults to False until the branch runs",
      "An untaken branch cannot create a binding. Define a suitable default on all required paths."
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
      "int(\"9\" + \"1\")",
      "str(9) + \"1\"",
      "Converting the text makes both operands numeric. Adding two strings would build 91."
    ],
    [
      "Which operation mixes incompatible operand types?",
      "4 + \"2\"",
      "4 * \"2\"",
      "4 + 2",
      "A number plus a string is undefined here. Integer multiplication of text means repetition."
    ],
    [
      "A function expects a list but receives None. What helps locate the mismatch?",
      "Check the value passed by the caller",
      "Convert the result to text after the function returns",
      "Check only the type annotation on the function",
      "Inspect the actual value crossing the function boundary before changing the implementation."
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
      "It already equals zero",
      "It needs quotes",
      "An empty string is an invalid integer representation. It does not imply a zero."
    ],
    [
      "What happens when int receives the string \"-8\"?",
      "It returns negative eight",
      "It rejects every minus sign",
      "It strips the sign and returns eight",
      "The integer parser accepts an optional leading sign followed by digits."
    ],
    [
      "Why should a duration parser still check a converted integer?",
      "Negative minutes may violate the domain rule",
      "Successful conversion guarantees a positive value",
      "Every negative input fails conversion",
      "Parsing establishes a number. Separate validation enforces the permissible range."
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
    [
      "A try block raises ValueError before its last assignment. Does that assignment run?",
      "No, execution moves to except",
      "Yes, the rest of try runs before except",
      "Yes, execution resumes at the failed statement",
      "The rest of the failing block is skipped. Set any required fallback in the handler."
    ],
    [
      "What risk comes from wrapping unrelated operations in one broad handler?",
      "An unrelated defect may be misreported as bad input",
      "The code always runs twice",
      "Python converts all results to strings",
      "Keeping the protected block small makes it clear which operation is expected to fail."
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
    [
      "The debugger stops just before total += price. Which values explain the next total?",
      "The current total and price",
      "Only the number of lines in the file",
      "Only the debugger version",
      "The next operation combines these two values. Inspect them before stepping."
    ],
    [
      "How do you resume until the next breakpoint?",
      "Use c to continue",
      "Use n to finish the loop",
      "Use q to resume",
      "Continue resumes normal execution until another stopping point or program exit."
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
      "assert parse(\"5\") == \"5\"",
      "assert parse(\"5\") != 0",
      "The string and the integer are unequal. Checking against zero would let the string pass."
    ],
    [
      "Why avoid assert for mandatory validation in deployed code?",
      "Optimization can skip assertions",
      "Assertions convert failed comparisons into warnings",
      "Assertions are only evaluated when running tests",
      "Use explicit validation for required behavior. Assertions are suitable for tests and internal assumptions."
    ],
    [
      "Which assertion verifies an empty result without accepting None?",
      "assert rows == []",
      "assert not rows",
      "assert rows is None",
      "Both None and an empty list are falsy. An explicit equality check distinguishes them."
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
      "A blank input and expected fallback",
      "Only a description of the issue",
      "A nonempty example that already passes",
      "Run the failing case before and after the change to show that it discriminates."
    ],
    [
      "Which evidence supports a claim that a parser defect is repaired?",
      "The same failing test passes after the change",
      "An unrelated test passed yesterday",
      "Only the updated function name",
      "Keeping the failing example fixed isolates the effect of the code change."
    ],
    [
      "Why include a nearby valid value beside an invalid one?",
      "To detect a fix that rejects all inputs",
      "To verify that the two cases now produce identical outputs",
      "To avoid running the failing test after the repair",
      "A valid neighbor protects supported behavior while the failing case checks rejection."
    ],
  ],
  "quiz-python-virtual-env": [
    [
      "After activation, how can you install requirements using the active interpreter?",
      "python -m pip install -r requirements.txt",
      "python -m pip freeze > requirements.txt",
      "python -m pip install requirements.txt",
      "The install command reads pinned requirements. Freeze writes the current environment instead."
    ],
    [
      "Which artifact should you normally share for recreation across machines?",
      "The dependency list and Python version",
      "The full path to your local Python executable",
      "A compressed copy of the activated environment",
      "Environment directories can embed platform-specific binaries and paths. Recreate them from documented inputs."
    ],
    [
      "Activation succeeds in one shell. What should you assume about a separate new shell?",
      "Check the new shell separately",
      "The project directory now selects the interpreter for every user",
      "Activating once changes all future shells",
      "Activation changes the current shell environment. It does not configure every future process."
    ],
    [
      "What does pip freeze describe?",
      "Installed distributions in the selected environment",
      "Only packages imported in the current file",
      "The complete operating system",
      "Freeze reports installed packages. Unused dependencies can appear as well."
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
      "Verify that the table exists",
      "Read totals from the original connection after writing",
      "A live connection can see its own pending changes. Reopening a file checks durability."
    ],
    [
      "A topic contains an apostrophe. How should an insert supply that text?",
      "Bind the topic as a query parameter",
      "Remove the apostrophe from the topic",
      "Join the topic directly into SQL text",
      "A bound parameter treats the supplied text as a value and preserves punctuation."
    ],
    [
      "What does grouping by topic instead of session ID achieve?",
      "One aggregate per topic",
      "One aggregate per unique session",
      "One row for every column",
      "The grouping key determines which records share a subtotal."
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
      "The original method is restored",
      "The context detects invalid server responses",
      "The replacement persists across all tests in the file",
      "Scoping a patch prevents state leaking into unrelated tests."
    ],
    [
      "A client calls a mock twice with identical arguments. Which expectation notices the extra request?",
      "assert_called_once_with using the expected arguments",
      "assert_any_call for the expected arguments",
      "assert_called_with using the most recent arguments only",
      "A call-count assertion detects duplicate work that identical responses would conceal."
    ],
    [
      "What remains unknown after a passing mock-only test?",
      "Whether the real service still matches the assumed contract",
      "Whether the configured fake returned its value",
      "Whether the tested function can call the fake",
      "A mock verifies behavior under assumptions. It cannot validate the live provider's behavior."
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
      "A response is typed unknown. Which check accepts every finite number, including zero and decimals, and rejects strings, NaN and infinities?",
      "typeof score === \"number\" && Number.isFinite(score)",
      "typeof score === \"number\" && Number.isInteger(score)",
      "typeof score === \"number\" && score !== null && !Number.isNaN(score)",
      "Number.isFinite accepts zero and decimals. Number.isInteger rejects decimals, and excluding NaN still allows Infinity."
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
      "git show HEAD",
      "git diff --name-only",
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
      "Whether the new code passes the rest of the suite",
      "Whether the test uses the latest syntax supported by the framework",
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
      "Both empty-string tests passed",
      "An empty string returns the default",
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
      "A check of the signed-out login page",
      "A repeated request from the same owner",
      "A successful owner request does not show what happens to a second account. Test both outcomes."
    ],
  ],
  "quiz-security-secrets-auth": [
    [
      "A mobile app needs a third-party credential. Where should the privileged request be made?",
      "On a server with managed secret storage",
      "In a secure setting in the installed app bundle",
      "In a browser extension distributed with the client",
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
      "Whether every signed-in user can list every record",
      "Whether the error message is identical for every unknown record",
      "A policy that denies everyone would pass a negative-only suite. Include a permitted case."
    ],
  ],
  "quiz-security-input-validation": [
    [
      "A duration must be an integer from 1 through 60. Which input must fail?",
      "A numeric value of 2.5",
      "The upper limit of 60",
      "The exact lower boundary of 1",
      "The decimal lies inside the range but violates the integer requirement."
    ],
    [
      "What should a form do with a missing required date?",
      "Explain the missing field before saving",
      "Delay the warning to the next visit",
      "Set it to today and save the form",
      "A required field represents a deliberate choice. A guessed date could change the record's meaning."
    ],
  ],
  "quiz-security-injection-output-encoding": [
    [
      "A comment includes angle brackets that should appear literally. How should the view display it?",
      "Use the framework's text rendering",
      "Remove the angle brackets",
      "Treat it as HTML markup",
      "Text rendering preserves the author's words without treating them as document structure."
    ],
    [
      "Where should encoding be chosen if one value appears in multiple output formats?",
      "At each destination according to its context",
      "In the first view that uses the value",
      "Once when the original data is saved to storage",
      "A text node and a URL have different rules. A single stored encoding cannot represent every context correctly."
    ],
  ],
  "quiz-security-dependency-logging": [
    [
      "What belongs in a diagnostic log for a failed sign-in?",
      "An error category and opaque request ID",
      "A copy of the email address and the supplied password",
      "The entire request to help reproduce the error",
      "A request identifier supports correlation without recording authentication material."
    ],
    [
      "A dependency changes unexpectedly between builds. Which evidence helps explain the change?",
      "A diff of the dependency lockfile",
      "The list of passing checks",
      "A count of source files",
      "A lockfile records resolved versions. Comparing revisions identifies packages that changed."
    ],
  ],
  "quiz-cloud-env-config": [
    [
      "A required service URL is missing. What should startup report?",
      "The missing setting's name",
      "The default credentials used for previous deployments",
      "All current environment values",
      "Naming the missing field makes the error actionable without revealing unrelated settings."
    ],
    [
      "Which file is suitable for documenting required environment variables in source control?",
      "An example file containing placeholders",
      "A production configuration",
      "A copy of the staging environment",
      "Placeholders communicate names and format. Each environment supplies its real values separately."
    ],
  ],
  "quiz-cloud-ci-deploy-checks": [
    [
      "A build succeeds but a required test fails. What should the release gate do?",
      "Block that candidate until the check passes",
      "Start the release while the failed test runs again",
      "Approve it if a previous revision passed the same test",
      "Compiling and meeting the tested behavior are separate requirements."
    ],
    [
      "A change lands after a green run. What evidence covers the revised build?",
      "Passing checks on the new revision",
      "A passing run on the parent commit in the same branch",
      "The previous release log",
      "Verification applies to the code that ran. A later change needs its own result."
    ],
  ],
  "quiz-cloud-rollback-drill": [
    [
      "Which detail identifies the version to restore during a drill?",
      "A previously qualified artifact identifier",
      "A branch name shared by several deployments",
      "The timestamp when the monitoring alert was acknowledged",
      "A moving tag or branch can change. A fixed identifier names the tested fallback."
    ],
    [
      "After a simulated rollback, which observation demonstrates recovery?",
      "The affected health check returns to its expected state",
      "The deployment request has been acknowledged",
      "The previous version has finished installing",
      "Starting the action is not proof that the service works. Recheck the original symptom."
    ],
  ],
  "quiz-cloud-logs-costs": [
    [
      "Traffic doubles and total cost doubles. What happens to cost per request?",
      "It stays the same",
      "It falls by half as demand rises",
      "It doubles with the traffic",
      "Dividing twice the cost by twice the traffic leaves the ratio unchanged."
    ],
    [
      "An alert reports rising errors after an update. Which comparison is most useful?",
      "Error rates before and after the same revision change",
      "Errors across weeks with very different traffic",
      "Requests to two unrelated services",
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
      "A short string with no leading or trailing spaces",
      "A missing field",
      "A spaces-only value exists but contains no useful text after trimming."
    ],
  ],
  "quiz-data-contracts-fixtures": [
    [
      "The contract requires a numeric count. Which pair isolates the type requirement?",
      "3 and \"3\" with all other fields unchanged",
      "A missing count and a missing name",
      "3 and 4 with different row IDs",
      "Changing one property at a time ties the observed failure to the intended rule."
    ],
    [
      "Why keep an expected output with a fixture?",
      "To detect unintended changes in behavior",
      "To guarantee that future input rows will all be valid",
      "To avoid running the transformation on later releases",
      "A fixture supplies input. A separate expectation lets the test compare the actual transformation."
    ],
  ],
  "quiz-data-rejected-row-proof": [
    [
      "Two rows contain the same invalid value. How can a reviewer distinguish them?",
      "Keep a source row number with each rejection",
      "Group rows by the validation rule",
      "Use the value as a unique key",
      "A row identifier preserves the connection between each rejection and its source."
    ],
    [
      "Which rejection reason helps a data owner repair a row?",
      "Quantity must be a positive whole number",
      "The row could not be processed by this version",
      "Quantity failed a check during this import",
      "State the violated constraint so the owner knows what to correct."
    ],
  ],
  "quiz-data-pipeline-lineage": [
    [
      "Two reports disagree. Which lineage detail helps identify a stale input?",
      "The source snapshot each report read",
      "The name of the chart",
      "The most recent modification date of the report template",
      "Different source versions can produce different totals even with identical transforms."
    ],
    [
      "A transformation removes duplicate IDs. Which record explains the smaller output?",
      "Input and output counts plus the deduplication rule",
      "A row count and the name of the table",
      "The list of output filenames",
      "Counts locate the change and the rule explains why records were removed."
    ],
  ],
  "quiz-data-reproducible-report": [
    [
      "A report uses the phrase last month. What makes a rerun reproducible?",
      "Record exact date boundaries and the time zone",
      "Save a filter that calculates the last month from today’s date",
      "Rerun the report on the same weekday every time",
      "Relative dates move over time. Fixed bounds identify the intended records."
    ],
    [
      "A report excludes rows with missing prices. What should the author disclose?",
      "The exclusion rule and how many rows it affected",
      "Only the number of rows in the original source file",
      "The average price of the remaining rows alone",
      "An average over known prices may not represent all products. Show what was excluded."
    ],
  ],
};
