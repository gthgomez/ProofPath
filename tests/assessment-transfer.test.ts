import { expect, it } from "vitest";
import { transferQuestions } from "@/content/transfer-questions";
import { contentPack } from "@/content/seed";
import { createInitialProgress, submitQuizAttempt } from "@/domain/progress";

const ids = new Set(contentPack.modules.flatMap(module => module.lessonIds));
const active = contentPack.quizzes.filter(quiz => ids.has(quiz.lessonId));

it("requires more than recurring answers or a fixed choice position in every active checkpoint", () => {
  const recurring = new Set([
    "When processing or inspecting session data",
    "A logic error from misunderstanding what the function returns",
    "Extract a helper function for the repeated logic",
    "It would produce a different output or error",
    "A small result plus check output",
    "Skipping the failure case"
  ]);
  for (const quiz of active) {
    const grade = (answers: number[]) =>
      submitQuizAttempt(createInitialProgress(), quiz, answers).quizAttempts[0]?.passed;
    const right = quiz.questions.map(q => q.correctChoiceIndex);
    const wrong = quiz.questions.map(q => (q.correctChoiceIndex + 1) % q.choices.length);
    const repeated = quiz.questions.map((q, index) => {
      const familiar = q.choices.findIndex(choice => recurring.has(choice));
      return familiar >= 0 ? familiar : wrong[index];
    });
    expect(grade(right), quiz.id).toBe(true);
    expect(grade(wrong), quiz.id).toBe(false);
    expect(grade(repeated), quiz.id).toBe(false);
    for (let slot = 0; slot < Math.min(...quiz.questions.map(q => q.choices.length)); slot++) {
      expect(grade(right.map(() => slot)), quiz.id).toBe(false);
    }
    expect(quiz.questions.map(q => q.id)).toEqual(quiz.questions.map((_, index) => `${quiz.id}-v3-${index + 1}`));
    if (quiz.id.startsWith("quiz-python-") && transferQuestions[quiz.id]) {
      expect(quiz.questions.length).toBeGreaterThanOrEqual(5);
    }
  }
});
