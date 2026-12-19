import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { contentPack } from "@/content/seed";
import { exampleForLesson, pythonExamples } from "@/domain/python-trace";

// Instrument only these fixed, first-party teaching snippets, never editor content.
// Capture bindings after an assignment, inside each iteration and at call/return.
function observe(code: string[]) {
  const program = [
    "import json, io, sys",
    "sys.stdout = io.StringIO()",
    "def _record(line, names):",
    "    values = {k: v for k, v in names.items() if not k.startswith('_') and not callable(v)}",
    "    print(json.dumps(dict(line=line, values=values, output=sys.stdout.getvalue().rstrip())), file=sys.__stdout__)",
    "def _example():"
  ];
  code.forEach((line, index) => {
    const indent = "    " + line.match(/^ */)![0];
    const record = `${indent}_record(${index + 1}, locals())`;
    const assignmentCall = /^\w+ = \w+\(/.test(line.trim());
    const before = /^(def |return |(?!print\()\w+\()/.test(line.trim()) || assignmentCall;
    if (before) program.push(record);
    program.push("    " + line);
    if (line.startsWith("for ")) program.push("    " + record);
    else if (!before || assignmentCall) program.push(record);
  });
  program.push("_example()");
  return execFileSync(process.env.PYTHON ?? "python3", ["-I", "-c", program.join("\n")], { encoding: "utf8" })
    .trim().split(/\r?\n/).map(line => JSON.parse(line));
}

describe("Worked Python traces", () => {
  it.each(pythonExamples)("matches Python line order, values and output for $title", example => {
    expect(observe(example.code)).toEqual(example.frames.map(({ line, values, output }) => ({ line, values, output: output ?? "" })));
    const answer = example.frames.at(-1)?.output;
    expect(answer).toBeTruthy();
    expect(new Set([...example.alternatives, answer]).size).toBe(3);
    for (const suffix of example.lessons) {
      const id = "lesson-python-" + suffix;
      expect(contentPack.lessons.some(lesson => lesson.id === id)).toBe(true);
      expect(exampleForLesson(id)).toBe(example);
    }
  });
});
