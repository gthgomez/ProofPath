import { getLessonsForModule, getModulesForTrack } from "./content";
import { isLessonSatisfied, PLACEMENT_BATCH_SIZE } from "./progress";
import type { ContentPack, UserProgress } from "./types";

export interface PlacementQuestion {
  prompt: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
  lessonId: string;
  quizId: string;
  skill: string;
  lessonTitle: string;
}

/** A diagnostic advances only through the next contiguous group of untested skills. */
export function buildPlacement(content: ContentPack, trackId: string, progress: UserProgress): PlacementQuestion[] {
  const questions: PlacementQuestion[] = [];
  const lessons = getModulesForTrack(content, trackId).flatMap(module => getLessonsForModule(content, module.id));
  for (const lesson of lessons) {
    if (isLessonSatisfied(progress, lesson.id)) continue;
    const quiz = content.quizzes.find(entry => entry.id === lesson.quizId && entry.lessonId === lesson.id);
    const question = quiz?.questions[0];
    // No diagnostic cannot be interpreted as permission to skip a prerequisite.
    if (!question || !question.choices[question.correctChoiceIndex]) break;
    questions.push({
      prompt: question.prompt,
      choices: question.choices,
      correctIndex: question.correctChoiceIndex,
      explanation: question.explanation,
      lessonId: lesson.id,
      quizId: lesson.quizId,
      skill: lesson.title,
      lessonTitle: lesson.title
    });
    if (questions.length === PLACEMENT_BATCH_SIZE) break;
  }
  return questions;
}

export function scorePlacement(questions: PlacementQuestion[], answers: number[]) {
  const gaps = questions.filter((q, index) => q.correctIndex !== answers[index]).map(q => q.skill);
  const passed = questions.length > 0 && questions.length <= PLACEMENT_BATCH_SIZE && answers.length === questions.length && gaps.length === 0;
  return {
    passed,
    gaps,
    skills: questions.filter((q, index) => q.correctIndex === answers[index]).map(q => q.skill),
    lessonIds: passed ? questions.map(q => q.lessonId) : [],
    quizIds: passed ? questions.map(q => q.quizId) : []
  };
}
