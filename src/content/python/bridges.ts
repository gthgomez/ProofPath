// Short worked examples for prerequisites introduced by an exercise before
// the corresponding full lesson. Text only. These do not create lesson IDs.
export const bridges: Record<string, { idea: string; example: string; predict: string }> = {
  "strings-cleanup": {
    idea: "The value from input() is text, even when someone types digits. The editor uses a supplied string instead of waiting for a keyboard response. int turns a valid number in text into an integer.",
    example: 'typed = " 04 "\ncount = int(typed.strip())\nprint(count + 1)',
    predict: "Would the leading zero still be useful if 04 were a seat label?"
  },
  decisions: {
    idea: "The point of < faces the smaller value. Read <= as at most and >= as at least. A condition is a question with the answer True or False. Both conditions around and must be true.",
    example: 'age = 12\nmember = True\nprint(age >= 12 and member)',
    predict: "What changes if the member is eleven? What if membership ends?"
  },
  loops: {
    idea: "range gives you a sequence. The stop is left out. A while loop checks its condition again after each turn. Trace what changes before running one.",
    example: 'for step in range(1, 4):\n    print(step)\nleft = 2\nwhile left > 0:\n    left = left - 1\nprint(left)',
    predict: "Which line keeps the second loop from repeating forever?"
  },
  "why-functions": {
    idea: "A function is a named set of instructions. A parameter is a local name for an input. A return value can become the input to another step.",
    example: 'def add_one(score):\n    return score + 1\nprint(add_one(3))\nprint(add_one(7))',
    predict: "If the rule changes to add two points, how many places need editing?"
  },
  "file-input": {
    idea: "A with block releases a resource when the block ends, including during an error. Looping over the file gives you one line at a time. On your computer, create a small notes.txt beside your script for this example.",
    example: 'with open("notes.txt", encoding="utf-8") as notes:\n    for line in notes:\n        print(line.strip())',
    predict: "Which lines are inside the block? An empty file has no lines to print. File access is a desktop activity."
  },
  "dataclass-models": {
    idea: "A class describes the fields of a record. Calling the class creates one instance. The dot selects a field. A type annotation such as int describes what belongs there. It cannot reject an invalid value by itself.",
    example: 'from dataclasses import dataclass\n@dataclass\nclass Visit:\n    minutes: int\na = Visit(9)\nb = Visit(12)\nprint(a.minutes)',
    predict: "Does creating b change a? What rule would reject a negative time?"
  },
  "installable-cli": {
    idea: "An environment keeps the project's packages apart from other work. In your project folder create one using the Python command for your computer. Run only the matching line for your operating system after creation.",
    example: 'python -m venv .venv\n# Windows\n.venv\\Scripts\\python.exe -m pip --version\n# macOS or Linux\n.venv/bin/python -m pip --version',
    predict: "Does the printed path point into .venv? If it does not, stop before installing. These are terminal commands."
  },
  "sqlite-persistence": {
    idea: "A table contains rows. WHERE filters the rows before GROUP BY combines each topic. SUM adds the minutes in a group. COUNT counts rows. SQL executes here. Python database files belong on your computer.",
    example: "SELECT topic, COUNT(*), SUM(minutes)\nFROM sessions WHERE minutes > 0\nGROUP BY topic ORDER BY topic",
    predict: "If two rows for art have 9 and 11 minutes, how many output rows for art should you see?"
  },
  "api-client": {
    idea: "A client asks a service for data. A reply can fail in three ways. It can arrive too late, report an error status, or have the wrong fields despite a successful status. A fake client lets you choose each case offline.",
    example: 'reply = {"status": 200, "body": {}}\nprint(reply["status"] == 200)\nprint("minutes" in reply["body"])',
    predict: "Which question would catch missing minutes?"
  },
  "ci-precommit": {
    idea: "A change in your working folder is separate from the staged change prepared for a commit. In a disposable Git project inspect what would be included. Choose a single file, avoiding any personal settings or keys.",
    example: 'git status\ngit diff\ngit add reports.py\ngit diff --staged',
    predict: "If you edit reports.py after staging, where do those later edits appear? Compare the two diffs before committing."
  }
};
