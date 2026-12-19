import { labDraftId } from "@/domain/lab-language";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { contentPack } from "@/content/seed";
import { isLessonSatisfied } from "@/domain/progress";
import { getLessonsForRole } from "@/domain/role-routing";
import type { Lesson, UserProgress } from "@/domain/types";
import { editorDraftStore } from "@/storage/draft-store";

/** Drafts take priority among unfinished activities, preserving path order. */
export function chooseActivity(lessons: Lesson[], progress: UserProgress, draftIds: string[]) {
  const pending = lessons.filter(item => !isLessonSatisfied(progress, item.id));
  const stored = new Set(draftIds);
  const activeIds = lessons.filter(lesson =>
    stored.has(labDraftId(lesson.id, lesson.workshop.miniProject.runnerSpec.language))
  ).map(lesson => lesson.id);
  const draft = pending.find(item => activeIds.includes(item.id));
  return { next: draft ?? pending[0], resume: Boolean(draft), draftIds: activeIds };
}

export function useLessonResume(progress: UserProgress, active: boolean) {
  const [draftIds, setDraftIds] = useState<string[]>([]);
  useFocusEffect(useCallback(() => {
    if (!active) return;
    let current = true;
    void editorDraftStore.exportAll().then(drafts => {
      if (current) setDraftIds(Object.keys(drafts).filter(id => drafts[id].status === "draft"));
    }).catch(() => { if (current) setDraftIds([]); });
    return () => { current = false; };
  }, [active, progress.restoreTransactionId]));
  return chooseActivity(getLessonsForRole(contentPack, progress.profile.roleTargetId), progress, draftIds);
}
