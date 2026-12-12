import { expect, it } from "vitest";
import { contentPack } from "@/content/seed";
import { assessmentInventory } from "../scripts/assessment-inventory";

it("reports all active items with their final response mapping, without private runner data", () => {
  const report = assessmentInventory(contentPack);
  const active = new Set(contentPack.modules.flatMap(module => module.lessonIds));
  expect(new Set(report.lessons.map(entry => entry.lessonId))).toEqual(active);
  expect(JSON.stringify(report)).not.toContain("hiddenTests");
  for (const lesson of report.lessons) {
    for (const question of lesson.questions) {
      expect(question.answer).toBe(question.choices[question.correctChoiceIndex]);
      expect(question.distractors).not.toContain(question.answer);
    }
  }
});

it("flags reused answers despite inflection and reordered words", () => {
  const quiz = contentPack.quizzes.find(entry => entry.lessonId === contentPack.modules[0].lessonIds[0])!;
  const replacement = structuredClone(quiz);
  const [a, b] = replacement.questions;
  a.choices[a.correctChoiceIndex] = "Extract a helper for repeated logic";
  b.choices[b.correctChoiceIndex] = "For repeated logic, extracting a helper";
  const report = assessmentInventory({
    ...contentPack, quizzes: contentPack.quizzes.map(entry => entry.id === quiz.id ? replacement : entry)
  });
  expect(report.candidates).toContainEqual({ field: "answer", exact: false, first: a.id, second: b.id });
});
