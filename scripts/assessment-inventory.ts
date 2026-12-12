import type { ContentPack } from "../src/domain/types";

function terms(text: string): Set<string> {
  return new Set((text.toLowerCase().match(/[a-z0-9]+/g) ?? [])
    .filter(word => !/^(a|an|in|the|to|at|of|this|it|is|for|that|and|with|or)$/.test(word))
    .map(word => word.replace(/^([a-z]{4,}?)(?:ing|ed|s)$/, "$1")));
}

// Review candidates, not a semantic equivalence test. A shared term such as
// False can be a legitimate answer. Short code fragments retain punctuation.
function overlaps(left: Set<string>, right: Set<string>): boolean {
  if (Math.min(left.size, right.size) < 4) return false;
  let common = 0;
  for (const term of left) if (right.has(term)) common++;
  return 2 * common / (left.size + right.size) >= 0.8;
}

export function assessmentInventory(content: ContentPack) {
  const active = new Set(content.modules.flatMap(module => module.lessonIds));
  const lessons = content.lessons.filter(lesson => active.has(lesson.id)).map(lesson => {
    const quiz = content.quizzes.find(item => item.id === lesson.quizId && item.lessonId === lesson.id);
    if (!quiz) throw new Error(`Missing checkpoint for ${lesson.id}`);
    const { workshop, curriculum } = lesson;
    return {
      lessonId: lesson.id,
      title: lesson.title,
      moduleId: lesson.moduleId,
      skills: lesson.skillIds,
      difficulty: lesson.difficulty,
      requires: curriculum?.requires ?? [],
      prerequisites: workshop.prerequisites,
      teaches: curriculum?.teaches ?? [],
      objective: workshop.objective,
      example: workshop.workedExample,
      practice: workshop.guidedExercise,
      assessment: workshop.miniProject.goal,
      mission: workshop.missionConnection,
      misconceptions: workshop.misconceptionChecks,
      quizId: quiz.id,
      passingScore: quiz.passingScore,
      questions: quiz.questions.map(question => ({
        ...question,
        answer: question.choices[question.correctChoiceIndex],
        distractors: question.choices.filter((_, index) => index !== question.correctChoiceIndex)
      }))
    };
  });
  const questions = lessons.flatMap(lesson => lesson.questions);
  const fields = ["prompt", "answer", "explanation"] as const;
  const candidates = [];
  for (const field of fields) {
    const texts = questions.map(item => item[field].trim().replace(/\s+/g, " "));
    const tokens = texts.map(terms);
    for (let i = 0; i < questions.length; i++) {
      for (let j = 0; j < i; j++) {
        const exact = texts[i] === texts[j];
        if (exact || overlaps(tokens[i], tokens[j])) {
          candidates.push({ field, exact, first: questions[j].id, second: questions[i].id });
        }
      }
    }
  }
  return { activeLessons: lessons.length, activeQuestions: questions.length, lessons, candidates };
}
