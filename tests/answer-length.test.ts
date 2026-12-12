import { expect, it } from "vitest";
import { contentPack } from "@/content/seed";
import { createInitialProgress, submitQuizAttempt } from "@/domain/progress";

it("no fixed answer length rank passes an active checkpoint without reading the questions", () => {
  const active = new Set(contentPack.modules.flatMap(module => module.lessonIds));
  const quizzes = contentPack.quizzes.filter(quiz => active.has(quiz.lessonId));
  expect(quizzes.length).toBe(active.size);
  const shortcuts = [];
  for (const quiz of quizzes) {
    // Stable ties select the earlier choice. Include the middle rank to catch
    // a reversal where every distractor becomes longer than the right answer.
    for (const direction of [1, -1]) {
      const ordered = quiz.questions.map(({ choices }) => choices.map((text, index) => ({ text, index }))
        .sort((a, b) => direction * (b.text.length - a.text.length)));
      for (let rank = 0; rank < Math.min(...ordered.map(options => options.length)); rank++) {
        const selection = ordered.map(options => options[rank].index);
        const attempt = submitQuizAttempt(createInitialProgress(), quiz, selection).quizAttempts[0];
        if (attempt?.passed) shortcuts.push({ quiz: quiz.id, rank, direction });
      }
    }
  }
  expect(shortcuts).toEqual([]);
});
