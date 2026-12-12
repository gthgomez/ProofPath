import type { LessonRunnerSpec } from "@/domain/types";
import { defaultRunnerSpec } from "./shared";

function printingTask(goal: string, starter: string, lines: string[]): LessonRunnerSpec {
  const spec = defaultRunnerSpec("python", starter, goal, "# Compare your printed lines in order.", lines);
  return {
    ...spec,
    visibleTests: spec.visibleTests.map((check) => ({
      ...check,
      name: goal,
      expectedOutputExact: lines.join("\n")
    }))
  };
}

export const firstScriptRepair = printingTask(
  "Repair the missing quote so the script prints lake.",
  'print("lake)\n',
  ["lake"]
);

export const firstScriptTransfer = printingTask(
  "Print north on the first line and south! on the second. Include the exclamation mark.",
  "# Write your own two-line sign.\n",
  ["north", "south!"]
);

export const firstScriptRetry = printingTask(
  "Print Ready? on the first line and Go! on the second. Match the punctuation.",
  "# Close the first message. Write the second line yourself.\nprint(\"Ready?)\n",
  ["Ready?", "Go!"]
);
