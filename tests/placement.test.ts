import { expect, it } from "vitest";
import { contentPack } from "@/content/seed";
import { applyPlacement, buildPlacement, scorePlacement } from "@/domain/placement";
import { createInitialProgress, ensureProgressProfile, placementSkip, reconcileDerivedProgress, setRoleTarget } from "@/domain/progress";
import { getNextLessonForRole, getPathNodes } from "@/domain/role-routing";

it("advances only the assessed group, preserves it on restart and offers a later challenge", () => {
  const initial = createInitialProgress();
  const questions = buildPlacement(contentPack, "track-python", initial);
  expect(questions).toHaveLength(5);
  const keys = questions.map(q => q.correctIndex);
  const result = scorePlacement(questions, keys);
  expect(result.passed).toBe(true);
  const placed = reconcileDerivedProgress(contentPack, placementSkip(initial, result.lessonIds, result.quizIds));
  const next = getNextLessonForRole(contentPack, placed);
  expect(getPathNodes(contentPack, "track-python", placed).find(n => n.status === "current")?.id).toBe(next?.id);
  expect(placed.placedOutLessonIds).toHaveLength(5);
  expect(placed.completedLessonIds).toEqual([]);
  expect(placed.completedQuizIds).toEqual([]);
  expect(placed.completedProjectMissionIds).toEqual([]);
  const switched = setRoleTarget(placed, "path-ai-product-engineering");
  const reopened = ensureProgressProfile(JSON.parse(JSON.stringify(switched)));
  const nextQuestions = buildPlacement(contentPack, "track-python", reopened);
  expect(nextQuestions[0]?.lessonId).toBe(next?.id);
  expect(nextQuestions.some(q => placed.placedOutLessonIds.includes(q.lessonId))).toBe(false);
  for (const answers of [[], keys.slice(1), [-1, ...keys.slice(1)]]) {
    const failed = scorePlacement(questions, answers);
    expect(failed.passed).toBe(false);
    expect(failed.lessonIds).toEqual([]);
    expect(failed.gaps.length).toBeGreaterThan(0);
  }
});

it("cannot skip unsupported lessons or accept a whole track from an outdated caller", () => {
  const initial = createInitialProgress();
  expect(scorePlacement(buildPlacement(contentPack, "unknown", initial), []).passed).toBe(false);
  expect(buildPlacement({ ...contentPack, quizzes: [] }, "track-python", initial)).toEqual([]);
  const lessons = contentPack.modules.filter(m => m.trackId === "track-python").flatMap(m => m.lessonIds);
  expect(placementSkip(initial, lessons, lessons.map(id => id.replace("lesson-", "quiz-")))).toBe(initial);
  expect(ensureProgressProfile({ ...initial, placedOutLessonIds: lessons }).placedOutLessonIds).toEqual(lessons);
});

it("re-scores the current path and rejects mismatched or stale placement requests", () => {
  const initial = createInitialProgress();
  const items = buildPlacement(contentPack, "track-python", initial);
  const ids = items.map(item => item.lessonId);
  const quizzes = items.map(item => item.quizId);
  const answers = items.map(item => item.correctIndex);
  const placed = applyPlacement(initial, contentPack, ids, quizzes, answers);
  expect(placed.placedOutLessonIds).toEqual(ids);
  expect(placed.completedLessonIds).toEqual([]);
  expect(placed.durableQuizIds).toEqual([]);
  expect(placed.reviewItems).toEqual([]);
  expect(applyPlacement(placed, contentPack, ids, quizzes, answers)).toBe(placed);
  expect(applyPlacement(initial, contentPack, ids, [...quizzes].reverse(), answers)).toBe(initial);
  expect(applyPlacement(initial, contentPack, ids, quizzes, answers.map(answer => (answer + 1) % 3))).toBe(initial);
  expect(applyPlacement(initial, contentPack, ids.slice(1), quizzes.slice(1), answers.slice(1))).toBe(initial);
  const offPath = buildPlacement(contentPack, "track-ml", initial);
  expect(offPath.length).toBeGreaterThan(0);
  expect(applyPlacement(initial, contentPack, offPath.map(q => q.lessonId), offPath.map(q => q.quizId),
    offPath.map(q => q.correctIndex))).toBe(initial);
});
