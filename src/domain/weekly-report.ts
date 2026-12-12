import { getRelevantReviewEvents } from "./review";
import { getMissionsForRole, getLessonsForRole } from "./role-routing";
import type { ContentPack, UserProgress, WeeklyReportSnapshot } from "./types";
import { calculateReadinessScore } from "./readiness";

function weekStartFor(isoDate: string): string {
  const date = new Date(isoDate);
  const day = date.getUTCDay();
  const diff = day === 0 ? -6 : 1 - day;
  date.setUTCDate(date.getUTCDate() + diff);
  date.setUTCHours(0, 0, 0, 0);
  return date.toISOString().slice(0, 10);
}

function countKnown(ids: string[], knownIds: Set<string>): number {
  return ids.filter((id) => knownIds.has(id)).length;
}

function relevantEvidence(content: ContentPack, progress: UserProgress) {
  const lessonIds = new Set(content.lessons.map((lesson) => lesson.id));
  const missionIds = new Set(content.projectMissions.map((mission) => mission.id));

  return progress.evidenceItems.filter((item) => {
    if (!item.linkedLessonId && !item.linkedProjectMissionId) {
      return false;
    }

    return (item.linkedLessonId ? lessonIds.has(item.linkedLessonId) : true)
      && (item.linkedProjectMissionId ? missionIds.has(item.linkedProjectMissionId) : true);
  });
}

