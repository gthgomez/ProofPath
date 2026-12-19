// Static worked examples only. These frames never read the editor or award credit.
type RecordOfMinutes = { minutes: number };
type Value = number | RecordOfMinutes | number[] | RecordOfMinutes[];

interface Frame {
  line: number;
  note: string;
  values: Record<string, Value>;
  output?: string;
  scope?: string;
}

export interface PythonExample {
  lessons: string[];
  title: string;
  code: string[];
  frames: Frame[];
  alternatives: string[];
  explanation: string;
}

const rows = [{ minutes: 10 }, { minutes: 20 }, { minutes: 30 }];
const loopFrames: Frame[] = [
  { line: 1, values: { rows }, note: "Each pair of braces holds one study session." },
  { line: 2, values: { rows, total: 0 }, note: "Start at zero once, before visiting the sessions." }
];
let total = 0;
for (const row of rows) {
  loopFrames.push({ line: 3, values: { rows, row, total }, note: "Take the next session. The running total stays where you left it." });
  const previous = total;
  total += row.minutes;
  loopFrames.push({ line: 4, values: { rows, row, total }, note: `Add ${row.minutes} minutes to ${previous}. The new total is ${total}.` });
}
loopFrames.push({
  line: 5, values: { rows, row: rows[rows.length - 1], total }, output: String(total),
  note: "All three sessions are counted. The last line sits outside the loop, so it prints once."
});

