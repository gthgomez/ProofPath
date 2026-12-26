import type { LessonRunnerSpec } from "@/domain/types";
import { defaultRunnerSpec } from "./shared";

// Optional rehearsal belongs to a separate editor. It cannot award lesson,
// portfolio or examination credit. Keys must match the active seed order.
export interface Rehearsal {
  title: string;
  goal: string;
  explain: string;
  output: string;
  check: string;
  starter: string;
  variation?: string;
  variationOutput?: string;
}

export const rehearsals: Record<string, Rehearsal | string> = {
  "zero-files-folders": {
    title: "Ticket desk",
    goal: "You saved a script as counter/open.py. Make it greet the next visitor with Welcome. On a second line, print just the extension without the dot.",
    explain: "What would you have to change if the greeting became Hello?",
    output: "Welcome\npy",
    check: "# Compare the output exactly.",
    starter: ""
  },
  "zero-terminal": {
    title: "Read a terminal",
    goal: "A transcript reads $ python fare.py followed by Total 8. Reproduce the command without the prompt symbol on the first line and the program output on the second. Use Python print calls.",
    explain: "Which line does the person type? What does the dollar sign mean here?",
    output: "python fare.py\nTotal 8",
    check: "# Compare the output exactly.",
    starter: ""
  },
  "zero-first-script": {
    title: "Two-line notice",
    goal: "Make a sign with East on one line and Platform 6 on the next. Use a separate print call for each line.",
    explain: "Change only 6 to 8. Why is the first line unaffected?",
    output: "East\nPlatform 6",
    check: "# Compare the output exactly.",
    starter: ""
  },
  "zero-change-rerun": {
    title: "Rerun the script",
    goal: "The previous run showed Sold out. The next run should show 2 places. Write the new instruction and run it.",
    explain: "What stays visible if you edit the message but never run the program again?",
    output: "2 places",
    check: "# Compare the output exactly.",
    starter: ""
  },
  "zero-first-error": {
    title: "Repair a quote",
    goal: "A teammate wrote print('Boarding\") with mismatched quotes. Write the repaired line so only Boarding appears.",
    explain: "Which characters tell Python where the text begins and ends? On a computer, try the saved-file exercise in learning/python/first-file.md.",
    output: "Boarding",
    check: "# Compare the output exactly.",
    starter: ""
  },
  "literals": {
    title: "Keep the leading zero",
    goal: "Use print(type(...)) on three values in order. Use the route label 07 as text, the fare 2 as a whole number and False as a yes-or-no value. Predict the three types first.",
    explain: "Why would treating a route number like a price lose information?",
    output: "<class 'str'>\n<class 'int'>\n<class 'bool'>",
    check: "# Check the three types in order.",
    starter: ""
  },
  "assignment": {
    title: "Score update",
    goal: "Set points to 4 and print it. Give points a new value of 9, then print it again.",
    explain: "If both print calls come last, what changes?",
    output: "4\n9",
    check: "assert type(points) is int and points == 9, 'The final value of points must be the number 9.'",
    starter: ""
  },
  "print-values": {
    title: "Label or value",
    goal: "Store the text Ava in player. Print the word player, then the stored name on its own line.",
    explain: "Which line would change if the player became Sol?",
    output: "player\nAva",
    check: "assert player == 'Ava', 'Store the name as text in player.'",
    starter: ""
  },
  "numbers": {
    title: "Shop receipt",
    goal: "A pack costs 7 coins. Set price to 7 and packs to 4. Calculate total and print only its value.",
    explain: "Change packs to 3 and run the file. Can the same calculation handle both cases? Restore 4 for the check.",
    output: "28",
    check: "assert price == 7 and packs == 4 and total == price * packs, 'Use price, packs and total for the three numbers.'",
    starter: ""
  },
  "strings": {
    title: "Product code",
    goal: "Set raw to \"  nB7  \" with two spaces on each side. Store the trimmed uppercase code in clean and print it. Keep raw unchanged.",
    explain: "What would be lost if you overwrote the original label?",
    output: "NB7",
    check: "assert raw == '  nB7  ' and clean == 'NB7', 'Keep raw unchanged. Store the cleaned value separately.'",
    starter: ""
  },
  "fstrings": {
    title: "One line per order",
    goal: "Set item to the text Pear and quantity to 3. Use an f-string to print Pear x 3.",
    explain: "Which part stays the same when you change only the quantity?",
    output: "Pear x 3",
    check: "assert item == 'Pear' and quantity == 3, 'Keep the label in item and the count in quantity.'",
    starter: ""
  },
  "lists": {
    title: "Route change",
    goal: "Set stops to the list Oak, Pine, Lake in order. Replace Pine with Ash. Print the new second stop.",
    explain: "Which position is last? Predict the effect of asking for position 3 before running it.",
    output: "Ash",
    check: "assert stops == ['Oak','Ash','Lake'], 'Keep both neighboring stops in their original positions.'",
    starter: ""
  },
  "dicts": {
    title: "Fix the lookup",
    goal: "The record ticket has a key called zone with value West. A lookup for area fails. Create ticket with that one field and print the value using its actual key.",
    explain: "Which is the key and which is the answer?",
    output: "West",
    check: "assert ticket == {'zone':'West'}, 'Use the exact field name and preserve the value.'",
    starter: ""
  },
  "list-of-dicts": {
    title: "Two orders",
    goal: "Set orders to two dictionaries, each with one key price. The prices are 6 and 11 in order. Look up and print the second price.",
    explain: "Explain what each pair of brackets does.",
    output: "11",
    check: "assert orders == [{'price':6},{'price':11}], 'Keep both price records in the requested order.'",
    starter: ""
  },
  "strings-cleanup": {
    title: "Normalize a label",
    goal: "Set raw to \"  PaPEr  \" with two spaces on each side. Keep raw unchanged. Store the trimmed lowercase result in label, then print label.",
    explain: "What would the same steps do to a label made only of spaces?",
    output: "paper",
    check: "assert raw == '  PaPEr  ' and label == 'paper', 'Preserve the source. Clean a separate label.'",
    starter: ""
  },
  "decisions": {
    title: "Parcel weight",
    goal: "Keep the supplied function. A parcel weighing at most 5 kilograms is small. A weight can be 5.1 kilograms. Return 'small' for those parcels and 'large' otherwise. Only change the comparison. Do not print.",
    explain: "Name one input that would catch < instead of <= and another that would catch ==.",
    output: "",
    check: "assert size(5) == 'small' and size(6) == 'large', 'At most includes the limit. Check just over the limit too.'",
    starter: "def size(kg):\n    if kg < 5:\n        return 'small'\n    return 'large'",
    variation: "assert all(size(k) == ('small' if k <= 5 else 'large') for k in [0, 2, 4.9, 5, 5.1, 7, 22])"
  },
  "loops": {
    title: "Donation jar",
    goal: "Keep the supplied function. Add every number in gifts and return the total. An empty jar has a total of zero. Do not print.",
    explain: "Trace the running total for 4, 4, 1. What happens if you reset it inside the loop?",
    output: "",
    check: "assert total([4,4,1]) == 9 and total([]) == 0, 'Include every gift, even a repeat. Check an empty list.'",
    starter: "def total(gifts):\n    coins = 0\n    for gift in gifts:\n        coins = coins + 0\n    return coins",
    variation: "assert all(total(row[:]) == sum(row) for row in [[9],[2,2,0],[7,1,3],[3,1,7],[5,0,0,5]])"
  },
  "foundation-capstone": {
    title: "Free delivery",
    goal: "Each order is a dictionary with one key, price. All orders contribute to sales. Those priced at least 20 get free delivery. Finish the two counters. Keep the supplied return line with sales first and the qualifying count second. Do not print.",
    explain: "What changes if free delivery is only for prices over 20? Give a list that would prove the difference.",
    output: "",
    check: "assert report([{'price':19},{'price':20},{'price':21}]) == (60,2), 'Check the sum and count separately at the boundary.'",
    starter: "def report(orders):\n    sales = 0\n    free = 0\n    for order in orders:\n        sales = sales + 0\n        if order['price'] >= 20:\n            free = free + 0\n    return sales, free",
    variation: "assert all(report([{'price':p} for p in row]) == (sum(row),sum(p >= 20 for p in row)) for row in [[],[20],[25,25,3],[7],[3,23]])"
  },
  "why-functions": {
    title: "One ticket price",
    goal: "A ticket costs 3 coins. Checkout and receipt use different rates. Fix charge(n) and call it for both 2 and 3 tickets. Print each result on its own line.",
    explain: "How many places must you edit if the price becomes 5?",
    output: "6\n9",
    check: "assert charge(2)==6 and charge(3)==9, 'Use the same price rule in both places.'",
    starter: "def charge(n):\n    return n * 4\nprint(2 * 3)\nprint(charge(3))",
    variation: "assert all(charge(n) == n*3 for n in [0,1,5,11])\nassert charge(4)==12"
  },
  "def-call": {
    title: "Call the bell",
    goal: "Define bell() to print Ring once. Then call it twice so the output contains two lines.",
    explain: "What would happen if the file ended after the definition?",
    output: "Ring\nRing",
    check: "assert callable(bell), 'Keep a reusable bell function.'",
    starter: "",
    variation: "bell()\nbell()\nbell()",
    variationOutput: "Ring\nRing\nRing\nRing\nRing"
  },
  "parameters": {
    title: "Name the passenger",
    goal: "Define welcome(name) to print Hi followed by a space and the supplied name. Call it for Kai and then Lou.",
    explain: "If the calls trade places, which name appears first?",
    output: "Hi Kai\nHi Lou",
    check: "assert callable(welcome), 'Define welcome with one parameter.'",
    starter: "",
    variation: "welcome('Mina')\nwelcome('Tao')",
    variationOutput: "Hi Kai\nHi Lou\nHi Mina\nHi Tao"
  },
  "return": {
    title: "Share a fare",
    goal: "Write double(fare) to return twice the fare. Leave the result for the caller and print nothing.",
    explain: "Why would seeing the right number on the screen tell you little about the return value?",
    output: "",
    check: "assert double(4)==8, 'Return the calculation instead of displaying it.'",
    starter: "",
    variation: "assert all(double(f) == f*2 for f in [0,1,7,11])"
  },
  "print-vs-return": {
    title: "Use the result",
    goal: "Write after_discount(price) to return price minus 2. Store the result of calling it with 10 in net. Print net multiplied by 3. Show only the final line.",
    explain: "If the helper printed its answer, why would the next multiplication fail?",
    output: "24",
    check: "assert net == 8 and after_discount(10) == 8, 'Use return inside the function and print at the end.'",
    starter: "",
    variation: "assert all(after_discount(n)==n-2 for n in [2,3,12,50])"
  },
  "functions-capstone": {
    title: "Flexible cutoff",
    goal: "Define qualifies(price, limit) to return True when the price is at least the limit, False otherwise. Write count_free(prices, limit) to return the number that qualify. Reuse your first helper. Print nothing.",
    explain: "Which one helper would you change if the rule became strictly greater? Test an empty basket and a tie.",
    output: "",
    check: "assert qualifies(12,12) is True and qualifies(11,12) is False and count_free([11,12,13],12) == 2, 'Check the equality case and the count separately.'",
    starter: "",
    variation: "assert all(qualifies(x,t) is (x>=t) for t in [1,9,40] for x in [0,t-1,t,t+1])\nassert all(count_free(xs[:],t)==sum(x>=t for x in xs) for xs,t in [([],10),([1,1,1],1),([11,8],15),([30,31,29],31),([0,1],0)])"
  },
  "read-traceback": "Read a fresh traceback and identify the location, error kind and probable cause.",
  "nameerror": "A name is used before it gets a value. Move the assignment. Where was the name needed first?",
  "typeerror": "Explain why text plus a number fails. Correct it for both addition and labeling.",
  "valueerror": "Separate invalid text from a valid zero. Show what happens with spaces.",
  "try-except": "Catch only the expected conversion failure and preserve unrelated errors.",
  "breakpoint-debugger": "Pause before a total changes. Predict its value and locate the first divergence.",
  "assertions": "Write an assertion that fails for one wrong rule and passes two valid solutions.",
  "debugging-capstone": "Reproduce an unfamiliar tracker defect. Keep a failing example as a regression test.",
  "import": "Import a helper, explain where it came from and handle a mistaken name.",
  "module-guard": "Import a file silently, then run it directly. Explain the different outputs.",
  "file-input": "Read a file with a header, a quoted comma and a blank row. State the row policy.",
  "parser-tests": "Write an accepted and a rejected case that expose a parser ignoring bad input.",
  "cli-arguments": "Parse command options, show help and return a clear error on the wrong type.",
  "file-backed-cli": "Use two files with different totals and check that the selected file wins.",
  "cli-polish": "Give a classmate an invalid command. Check whether the message enables recovery.",
  "output-file": "Choose a report path and handle a failed write without damaging the old report.",
  "rejected-row-report": "Preserve valid rows and report the line number and reason for every rejection.",
  "portfolio-proof": "Have a peer reproduce the command from the README using a fresh directory.",
  "core-review": "Explain one defect, one fix and one limitation while a peer runs the utility.",
  "project-structure": "Separate parsing from presentation and verify that importing either is safe.",
  "dataclass-models": "Construct a record and reject bad values. Explain what annotations cannot enforce.",
  "json-reports": "Round-trip a JSON report and keep its field types stable as the input changes.",
  "logging-errors": "Record useful failure context without exposing the submitted record in the log.",
  "pytest-ci": "Write tests that accept equivalent implementations and catch two broken variants.",
  "pyproject-metadata": "Identify the declared package name, version and dependencies. Which setting chooses the command name?",
  "installable-cli": "Match the installed command to its Python function. After the next lesson, try the command in a fresh environment outside the source folder.",
  "virtual-env": "Create a clean environment, identify its interpreter and reproduce dependencies.",
  "config-files": "Resolve a conflict among defaults, a file and a flag. Keep unrelated settings.",
  "ci-precommit": "Make a regression fail the real local checks. Repair it and rerun the same checks.",
  "professional-review": "Give an independent reviewer the release artifact and instructions for a clean run.",
  "type-hints": "Identify a type mismatch before running. Validate the same value at runtime.",
  "regex-validation": "Reject a malformed date and a correctly shaped but impossible calendar date.",
  "oop-service": "Create two tracker objects and show that changes in one leave the other untouched.",
  "sqlite-persistence": "Add a second topic in a disposable database. Predict the query result for each group. Check it again after reopening.",
  "api-client": "Use the supplied fake client to try a timeout, a failure status and a successful reply with missing data.",
  "testing-mocks": "Give the fake client a failed response and then a success. Verify the number of calls as well as the result.",
  "integration-capstone": "Use the desktop service drill to submit one session twice. Restart and check the count. Trace why the retry did not create a second row.",
  "integration-review": "Replay the full flow, identify a weak boundary and document residual risk.",
  "api-retry": "Simulate a transient failure and a permanent one. Count attempts in both cases.",
  "rate-limiting": "Test capped delays with a controlled clock. Show when the client gives up.",
  "api-caching": "Prove a cache hit before expiry and one refetch at expiry using changed data.",
  "circuit-breaker": "Demonstrate a blocked call, one trial after recovery and a failed recovery.",
  "env-config": "Reject missing settings before startup. Verify that diagnostics omit dummy values.",
  "ci-workflow": "Break a test and show the build stops before packaging. Replay after repair.",
  "secrets-management": "Use dummy credentials and inspect success and failure logs for leaks.",
  "deployment-strategies": "Roll back a faulty local release, then verify old and new records still agree.",
  "monitoring-basics": "Detect errors under traffic, distinguish silence from health and verify recovery."
};

export function rehearsalSpec(task: Rehearsal): LessonRunnerSpec {
  const spec = defaultRunnerSpec("python", task.starter, task.goal, task.check,
    task.output ? [task.output] : []);
  return {
    ...spec,
    visibleTests: [{
      id: "rehearsal-example", name: "Check this example", code: task.check,
      expectedOutputExact: task.output
    }],
    hiddenTests: task.variation ? [{
      id: "rehearsal-variation", name: "Try other inputs", code: task.variation,
      expectedOutputExact: task.variationOutput ?? task.output
    }] : []
  };
}
