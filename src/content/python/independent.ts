import { defaultRunnerSpec } from "./shared";

type Challenge = {
  title: string;
  goal: string;
  hint: string;
  example: string;
  check: string;
  unseen: string;
};

export const challenges: Record<string, Challenge> = {
  numbers: {
    title: "Shopping basket",
    goal: "A bag costs 4 coins. Set price to 4 and quantity to 3. Store their product in cost and print cost. Then experiment with a new quantity in Run file. Restore 3 for this check.",
    hint: "Multiply with *. If the quantity doubles, what should happen to cost?",
    example: "hours = 2\nrate = 5\npay = hours * rate\nprint(pay)",
    check: "assert cost == 12, 'Three bags should cost 12 coins'",
    unseen: "assert price == 4\nassert quantity == 3"
  },
  "strings-cleanup": {
    title: "Ticket counter",
    goal: 'A ticket machine sends digits as text. int("7") turns the text into the number 7. Set raw to " 12 ". Use strip() to remove edge spaces, then call int() on the cleaned text. Store the number in tickets. Print tickets + 1.',
    hint: "On a desktop, input() reads text even for digits. Here raw stands in for typed input. Adding 1 should give 13, not the text 121.",
    example: 'typed = " 7 "\nseats = int(typed.strip())\nprint(seats + 2)',
    check: "assert tickets == 12, 'Turn the cleaned text into an integer'",
    unseen: "assert raw == ' 12 '\nassert type(tickets) is int"
  },
  lists: {
    title: "Change the backpack",
    goal: 'Make bag hold "map" and "rope" in that order. To change an existing position, write a list and index to the left of =, as in colors[0] = "red". Replace the second item of bag with "key". Print the first item.',
    hint: "The first position is 0. Assigning to one position changes the existing list. This is called mutation.",
    example: 'shelf = ["book", "pen"]\nshelf[1] = "pencil"\nprint(shelf[0])',
    check: "assert bag == ['map', 'key'], 'Keep the map and replace only the rope'",
    unseen: "assert len(bag) == 2"
  },
  decisions: {
    title: "Library pass",
    goal: "The word and combines two conditions. Both must be true for the answer to be True. Set age to 12 and member to True. Store in allowed whether age is at least 12 and the person is a member. Print allowed.",
    hint: "First evaluate the age rule. Now try a member aged 11 and a nonmember aged 12. Which condition fails for each?",
    example: "coins = 5\nopen_now = True\ncan_buy = coins >= 4 and open_now\nprint(can_buy)",
    check: "assert allowed is True, 'Exactly 12 qualifies with membership'",
    unseen: "assert age == 12 and member is True"
  },
  loops: {
    title: "Game rewards",
    goal: "range(start, stop) gives consecutive numbers up to but excluding stop. For example, range(2, 5) gives 2, 3, 4. Start coins at 0. Use a for loop over range(1, 5) to add each round number. Print the total after the loop.",
    hint: "range stops before its second number. Start the total once, before the loop. Which round changes 6 into 10?",
    example: "score = 0\nfor turn in range(1, 4):\n    score = score + turn\nprint(score)",
    check: "assert coins == 10, 'Include round four, but stop before five'",
    unseen: "assert type(coins) is int"
  },
  "foundation-capstone": {
    title: "Savings goal",
    goal: "A while loop checks a question before each pass. Read while points < 8: as “repeat while points is below 8”. Indent the update so the value changes on every pass. Start savings at 0. While savings is below 15, add 4. After the loop, print the first total that reaches or passes 15.",
    hint: "If the amount never changes, the loop never stops. Write the totals on paper, checking the question each time. Would a goal of 16 stop at the same amount? What about 17?",
    example: "points = 0\nwhile points < 8:\n    points = points + 3\nprint(points)",
    check: "assert savings == 16, 'Stop as soon as the goal is met'",
    unseen: "assert type(savings) is int"
  },
  return: {
    title: "Shield damage",
    goal: "Write damage(hit, shield). Return the amount left after the shield absorbs the hit, with a minimum of zero. Leave the parameters local to the function.",
    hint: "The caller needs a number it can reuse. A shield larger than the hit should leave zero damage.",
    example: "def change(paid, price):\n    if paid < price:\n        return 0\n    return paid - price",
    check: "assert damage(9, 4) == 5, 'Return the difference to the caller'",
    unseen: "assert damage(4, 7) == 0\nassert damage(3, 3) == 0\nassert damage(17, 0) == 17"
  },
  "try-except": {
    title: "Expense entry",
    goal: "Write amount(text) to convert whole-number text to an integer. Return None for invalid text. Keep zero as a valid expense.",
    hint: "Catch ValueError around the conversion. A missing amount and a valid zero mean different things.",
    example: "def seats(text):\n    try:\n        return int(text)\n    except ValueError:\n        return -1",
    check: "assert amount('8') == 8, 'Return a number for valid digits'",
    unseen: "assert amount('') is None\nassert amount('free') is None\nassert amount('0') == 0"
  },
  "json-reports": {
    title: "Temperature report",
    goal: "Write report(celsius) to return JSON text containing one field named celsius with its numeric value.",
    hint: "Build the dictionary before converting it. Can a reader recover the original number?",
    example: "import json\ndef points(value):\n    return json.dumps({'score': value})",
    check: "import json\nassert json.loads(report(20)) == {'celsius': 20}",
    unseen: "import json\nassert json.loads(report(-5)) == {'celsius': -5}\nassert json.loads(report(0)) == {'celsius': 0}"
  },
  "oop-service": {
    title: "Virtual pet",
    goal: "Define Pet with energy starting at zero. Calling feed(n) should increase that pet’s energy by n. Two pets must keep separate totals.",
    hint: "Use self.energy to keep the value with one pet. Feed the same pet twice.",
    example: "class Wallet:\n    def __init__(self):\n        self.coins = 0\n    def earn(self, n):\n        self.coins += n",
    check: "pet = Pet()\nassert pet.energy == 0\npet.feed(2)\nassert pet.energy == 2",
    unseen: "a, b = Pet(), Pet()\na.feed(3)\na.feed(5)\nassert (a.energy, b.energy) == (8, 0)"
  },
  "api-caching": {
    title: "Weather freshness",
    goal: "Write fresh(age, limit) to return True only for nonnegative ages strictly below the freshness limit. Use minutes for both values.",
    hint: "A reading exactly at the limit has expired. A negative age means the clock is wrong.",
    example: "def in_stock(count, capacity):\n    return 0 < count and count <= capacity",
    check: "assert fresh(2, 5) is True\nassert fresh(5, 5) is False",
    unseen: "assert fresh(-1, 3) is False\nassert fresh(0, 3) is True\nassert fresh(4, 3) is False"
  },
  "monitoring-basics": {
    title: "Health signal",
    goal: "Write alert(failures, total). Return True when at least half of requests failed, False otherwise and None for no traffic.",
    hint: "No requests means there is no sample. Handle that case before you divide.",
    example: "def average(points, games):\n    if games == 0:\n        return None\n    return points / games",
    check: "assert alert(2, 4) is True\nassert alert(1, 4) is False",
    unseen: "assert alert(0, 0) is None\nassert alert(3, 5) is True\nassert alert(0, 7) is False"
  }
};

// Fixed-data practice verifies a result only. Independent functions also face changed inputs.
const outputs: Record<string, string> = {
  numbers: "12", "strings-cleanup": "13", lists: "map", decisions: "True", loops: "10", "foundation-capstone": "16"
};
export function independentSpec(key: string) {
  const task = challenges[key]!;
  const output = outputs[key];
  const spec = defaultRunnerSpec("python", "", task.goal, task.check, output ? [output] : []);
  const visible = spec.visibleTests[0]!;
  return {
    ...spec,
    visibleTests: [{ ...visible, name: "Try the stated example", expectedOutputExact: output }],
    hiddenTests: [{ id: "practice-variation", name: "Check the result", code: task.unseen }]
  };
}
