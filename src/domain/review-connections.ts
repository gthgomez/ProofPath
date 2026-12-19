import { reviewConnections } from "@/content/python/review-connections";
import type { ContentPack, UserProgress } from "./types";
import type { ReviewCard } from "./review-queue";

/** Extend selected spaced recalls without creating a second grade or changing
 * the schedule of the earlier lesson. Repair and first recall stay focused. */
export function getReviewConnection(content: ContentPack, progress: UserProgress, card: ReviewCard) {
  const { item } = card;
  if (!card.isDue || item.targetType !== "lesson" || item.repetitions < 1 || !card.answerHint) return;
  const pair = reviewConnections.find(connection => `lesson-python-${connection.lesson}` === item.targetId);
  if (!pair) return;

  const earlierId = `lesson-python-${pair.earlier}`;
  const current = content.lessons.findIndex(lesson => lesson.id === item.targetId);
  const earlier = content.lessons.findIndex(lesson => lesson.id === earlierId);
  if (earlier < 0 || earlier >= current || !progress.completedLessonIds.includes(earlierId)) return;
  return { title: content.lessons[earlier].title, prompt: pair.prompt, hint: pair.hint };
}
