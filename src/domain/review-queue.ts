import { findLesson, findMission } from "./content";
import { isReviewDue, reviewVariantKey } from "./review";
import type { ContentPack, ReviewItem, UserProgress } from "./types";
import { getProofCompletedLessonIds } from "./progress";

export interface ReviewCard {
  item: ReviewItem;
  title: string;
  subtitle: string;
  recallPrompt: string;
  answerHint?: string;
  repairPrompt: string;
  isDue: boolean;
}

function titleForItem(content: ContentPack, item: ReviewItem): string {
  if (item.targetType === "lesson") {
    return findLesson(content, item.targetId)?.title ?? item.targetId;
  }

  if (item.targetType === "quiz") {
    return content.quizzes.find((quiz) => quiz.id === item.targetId)?.title ?? item.targetId;
  }

  return findMission(content, item.targetId)?.title ?? item.targetId;
}

function subtitleForItem(item: ReviewItem): string {
  if (item.targetType === "lesson") {
    return "Lesson recall";
  }

  if (item.targetType === "quiz") {
    return "Checkpoint recall";
  }

  return "Mission recall";
}

function lessonRecallForItem(content: ContentPack, item: ReviewItem): Pick<ReviewCard, "recallPrompt" | "answerHint"> {
  const lesson = findLesson(content, item.targetId);
  const recallCards = lesson?.workshop.recallCards ?? [];

  if (recallCards.length === 0) {
    return { recallPrompt: "Recall the core idea and one desktop action before rereading the lesson." };
  }

  // Variant selection is deterministic from reviewVariantKey: lapsed items get
  // the debug/repair card; otherwise the repetition count rotates through the
  // cards so a delayed review presents a fresh variant, not always the first.
  const debugCardIndex = recallCards.findIndex((card) => card.type === "debug");
  if (reviewVariantKey(item).endsWith(":repair") && debugCardIndex >= 0) {
    return {
      recallPrompt: recallCards[debugCardIndex]!.prompt,
      answerHint: recallCards[debugCardIndex]!.answerHint
    };
  }

  const rotation = Number(reviewVariantKey(item).split(":v")[1] ?? "0");
  const selectedCard = recallCards[rotation % recallCards.length] ?? recallCards[0];

  return {
    recallPrompt: selectedCard.prompt,
    answerHint: selectedCard.answerHint
  };
}

function recallPromptForItem(content: ContentPack, item: ReviewItem, reviews: number): Pick<ReviewCard, "recallPrompt" | "answerHint"> {
  if (item.targetType === "mission") {
    const mission = findMission(content, item.targetId);
    const challenge = mission?.phases.find(phase => phase.id.endsWith("-verify"))?.tasks[0];
    return {
      recallPrompt: challenge
        ? `Explain how you would check this repair without opening the project. ${challenge}`
        : "Name the mission output, check command, and remaining gap without opening the mission first.",
      answerHint: mission?.verificationCommands.join(" · ")
    };
  }

  if (item.targetType === "quiz") {
    const quiz = content.quizzes.find(candidate => candidate.id === item.targetId);
    if (quiz?.questions.length) {
      const question = quiz.questions[(reviews + 1) % quiz.questions.length];
      return {
        recallPrompt: `${question.prompt.replace(/`{3}\w*\n?/g, "").trim()}\n${question.choices.join("  /  ")}\nExplain why one alternative fails.`,
        answerHint: `${question.choices[question.correctChoiceIndex]} · ${question.explanation}`
      };
    }
  }

  if (item.targetId === "lesson-python-zero-first-script" && item.lapses === 0) {
    const variants = [
      ["Write a line that prints Wait! without the quotes. Which characters are part of the message?", 'print("Wait!") keeps the exclamation mark inside the quotes.'],
      ["Print two lines, east and west. Which instruction runs first?", 'print("east") followed by print("west") on the next line.'],
      ['Repair print("dock) and predict the exact output.', 'Close the quote before the parenthesis. The output is dock.']
    ];
    const [recallPrompt, answerHint] = variants[Math.max(item.repetitions, reviews) % variants.length];
    return { recallPrompt, answerHint };
  }
  return lessonRecallForItem(content, item);
}

function repairPromptForItem(content: ContentPack, item: ReviewItem): string {
  if (item.lapses === 0) {
    return "Repair task appears after an Again review.";
  }

  if (item.targetType !== "lesson") {
    return "Repair task: add evidence or notes for the part that failed recall.";
  }

  const lesson = findLesson(content, item.targetId);
  const misconception = lesson?.workshop.misconceptionChecks[0];

  return misconception
    ? `Repair task: ${misconception.checkPrompt}`
    : "Repair task: add evidence or notes for the part that failed recall.";
}

function isReviewTargetCompleted(progress: UserProgress, item: ReviewItem): boolean {
  if (item.targetType === "lesson") {
    return getProofCompletedLessonIds(progress).includes(item.targetId);
  }

  if (item.targetType === "quiz") {
    return progress.completedQuizIds.includes(item.targetId);
  }

  return progress.completedProjectMissionIds.includes(item.targetId);
}

export function getReviewCards(content: ContentPack, progress: UserProgress, now = new Date().toISOString()): ReviewCard[] {
  const contentTargets = new Set([
    ...content.lessons.map((lesson) => `lesson:${lesson.id}`),
    ...content.quizzes.map((quiz) => `quiz:${quiz.id}`),
    ...content.projectMissions.map((mission) => `mission:${mission.id}`)
  ]);

  return progress.reviewItems
    .filter((item) => contentTargets.has(`${item.targetType}:${item.targetId}`))
    .filter((item) => isReviewTargetCompleted(progress, item))
    .map((item) => {
      const reviews = progress.reviewEvents.filter(event =>
        event.targetId === item.targetId && event.targetType === item.targetType);
      // A lapse is permanent history. Once the repair is recalled unaided,
      // resume varying the prompt without discarding the learner's history.
      const recovered = item.repetitions > 0 && reviews[0] && !reviews[0].assisted && reviews[0].rating !== "again";
      const promptItem = recovered && item.lapses
        ? { ...item, lapses: 0, repetitions: item.repetitions + 1 }
        : item;
      const recall = recallPromptForItem(content, promptItem, reviews.length);

      return {
        item,
        title: titleForItem(content, item),
        subtitle: reviews[0]?.assisted
          ? `${subtitleForItem(item)} · Hint used last time. Try unaided.`
          : subtitleForItem(item),
        recallPrompt: recall.recallPrompt,
        answerHint: recall.answerHint,
        repairPrompt: repairPromptForItem(content, item),
        isDue: isReviewDue(item, now)
      };
    })
    .sort((left, right) => Date.parse(left.item.dueAt) - Date.parse(right.item.dueAt));
}