export const pythonExamples: PythonExample[] = [
  {
    lessons: ["zero-files-folders", "zero-first-script", "zero-change-rerun"],
    title: "What appears on screen?",
    code: ['print("Hi")', 'print("Sam")'],
    frames: [
      { line: 1, values: {}, note: "The first print shows the text between the quotes.", output: "Hi" },
      { line: 2, values: {}, note: "The second print starts a new line.", output: "Hi\nSam" }
    ],
    alternatives: ["Hi Sam", '"Hi"\n"Sam"'],
    explanation: "Each print starts a separate line. The quotes mark the text and disappear from the output."
  },
  {
    lessons: ["assignment", "print-values"],
    title: "Reuse the same name",
    code: ["coins = 4", "coins = 2", "print(coins)"],
    frames: [
      { line: 1, values: { coins: 4 }, note: "The name coins holds 4." },
      { line: 2, values: { coins: 2 }, note: "Replace the old value with 2." },
      { line: 3, values: { coins: 2 }, note: "Display the latest value.", output: "2" }
    ],
    alternatives: ["4", "6"],
    explanation: "Each assignment replaces the previous value. There is no addition here."
  },
  {
    lessons: ["numbers"],
    title: "Follow a name as its value changes",
    code: ["coins = 4", "coins = coins + 2", "print(coins)"],
    frames: [
      { line: 1, values: { coins: 4 }, note: "The name coins now holds 4." },
      { line: 2, values: { coins: 6 }, note: "Read the old value first. Add 2, then store 6 under the same name." },
      { line: 3, values: { coins: 6 }, note: "Display the latest value.", output: "6" }
    ],
    alternatives: ["4", "2"],
    explanation: "Python adds 2 to the old value of 4 before storing the result."
  },
  {
    lessons: ["lists"],
    title: "Find an item by its position",
    code: ["scores = [6, 9, 4]", "print(scores[1])"],
    frames: [
      { line: 1, values: { scores: [6, 9, 4] }, note: "Store the scores in order. The first position is numbered 0." },
      { line: 2, values: { scores: [6, 9, 4] }, note: "Position 1 holds the second score.", output: "9" }
    ],
    alternatives: ["6", "4"],
    explanation: "Positions start at 0. Counting 0, 1 brings you to the second score."
  },
  {
    lessons: ["dicts"],
    title: "Read a value by name",
    code: ['row = {"minutes": 15}', 'print(row["minutes"])'],
    frames: [
      { line: 1, values: { row: { minutes: 15 } }, note: "Pair the key minutes with the number 15." },
      { line: 2, values: { row: { minutes: 15 } }, note: "Look up the value stored under minutes.", output: "15" }
    ],
    alternatives: ["minutes", "0"],
    explanation: "The key is the label. Looking up that label gives you the stored number."
  },
  {
    lessons: ["list-of-dicts"],
    title: "Choose the row, then the field",
    code: ['rows = [{"minutes": 10}, {"minutes": 20}]', "row = rows[1]", 'print(row["minutes"])'],
    frames: [
      { line: 1, values: { rows: rows.slice(0, 2) }, note: "Two sessions are stored in order." },
      { line: 2, values: { rows: rows.slice(0, 2), row: rows[1] }, note: "Position 1 selects the second session." },
      { line: 3, values: { rows: rows.slice(0, 2), row: rows[1] }, note: "Read minutes from that session.", output: "20" }
    ],
    alternatives: ["10", "30"],
    explanation: "The first lookup picks the second session. The next lookup reads its minutes."
  },
  {
    lessons: ["loops", "foundation-capstone"],
    title: "Watch the total grow",
    code: [`rows = ${JSON.stringify(rows)}`, "total = 0", "for row in rows:", '    total = total + row["minutes"]', "print(total)"],
    frames: loopFrames,
    alternatives: ["30", "10\n30\n60"],
    explanation: "The total keeps all three additions. Only the final value prints because print is outside the loop."
  },
  {
    lessons: ["def-call"],
    title: "When does the greeting appear?",
    code: ["def greet():", '    print("Hi")', "greet()"],
    frames: [
      { line: 1, values: {}, note: "Define greet. Its indented line waits for a call." },
      { line: 3, values: {}, note: "Call greet. Now jump into its body." },
      { line: 2, values: {}, scope: "Inside greet", output: "Hi", note: "The indented line runs once for this call." }
    ],
    alternatives: ["greet", "Hi\nHi"],
    explanation: "Defining greet saves the instructions. Calling it once prints one greeting."
  },
  {
    lessons: ["parameters"],
    title: "Give each call a new value",
    code: ["def show(n):", "    print(n)", "show(4)", "show(7)"],
    frames: [
      { line: 1, values: {}, note: "Define show with one input named n." },
      { line: 3, values: {}, note: "Call show with 4." },
      { line: 2, values: { n: 4 }, scope: "Inside show", output: "4", note: "The first call uses 4 for n." },
      { line: 4, values: {}, output: "4", note: "The first call finished. Call show again with 7." },
      { line: 2, values: { n: 7 }, scope: "Inside show", output: "4\n7", note: "The second call uses 7 for n." }
    ],
    alternatives: ["4\n4", "7"],
    explanation: "Each call uses its own value for n. Both calls print a line."
  },
  {
    lessons: ["return", "print-vs-return", "functions-capstone"],
    title: "Follow a call into a function and back",
    code: ["def double(n):", "    return n + n", "score = double(4)", "print(score)"],
    frames: [
      { line: 1, values: {}, note: "Define double. Its indented line waits until someone calls it." },
      { line: 3, values: {}, note: "Call double with 4. The assignment waits for an answer." },
      { line: 2, values: { n: 4 }, scope: "Inside double", note: "The local name n holds 4. Return 4 + 4 to the waiting line. Nothing prints yet." },
      { line: 3, values: { score: 8 }, note: "Back in the main script, store the returned 8 in score. The local name n is gone." },
      { line: 4, values: { score: 8 }, output: "8", note: "Only print displays the answer." }
    ],
    alternatives: ["4", "8\n8"],
    explanation: "Returning sends 8 back to the caller. Only the final print shows it."
  }
];

export function exampleForLesson(lessonId: string): PythonExample | undefined {
  return pythonExamples.find(example => example.lessons.some(suffix => lessonId === `lesson-python-${suffix}`));
}
