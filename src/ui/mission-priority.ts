import { getMissionSupportedLessonIds, isLessonSatisfied } from "@/domain/progress";
import type { ContentPack, UserProgress } from "@/domain/types";

/** Prioritize a project the learner can finish now, preserving path order for ties. */
export function recommendedMission(role: ContentPack, progress: UserProgress) {
  const unfinished = role.projectMissions.filter(item => !progress.completedProjectMissionIds.includes(item.id));
  return unfinished.find(mission =>
    getMissionSupportedLessonIds(mission, role.lessons, role).every(id => isLessonSatisfied(progress, id))
  ) ?? unfinished[0];
}