export function createWeeklyReportSnapshot(content: ContentPack, progress: UserProgress, now = new Date().toISOString()): WeeklyReportSnapshot {
  const lessonIds = new Set(content.lessons.map((lesson) => lesson.id));
  const quizIds = new Set(content.quizzes.map((quiz) => quiz.id));
  const missionIds = new Set(content.projectMissions.map((mission) => mission.id));
  const evidence = relevantEvidence(content, progress);
  const passingEvidence = evidence.filter((item) => item.testStatus === "passing" && Boolean(item.verifierOutput));
  const start = Date.parse(weekStartFor(now));
  const thisWeek = (timestamp: string) => Date.parse(timestamp) >= start && Date.parse(timestamp) <= Date.parse(now);
  const reviewEvents = getRelevantReviewEvents(content, progress)
    .filter(event => !event.importedAt && thisWeek(event.reviewedAt));
  const assisted = reviewEvents.filter(event => event.assisted).length;
  const weeklyAttempts = progress.quizAttempts.filter(attempt =>
    quizIds.has(attempt.quizId) && !attempt.importedAt && thisWeek(attempt.attemptedAt)).length;
  const weeklyChecks = progress.codeRunAttempts.filter(attempt =>
    lessonIds.has(attempt.lessonId) && !attempt.importedAt && attempt.runMode === "run_checks" && thisWeek(attempt.createdAt)).length;
  const readiness = calculateReadinessScore(content, progress, now);
  const lessonsCompleted = countKnown(progress.completedLessonIds, lessonIds);
  const quizzesCompleted = countKnown(progress.completedQuizIds, quizIds);
  const missionsCompleted = countKnown(progress.completedProjectMissionIds, missionIds);
  const wins: string[] = [];
  const risks: string[] = [];
  const nextActions: string[] = [];
  const completedMissions = content.projectMissions.filter((mission) => progress.completedProjectMissionIds.includes(mission.id));
  const completedMissionTitles = completedMissions.map((mission) => mission.title);
  const portfolioBullets = completedMissions.slice(0, 4).map((mission) => {
    const missionEvidence = passingEvidence.find((item) => item.linkedProjectMissionId === mission.id);
    const origin = missionEvidence?.importedAt ? "imported history"
      : missionEvidence?.trust === "auto_verified_code_lab" ? "local check"
        : missionEvidence?.trust === "reproduction_package_supplied" ? "supplied reproduction details" : "self-report";
    const proof = missionEvidence?.repoUrl ? `${origin} at ${missionEvidence.repoUrl}` : origin;
    return `Built ${mission.title}; showed ${mission.skillIds.length} skills with ${proof}.`;
  });
  const projectGaps = content.projectMissions
    .filter((mission) => !progress.completedProjectMissionIds.includes(mission.id))
    .slice(0, 3)
    .map((mission) => `${mission.title}: ${mission.acceptanceCriteria[0]}`);
  const portfolioSummary = completedMissionTitles.length > 0
    ? `Cumulative portfolio evidence covers ${completedMissionTitles.join(", ")}.`
    : "No completed project mission is portfolio-ready yet.";

  if (lessonsCompleted > 0) {
    wins.push(`${lessonsCompleted} lessons completed so far on this path.`);
  }

  if (passingEvidence.length > 0) {
    wins.push(`${passingEvidence.length} passing evidence items recorded to date.`);
  }

  if (reviewEvents.length > 0) {
    wins.push(`${reviewEvents.length} recall reviews logged this week (UTC).`);
  }

  if (missionsCompleted === 0) {
    risks.push("No career-path project mission is complete yet.");
    const nextMission = getMissionsForRole(content, progress.profile.roleTargetId)
      .find((mission) => !progress.completedProjectMissionIds.includes(mission.id));
    if (nextMission) {
      nextActions.push(`Complete mission: ${nextMission.title}.`);
    }
  }

  if (passingEvidence.length === 0) {
    risks.push("No passing check-backed evidence is attached to this career path.");
    nextActions.push("Attach one repo or check output with passing test status.");
  }

  if (reviewEvents.length === 0) {
    risks.push("No local recall review logged this week.");
    const nextLesson = getLessonsForRole(content, progress.profile.roleTargetId)
      .find((lesson) => progress.completedLessonIds.includes(lesson.id));
    nextActions.push(nextLesson ? `Review completed lesson: ${nextLesson.title}.` : "Complete one lesson to unlock recall review.");
  }

  if (nextActions.length === 0) {
    nextActions.push("Keep the loop: complete one mission, add check-backed evidence, then review it.");
  }

  const snapshot: WeeklyReportSnapshot = {
    id: `weekly-report-${progress.profile.roleTargetId}-${weekStartFor(now)}`,
    weekStart: weekStartFor(now),
    generatedAt: now,
    roleTargetId: progress.profile.roleTargetId,
    readinessScore: readiness.score,
    lessonsCompleted,
    quizzesCompleted,
    missionsCompleted,
    evidenceCount: evidence.length,
    passingEvidenceCount: passingEvidence.length,
    reviewEventsCount: reviewEvents.length,
    summary: `Retained records this week on this device (UTC) · Checks ${weeklyChecks} · Checkpoint attempts ${weeklyAttempts} · Reviews with hints ${assisted} · Without recorded hints ${reviewEvents.length - assisted}. All time · ${readiness.score}% practice score and ${passingEvidence.length} passing evidence item${passingEvidence.length === 1 ? "" : "s"}.`,
    wins: wins.length > 0 ? wins : ["Started the week with a clear career path."],
    risks,
    nextActions: nextActions.slice(0, 3),
    portfolioSummary,
    portfolioBullets,
    projectGaps
  };

  return {
    ...snapshot,
    portfolioMarkdown: [
      `# ProofPath Portfolio Report - ${snapshot.weekStart}`,
      "",
      `## Summary`,
      snapshot.portfolioSummary ?? snapshot.summary,
      "",
      "## Project history and evidence sources",
      ...(portfolioBullets.length > 0 ? portfolioBullets.map((bullet) => `- ${bullet}`) : ["- No portfolio-ready project bullets yet."]),
      "",
      "## Current Gaps",
      ...(projectGaps.length > 0 ? projectGaps.map((gap) => `- ${gap}`) : ["- No open project gaps for this career path."]),
      "",
      "## Next Actions",
      ...snapshot.nextActions.map((action) => `- ${action}`)
    ].join("\n")
  };
}

export function upsertWeeklyReport(reports: WeeklyReportSnapshot[], snapshot: WeeklyReportSnapshot): WeeklyReportSnapshot[] {
  return [snapshot, ...reports.filter((report) => report.id !== snapshot.id)];
}
