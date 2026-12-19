import { currentLabAttempt } from "./lab-language";
import { DEFAULT_ROLE_TARGET_ID, legacyCareerPathIdMap } from "@/content/roles";
import { createProofArtifactFromAttempt, formatProofArtifactVerifierOutput, normalizeCodeRunAttempt, sanitizeProofArtifactForDisclosure } from "@/domain/code-run";
import { classifyEvidenceTrust, isCommitHashLike, isUrlLike, normalizeTrustClassification } from "@/domain/evidence-trust";
import { advanceReviewItem, createReviewItem, recordReviewEvent, removeReviewItem, reviewKey, upsertReviewItem } from "@/domain/review";
import { createWeeklyReportSnapshot, upsertWeeklyReport } from "@/domain/weekly-report";
import type { CodeRunAttempt, ContentPack, EvidenceItem, EvidenceTestStatus, EvidenceType, Lesson, ProjectMission, ProofArtifact, Quiz, QuizAttempt, ReadmeStatus, ReviewRating, ReviewTargetType, UserProfile, UserProgress, WeeklyPlanTask } from "./types";

export type MissionProofCategory = "verification" | "artifact" | "documentation";

export interface MissionProofChecklistItem {
  id: string;
  label: string;
  required: boolean;
  complete: boolean;
  /**
   * What kind of evidence the requirement is. `verification`, `artifact`, and
   * README requirements must all be satisfied by one coherent submission;
   * `documentation` requirements (reflection) may be supplied separately.
   */
  category: MissionProofCategory;
}

interface EvidenceDraft {
  type: EvidenceType;
  title: string;
  body: string;
  linkedProjectMissionId?: string;
  linkedLessonId?: string;
  linkedSkillIds?: string[];
  uri?: string;
  repoUrl?: string;
  commitHash?: string;
  testStatus?: EvidenceTestStatus;
  artifactUri?: string;
  readmeStatus?: ReadmeStatus;
  deploymentUrl?: string;
  verifierOutput?: string;
  reflection?: string;
}

function uniqueValues(values: string[]): string[] {
  return Array.from(new Set(values));
}

export function isLessonSatisfied(progress: UserProgress, lessonId: string): boolean {
  return (progress.completedLessonIds || []).includes(lessonId) ||
         (progress.placedOutLessonIds || []).includes(lessonId);
}

export function isQuizSatisfied(progress: UserProgress, quizId: string): boolean {
  return (progress.completedQuizIds || []).includes(quizId) ||
         (progress.placedOutQuizIds || []).includes(quizId);
}

export function getSatisfiedLessonIds(progress: UserProgress): string[] {
  return Array.from(new Set([
    ...(progress.completedLessonIds || []),
    ...(progress.placedOutLessonIds || [])
  ]));
}

export function getSatisfiedQuizIds(progress: UserProgress): string[] {
  return Array.from(new Set([
    ...(progress.completedQuizIds || []),
    ...(progress.placedOutQuizIds || [])
  ]));
}

export function getProofCompletedLessonIds(progress: UserProgress): string[] {
  return progress.completedLessonIds || [];
}

// Durable achievements are earned once and never removed by history compaction.
// Bounded attempt history (see withTimestamp) is for recent activity only; a pass
// promotes into the durable set so later attempts, restarts, or role switches
// cannot erase earned completion.
function withDurableAchievement(targetId: string, durableIds: string[] | undefined): string[] {
  return uniqueValues([...(durableIds ?? []), targetId]);
}

function getDurableLessonMiniProjectIds(progress: UserProgress): string[] {
  return progress.durableLessonMiniProjectIds ?? [];
}

function getDurableQuizIds(progress: UserProgress): string[] {
  return progress.durableQuizIds ?? [];
}

function withTimestamp(progress: Omit<UserProgress, "updatedAt">, now: string): UserProgress {
  return {
    ...progress,
    profile: {
      ...progress.profile,
      updatedAt: progress.profile.updatedAt || now
    },
    completedLessonIds: uniqueValues(progress.completedLessonIds),
    completedLessonMiniProjectIds: uniqueValues(progress.completedLessonMiniProjectIds),
    completedQuizIds: uniqueValues(progress.completedQuizIds),
    placedOutLessonIds: uniqueValues(progress.placedOutLessonIds || []),
    placedOutQuizIds: uniqueValues(progress.placedOutQuizIds || []),
    completedProjectMissionIds: uniqueValues(progress.completedProjectMissionIds),
    completedProjectMissionDeliverableIds: uniqueValues(progress.completedProjectMissionDeliverableIds),
    completedProjectMissionPhaseIds: uniqueValues(progress.completedProjectMissionPhaseIds),
    durableLessonMiniProjectIds: uniqueValues(progress.durableLessonMiniProjectIds ?? []),
    durableQuizIds: uniqueValues(progress.durableQuizIds ?? []),
    weeklyPlanTaskIds: uniqueValues(progress.weeklyPlanTaskIds),
    codeRunAttempts: progress.codeRunAttempts.map(normalizeCodeRunAttempt).slice(0, 250),
    updatedAt: now
  };
}

type StoredEvidenceItem = Omit<EvidenceItem, "linkedSkillIds" | "testStatus" | "readmeStatus">
  & Partial<Pick<EvidenceItem, "linkedSkillIds" | "testStatus" | "readmeStatus" | "trust">>;

export function normalizeEvidenceItem(item: StoredEvidenceItem): EvidenceItem {
  // Prefer the persisted classification, but remap legacy values through the
  // shared provenance map so a historical record is never promoted to a
  // stronger claim than it originally made.
  const importedAt = item.importedAt ?? item.proofArtifact?.importedAt;
  const persistedTrust = importedAt
    ? item.proofArtifact ? "manual_verifier_output" : undefined
    : normalizeTrustClassification(item.trust);
  const inferredTrust = persistedTrust ?? classifyEvidenceTrust({
    proofArtifact: item.proofArtifact,
    repoUrl: item.repoUrl,
    commitHash: item.commitHash,
    verifierOutput: item.verifierOutput
  });

  return {
    ...item,
    linkedSkillIds: uniqueValues(item.linkedSkillIds ?? []),
    testStatus: item.testStatus ?? "unknown",
    readmeStatus: item.readmeStatus ?? "missing",
    trust: inferredTrust,
    ...(importedAt ? { importedAt } : {}),
    ...(item.proofArtifact ? { proofArtifact: sanitizeProofArtifactForDisclosure(item.proofArtifact) } : {})
  };
}

function optionalTrimmed(value?: string): string | undefined {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : undefined;
}

export function validateEvidenceDraft(draft: EvidenceDraft): string | null {
  if (draft.title.trim().length === 0 || draft.body.trim().length === 0) {
    return "Evidence needs a title and note.";
  }

  const repoUrl = optionalTrimmed(draft.repoUrl);
  const artifactUri = optionalTrimmed(draft.artifactUri);
  const deploymentUrl = optionalTrimmed(draft.deploymentUrl);
  const commitHash = optionalTrimmed(draft.commitHash);

  if (repoUrl && !isUrlLike(repoUrl)) {
    return "Repo URL must start with http:// or https://.";
  }

  if (artifactUri && !isUrlLike(artifactUri)) {
    return "Artifact link must start with http:// or https://.";
  }

  if (deploymentUrl && !isUrlLike(deploymentUrl)) {
    return "Deployment link must start with http:// or https://.";
  }

  if (commitHash && !isCommitHashLike(commitHash)) {
    return "Commit hash should be 7 to 40 hexadecimal characters.";
  }

  if (draft.testStatus === "passing" && !optionalTrimmed(draft.verifierOutput)) {
    return "Passing test evidence needs check output.";
  }

  return null;
}

function setMembership(values: string[], id: string, completed: boolean): string[] {
  const valueSet = new Set(values);

  if (completed) {
    valueSet.add(id);
  } else {
    valueSet.delete(id);
  }

  return Array.from(valueSet);
}

function createEvidenceItemFromProof(proof: ProofArtifact, now: string): EvidenceItem {
  return {
    id: `evidence-proof-${proof.sourceRunAttemptId}`,
    type: "test-output",
    title: `Code Lab proof: ${proof.lessonId}`,
    body: "Passing Run checks output captured automatically from the professional code lab.",
    linkedLessonId: proof.lessonId,
    linkedSkillIds: [],
    testStatus: "passing",
    readmeStatus: "missing",
    verifierOutput: formatProofArtifactVerifierOutput(proof),
    proofArtifact: proof,
    trust: "auto_verified_code_lab",
    createdAt: now
  };
}

export function createInitialProfile(now = new Date().toISOString()): UserProfile {
  return {
    roleTargetId: DEFAULT_ROLE_TARGET_ID,
    dashboardTourDismissed: false,
    createdAt: now,
    updatedAt: now
  };
}

export function dismissDashboardTour(progress: UserProgress, now = new Date().toISOString()): UserProgress {
  return withTimestamp({
    ...progress,
    profile: {
      ...progress.profile,
      dashboardTourDismissed: true,
      updatedAt: now
    }
  }, now);
}

function normalizeCareerPathId(roleTargetId?: string): string {
  if (!roleTargetId) {
    return DEFAULT_ROLE_TARGET_ID;
  }

  return legacyCareerPathIdMap[roleTargetId] ?? roleTargetId;
}

type StoredProgress = Omit<UserProgress, "profile" | "evidenceItems" | "quizAttempts" | "codeRunAttempts" | "completedLessonMiniProjectIds" | "completedProjectMissionDeliverableIds" | "completedProjectMissionPhaseIds" | "reviewItems" | "reviewEvents" | "weeklyReports" | "placedOutLessonIds" | "placedOutQuizIds" | "durableLessonMiniProjectIds" | "durableQuizIds">
  & { evidenceItems: StoredEvidenceItem[] }
  & Partial<Pick<UserProgress, "profile" | "quizAttempts" | "codeRunAttempts" | "completedLessonMiniProjectIds" | "completedProjectMissionDeliverableIds" | "completedProjectMissionPhaseIds" | "reviewItems" | "reviewEvents" | "weeklyReports" | "placedOutLessonIds" | "placedOutQuizIds" | "durableLessonMiniProjectIds" | "durableQuizIds">>;

export function ensureProgressProfile(progress: StoredProgress, now = new Date().toISOString()): UserProgress {
  const fallbackProfile = createInitialProfile(now);

  const completedLessonIds = progress.completedLessonIds ?? [];
  let placedOutLessonIds = progress.placedOutLessonIds ?? [];
  let placedOutQuizIds = progress.placedOutQuizIds ?? [];

  // Migration: learners who completed the old Level 0 anchor lesson are placed out of all Level 0 micro-lessons.
  // Also placed out of the new Level 1 micro-lessons, since lesson-python-values taught equivalent content.
  if (completedLessonIds.includes("lesson-python-values")) {
    const level0LessonIds = [
      "lesson-python-zero-files-folders",
      "lesson-python-zero-terminal",
      "lesson-python-zero-first-script",
      "lesson-python-zero-change-rerun",
      "lesson-python-zero-first-error"
    ];
    const level0QuizIds = [
      "quiz-python-zero-files-folders",
      "quiz-python-zero-terminal",
      "quiz-python-zero-first-script",
      "quiz-python-zero-change-rerun",
      "quiz-python-zero-first-error"
    ];
    // New Level 1 micro-lessons that replace lesson-python-values
    const level1MicroLessonIds = [
      "lesson-python-literals",
      "lesson-python-assignment",
      "lesson-python-print-values",
      "lesson-python-numbers",
      "lesson-python-strings",
      "lesson-python-fstrings"
    ];
    const level1MicroQuizIds = [
      "quiz-python-literals",
      "quiz-python-assignment",
      "quiz-python-print-values",
      "quiz-python-numbers",
      "quiz-python-strings",
      "quiz-python-fstrings"
    ];

    placedOutLessonIds = uniqueValues([...placedOutLessonIds, ...level0LessonIds, ...level1MicroLessonIds]);
    placedOutQuizIds = uniqueValues([...placedOutQuizIds, ...level0QuizIds, ...level1MicroQuizIds]);
  }

  // Migration: learners who completed the old monolithic functions lesson are placed out of the Level 3 micro-lessons.
  if (completedLessonIds.includes("lesson-python-functions")) {
    const level3MicroLessonIds = [
      "lesson-python-why-functions",
      "lesson-python-def-call",
      "lesson-python-parameters",
      "lesson-python-return",
      "lesson-python-print-vs-return"
    ];
    const level3MicroQuizIds = [
      "quiz-python-why-functions",
      "quiz-python-def-call",
      "quiz-python-parameters",
      "quiz-python-return",
      "quiz-python-print-vs-return"
    ];

    placedOutLessonIds = uniqueValues([...placedOutLessonIds, ...level3MicroLessonIds]);
    placedOutQuizIds = uniqueValues([...placedOutQuizIds, ...level3MicroQuizIds]);
  }

  // Migration: learners who completed the old traceback clinic lesson are placed out of the Level 4 micro-lessons.
  if (completedLessonIds.includes("lesson-python-traceback-clinic")) {
    const level4MicroLessonIds = [
      "lesson-python-read-traceback",
      "lesson-python-nameerror",
      "lesson-python-typeerror",
      "lesson-python-valueerror",
      "lesson-python-try-except"
    ];
    const level4MicroQuizIds = [
      "quiz-python-read-traceback",
      "quiz-python-nameerror",
      "quiz-python-typeerror",
      "quiz-python-valueerror",
      "quiz-python-try-except"
    ];

    placedOutLessonIds = uniqueValues([...placedOutLessonIds, ...level4MicroLessonIds]);
    placedOutQuizIds = uniqueValues([...placedOutQuizIds, ...level4MicroQuizIds]);
  }

  // Migration: promote every pass still visible in bounded history, plus any
  // recorded completion, into the durable achievement sets. This recovers
  // achievements that history compaction could otherwise erase; it never
  // fabricates an achievement that has no pass or recorded completion.
  // Even if a v11 read lost the row metadata, its embedded proof may
  // retain the import source. Recover that link before deriving credit.
  const importedRuns = new Map<string, string>();
  for (const item of progress.evidenceItems ?? []) {
    if (item.proofArtifact?.importedAt) {
      importedRuns.set(item.proofArtifact.sourceRunAttemptId, item.proofArtifact.importedAt);
    }
  }
  const runs = (progress.codeRunAttempts ?? []).map((attempt) => {
    const importedAt = attempt.importedAt ?? importedRuns.get(attempt.id);
    return importedAt ? { ...attempt, importedAt } : attempt;
  });
  const durableLessonMiniProjectIds = uniqueValues([
    ...(progress.durableLessonMiniProjectIds ?? []),
    ...(progress.completedLessonMiniProjectIds ?? []),
    ...runs
      // Imported attempts are assertions from another file. They may keep their
      // recorded grade and code, but they must not create a durable achievement
      // this device never executed.
      .filter((attempt) => !attempt.importedAt && (attempt.runMode ?? "run_checks") === "run_checks" && attempt.passed)
      .map((attempt) => attempt.lessonId)
  ]);
  const durableQuizIds = uniqueValues([
    ...(progress.durableQuizIds ?? []),
    ...(progress.completedQuizIds ?? []),
    ...(progress.quizAttempts ?? [])
      .filter((attempt) => attempt.passed && !attempt.importedAt)
      .map((attempt) => attempt.quizId)
  ]);

  return {
    ...progress,
    completedLessonIds,
    durableLessonMiniProjectIds,
    durableQuizIds,
    profile: {
      ...fallbackProfile,
      ...progress.profile,
      roleTargetId: normalizeCareerPathId(progress.profile?.roleTargetId),
      createdAt: progress.profile?.createdAt || progress.updatedAt || now,
      updatedAt: progress.profile?.updatedAt || progress.updatedAt || now
    },
    evidenceItems: (progress.evidenceItems ?? []).map(normalizeEvidenceItem),
    quizAttempts: progress.quizAttempts ?? [],
    codeRunAttempts: runs.map(normalizeCodeRunAttempt),
    completedLessonMiniProjectIds: progress.completedLessonMiniProjectIds ?? [],
    placedOutLessonIds,
    placedOutQuizIds,
    completedProjectMissionDeliverableIds: progress.completedProjectMissionDeliverableIds ?? [],
    completedProjectMissionPhaseIds: progress.completedProjectMissionPhaseIds ?? [],
    reviewItems: progress.reviewItems ?? [],
    reviewEvents: progress.reviewEvents ?? [],
    weeklyReports: progress.weeklyReports ?? []
  };
}

export function createInitialProgress(now = new Date().toISOString()): UserProgress {
  return {
    profile: createInitialProfile(now),
    completedLessonIds: [],
    completedLessonMiniProjectIds: [],
    durableLessonMiniProjectIds: [],
    completedQuizIds: [],
    durableQuizIds: [],
    placedOutLessonIds: [],
    placedOutQuizIds: [],
    completedProjectMissionIds: [],
    completedProjectMissionDeliverableIds: [],
    completedProjectMissionPhaseIds: [],
    evidenceItems: [],
    quizAttempts: [],
    codeRunAttempts: [],
    weeklyPlanTaskIds: [],
    reviewItems: [],
    reviewEvents: [],
    weeklyReports: [],
    updatedAt: now
  };
}

export function setRoleTarget(progress: UserProgress, roleTargetId: string, completedOnboarding = true, now = new Date().toISOString()): UserProgress {
  const normalizedRoleTargetId = normalizeCareerPathId(roleTargetId);

  return withTimestamp({
    ...progress,
    profile: {
      ...progress.profile,
      roleTargetId: normalizedRoleTargetId,
      onboardingCompletedAt: completedOnboarding ? progress.profile.onboardingCompletedAt ?? now : progress.profile.onboardingCompletedAt,
      updatedAt: now
    }
  }, now);
}

export function setLessonCompletion(progress: UserProgress, lessonId: string, completed: boolean, now = new Date().toISOString()): UserProgress {
  return withTimestamp({
    ...progress,
    completedLessonIds: setMembership(progress.completedLessonIds, lessonId, completed),
    reviewItems: completed
      ? upsertReviewItem(progress.reviewItems, "lesson", lessonId, now)
      : removeReviewItem(progress.reviewItems, "lesson", lessonId)
  }, now);
}

export function setLessonMiniProjectCompletion(progress: UserProgress, lessonId: string, completed: boolean, now = new Date().toISOString()): UserProgress {
  return withTimestamp({
    ...progress,
    completedLessonMiniProjectIds: setMembership(progress.completedLessonMiniProjectIds, lessonId, completed)
  }, now);
}

export function recordCodeRunAttempt(progress: UserProgress, attempt: CodeRunAttempt, now = new Date().toISOString()): UserProgress {
  // A retry has its own execution ID. Replaying a completed callback must
  // neither displace history nor create duplicate SQLite primary keys.
  if (progress.codeRunAttempts.some((entry) => entry.id === attempt.id)
    || progress.evidenceItems.some((entry) => entry.id === `evidence-proof-${attempt.id}`)) {
    return progress;
  }
  const normalizedAttempt = normalizeCodeRunAttempt(attempt);
  if (normalizedAttempt.importedAt) {
    return withTimestamp({
      ...progress,
      codeRunAttempts: [normalizedAttempt, ...progress.codeRunAttempts].slice(0, 250)
    }, now);
  }
  const proofArtifact = createProofArtifactFromAttempt(normalizedAttempt);
  const proofEvidence = proofArtifact ? createEvidenceItemFromProof(proofArtifact, now) : null;

  return withTimestamp({
    ...progress,
    codeRunAttempts: [normalizedAttempt, ...progress.codeRunAttempts].slice(0, 250),
    evidenceItems: proofEvidence ? [proofEvidence, ...progress.evidenceItems] : progress.evidenceItems,
    durableLessonMiniProjectIds: normalizedAttempt.runMode === "run_checks" && normalizedAttempt.passed
      ? withDurableAchievement(normalizedAttempt.lessonId, progress.durableLessonMiniProjectIds)
      : progress.durableLessonMiniProjectIds,
    completedLessonMiniProjectIds: setMembership(
      progress.completedLessonMiniProjectIds,
      normalizedAttempt.lessonId,
      normalizedAttempt.runMode === "run_checks" && normalizedAttempt.passed
    )
  }, now);
}

export function setQuizCompletion(progress: UserProgress, quizId: string, completed: boolean, now = new Date().toISOString()): UserProgress {
  return withTimestamp({
    ...progress,
    completedQuizIds: setMembership(progress.completedQuizIds, quizId, completed),
    reviewItems: completed
      ? upsertReviewItem(progress.reviewItems, "quiz", quizId, now)
      : removeReviewItem(progress.reviewItems, "quiz", quizId)
  }, now);
}

function missionDeliverableId(missionId: string, deliverableIndex: number): string {
  return `${missionId}:${deliverableIndex}`;
}

function missionPhaseId(missionId: string, phaseId: string): string {
  return `${missionId}:${phaseId}`;
}

export function setMissionDeliverableCompletion(progress: UserProgress, missionId: string, deliverableIndex: number, completed: boolean, now = new Date().toISOString()): UserProgress {
  return withTimestamp({
    ...progress,
    completedProjectMissionDeliverableIds: setMembership(
      progress.completedProjectMissionDeliverableIds,
      missionDeliverableId(missionId, deliverableIndex),
      completed
    )
  }, now);
}

export function setMissionPhaseCompletion(progress: UserProgress, missionId: string, phaseId: string, completed: boolean, now = new Date().toISOString()): UserProgress {
  return withTimestamp({
    ...progress,
    completedProjectMissionPhaseIds: setMembership(
      progress.completedProjectMissionPhaseIds,
      missionPhaseId(missionId, phaseId),
      completed
    )
  }, now);
}

export function hasVerifierBackedMissionEvidence(progress: UserProgress, missionId: string): boolean {
  return progress.evidenceItems.some((item) => (
    item.linkedProjectMissionId === missionId
    && item.testStatus === "passing"
    && Boolean(item.verifierOutput)
  ));
}

function readmeMeetsRequirement(actual: ReadmeStatus, required: ReadmeStatus): boolean {
  if (required === "missing") {
    return true;
  }

  if (required === "basic") {
    return actual === "basic" || actual === "complete";
  }

  return actual === "complete";
}

function getLinkedMissionEvidence(progress: UserProgress, missionId: string): EvidenceItem[] {
  return progress.evidenceItems.filter((item) => item.linkedProjectMissionId === missionId);
}

interface MissionRequirementDefinition {
  id: string;
  label: string;
  category: MissionProofCategory;
  required: boolean;
}

function missionRequirementDefinitions(requirements: ProjectMission["evidenceRequirements"]): MissionRequirementDefinition[] {
  return [
    { id: "repo-url", label: "Repo link", category: "artifact", required: requirements.repoUrl },
    { id: "commit-hash", label: "Commit hash", category: "verification", required: requirements.commitHash },
    { id: "passing-verifier", label: "Passing check output", category: "verification", required: requirements.passingVerifierOutput },
    { id: "readme-status", label: `README ${requirements.readmeStatus}`, category: "documentation", required: requirements.readmeStatus !== "missing" },
    { id: "artifact-or-deployment", label: "Artifact or deployment", category: "artifact", required: requirements.artifactOrDeployment },
    { id: "reflection", label: "Reflection", category: "documentation", required: requirements.reflection }
  ];
}

function evidenceSatisfiesRequirement(item: EvidenceItem, requirementId: string, requirements: ProjectMission["evidenceRequirements"]): boolean {
  switch (requirementId) {
    case "repo-url":
      return Boolean(item.repoUrl);
    case "commit-hash":
      return Boolean(item.commitHash);
    case "passing-verifier":
      return item.testStatus === "passing" && Boolean(item.verifierOutput);
    case "readme-status":
      return readmeMeetsRequirement(item.readmeStatus, requirements.readmeStatus);
    case "artifact-or-deployment":
      return Boolean(item.artifactUri || item.deploymentUrl);
    case "reflection":
      return Boolean(item.reflection) || item.body.trim().length >= 120;
    default:
      return false;
  }
}

/**
 * Mission proof must be traceable to one coherent submission. Repository,
 * revision, check output, README, and artifact requirements therefore have to
 * co-occur on a single evidence record — stitched-together fields from separate
 * records do not describe the same revision and are not accepted. Only the
 * reflection (supporting documentation) may come from a separate linked note.
 */
export function getMissionProofChecklist(progress: UserProgress, mission: ProjectMission): MissionProofChecklistItem[] {
  const linkedEvidence = getLinkedMissionEvidence(progress, mission.id);
  const requirements = mission.evidenceRequirements;
  const required = missionRequirementDefinitions(requirements).filter((definition) => definition.required);
  const bindingRequirements = required.filter((definition) => definition.id !== "reflection");

  const submission = linkedEvidence
    .map((item) => ({
      item,
      satisfied: bindingRequirements.filter((definition) => evidenceSatisfiesRequirement(item, definition.id, requirements)).length
    }))
    .sort((left, right) => right.satisfied - left.satisfied || Date.parse(right.item.createdAt) - Date.parse(left.item.createdAt))[0];

  const reflectionSatisfied = linkedEvidence.some((item) => evidenceSatisfiesRequirement(item, "reflection", requirements));

  return required.map((definition) => {
    const complete = definition.id === "reflection"
      ? reflectionSatisfied
      : bindingRequirements.length === 0
        ? true
        : Boolean(submission && evidenceSatisfiesRequirement(submission.item, definition.id, requirements));

    return { ...definition, complete };
  });
}

export interface MissionProofSummary {
  checklist: MissionProofChecklistItem[];
  documentationComplete: boolean;
  verificationProvided: boolean;
  meetsRequirements: boolean;
}

/**
 * Separates the three claims a mission award must not conflate: documentation
 * complete, verification evidence supplied, and the overall mission award.
 */
export function summarizeMissionProof(progress: UserProgress, mission: ProjectMission): MissionProofSummary {
  const checklist = getMissionProofChecklist(progress, mission);
  const documentation = checklist.filter((item) => item.category === "documentation");
  const verification = checklist.filter((item) => item.category === "verification");

  return {
    checklist,
    documentationComplete: documentation.every((item) => item.complete),
    verificationProvided: verification.every((item) => item.complete),
    meetsRequirements: checklist.length > 0 && checklist.every((item) => item.complete)
  };
}

export function missionEvidenceMeetsRequirements(progress: UserProgress, mission: ProjectMission): boolean {
  const linkedEvidence = progress.evidenceItems.filter((item) => item.linkedProjectMissionId === mission.id);

  if (linkedEvidence.length === 0) {
    return false;
  }

  const checklist = getMissionProofChecklist(progress, mission);
  return checklist.length > 0 && checklist.every((item) => item.complete);
}

export function areMissionDeliverablesComplete(progress: UserProgress, mission: ProjectMission): boolean {
  return mission.deliverables.every((_, index) => progress.completedProjectMissionDeliverableIds.includes(missionDeliverableId(mission.id, index)));
}

export function canCompleteMission(progress: UserProgress, mission: ProjectMission): boolean {
  return missionEvidenceMeetsRequirements(progress, mission);
}

export function getMissionSupportedLessonIds(mission: ProjectMission, lessons: Lesson[], content?: ContentPack): string[] {
  // Explicit mission curriculum references are the stable contract: adding or
  // reordering unrelated lessons must not change a mission's prerequisites.
  if (mission.curriculum && mission.curriculum.supportedLessonIds.length > 0) {
    const lessonIdSet = new Set(lessons.map((lesson) => lesson.id));
    const referencedLessonIds = mission.curriculum.supportedLessonIds.filter((lessonId) => lessonIdSet.has(lessonId));

    if (referencedLessonIds.length > 0) {
      return referencedLessonIds;
    }
  }

  const skillRelatedLessons = lessons.filter((lesson) => lesson.skillIds.some((skillId) => mission.skillIds.includes(skillId)));
  if (skillRelatedLessons.length > 0) {
    return skillRelatedLessons.map((lesson) => lesson.id);
  }

  if (content) {
    const moduleIdsForMissionTrack = new Set(content.modules.filter((moduleItem) => moduleItem.trackId === mission.trackId).map((moduleItem) => moduleItem.id));
    const trackLessons = lessons.filter((lesson) => moduleIdsForMissionTrack.has(lesson.moduleId));
    if (trackLessons.length > 0) {
      return trackLessons.map((lesson) => lesson.id);
    }
  }

  return lessons.map((lesson) => lesson.id);
}

export function isLessonVerifiedComplete(progress: UserProgress, lesson: Lesson): boolean {
  return progress.completedLessonMiniProjectIds.includes(lesson.id)
    && progress.completedQuizIds.includes(lesson.quizId);
}

export function isWeeklyTaskComplete(task: WeeklyPlanTask, progress: UserProgress): boolean {
  if (task.linkedLessonId) {
    return isLessonSatisfied(progress, task.linkedLessonId);
  }

  if (task.linkedProjectMissionId) {
    return progress.completedProjectMissionIds.includes(task.linkedProjectMissionId);
  }

  return progress.weeklyReports.length > 0;
}

/** Historical passes observed here. A draft still needs an exact snapshot match. */
export function getLocallyCheckedLessonIds(progress: UserProgress): string[] {
  const recent = progress.codeRunAttempts
    .filter((attempt) => currentLabAttempt(attempt) && !attempt.importedAt && (attempt.runMode ?? "run_checks") === "run_checks" && attempt.passed)
    .map((attempt) => attempt.lessonId);
  // A retained proof can outlive the bounded attempt list. Only corroborate an
  // existing award here. Evidence alone cannot generate lesson completion.
  const existing = new Set(getDurableLessonMiniProjectIds(progress));
  const retained = progress.evidenceItems.flatMap(item => {
    const proof = item.proofArtifact;
    return proof && currentLabAttempt(proof) && !item.importedAt && !proof.importedAt && proof.passed && proof.runMode === "run_checks"
      && item.trust === "auto_verified_code_lab" && proof.lessonId === item.linkedLessonId && existing.has(proof.lessonId)
      ? [proof.lessonId] : [];
  });
  return uniqueValues([...recent, ...retained]);
}

function deriveCompletedLessonMiniProjectIds(progress: UserProgress): string[] {
  return uniqueValues([...getDurableLessonMiniProjectIds(progress), ...getLocallyCheckedLessonIds(progress)]);
}

function deriveCompletedQuizIds(progress: UserProgress): string[] {
  const fromHistory = progress.quizAttempts
    .filter((attempt) => !attempt.importedAt && attempt.passed)
    .map((attempt) => attempt.quizId);
  return uniqueValues([...getDurableQuizIds(progress), ...fromHistory]);
}

function deriveCompletedLessonIds(content: ContentPack, progress: UserProgress): string[] {
  return content.lessons
    .filter((lesson) => isLessonVerifiedComplete(progress, lesson))
    .map((lesson) => lesson.id);
}

function deriveCompletedMissionIds(content: ContentPack, progress: UserProgress): string[] {
  return content.projectMissions
    .filter((mission) => {
      const supportedLessonIds = getMissionSupportedLessonIds(mission, content.lessons, content);
      const preparationComplete = supportedLessonIds.length === 0
        || supportedLessonIds.every((lessonId) => isLessonSatisfied(progress, lessonId));

      return preparationComplete && missionEvidenceMeetsRequirements(progress, mission);
    })
    .map((mission) => mission.id);
}

function deriveCompletedMissionDeliverableIds(content: ContentPack, completedMissionIds: string[]): string[] {
  return content.projectMissions.flatMap((mission) => {
    if (!completedMissionIds.includes(mission.id)) {
      return [];
    }

    return mission.deliverables.map((_deliverable, index) => missionDeliverableId(mission.id, index));
  });
}

function deriveCompletedMissionPhaseIds(content: ContentPack, completedMissionIds: string[]): string[] {
  return content.projectMissions.flatMap((mission) => {
    if (!completedMissionIds.includes(mission.id)) {
      return [];
    }

    return mission.phases.map((phase) => missionPhaseId(mission.id, phase.id));
  });
}

function deriveCompletedWeeklyTaskIds(content: ContentPack, progress: UserProgress): string[] {
  return content.weeklyPlan.tasks
    .filter((task) => isWeeklyTaskComplete(task, progress))
    .map((task) => task.id);
}

function reconcileReviewItems(content: ContentPack, progress: UserProgress, now: string): UserProgress["reviewItems"] {
  // Lesson and mission completion are derived only for the current path.
  // Suspend cards outside it instead of dropping their intervals and hints.
  // getReviewCards filters these out until the learner returns to that path.
  const activeLessons = new Set(content.lessons.map(lesson => lesson.id));
  const activeMissions = new Set(content.projectMissions.map(mission => mission.id));
  let reviewItems = progress.reviewItems.filter((item) => {
    if (item.targetType === "lesson") {
      return !activeLessons.has(item.targetId) || getProofCompletedLessonIds(progress).includes(item.targetId);
    }

    if (item.targetType === "quiz") {
      return progress.completedQuizIds.includes(item.targetId);
    }

    return !activeMissions.has(item.targetId) || progress.completedProjectMissionIds.includes(item.targetId);
  });

  for (const lessonId of getProofCompletedLessonIds(progress)) {
    reviewItems = upsertReviewItem(reviewItems, "lesson", lessonId, now);
  }

  for (const quizId of progress.completedQuizIds) {
    reviewItems = upsertReviewItem(reviewItems, "quiz", quizId, now);
  }

  for (const missionId of progress.completedProjectMissionIds) {
    reviewItems = upsertReviewItem(reviewItems, "mission", missionId, now);
  }

  return reviewItems;
}

export function reconcileDerivedProgress(content: ContentPack, progress: UserProgress, now = new Date().toISOString()): UserProgress {
  const completedLessonMiniProjectIds = deriveCompletedLessonMiniProjectIds(progress);
  const completedQuizIds = deriveCompletedQuizIds(progress);
  const withLessonInputs = {
    ...progress,
    completedLessonMiniProjectIds,
    completedQuizIds
  };
  const completedLessonIds = deriveCompletedLessonIds(content, withLessonInputs);
  const withLessons = {
    ...withLessonInputs,
    completedLessonIds
  };
  const completedProjectMissionIds = deriveCompletedMissionIds(content, withLessons);
  const withMissions = {
    ...withLessons,
    completedProjectMissionIds,
    completedProjectMissionDeliverableIds: deriveCompletedMissionDeliverableIds(content, completedProjectMissionIds),
    completedProjectMissionPhaseIds: deriveCompletedMissionPhaseIds(content, completedProjectMissionIds)
  };
  const nextProgress = {
    ...withMissions,
    // Re-normalize evidence trust on every reconcile so legacy persisted
    // classifications load through the current provenance map on the web
    // provider too (the native provider remaps earlier in ensureProgressProfile).
    evidenceItems: withMissions.evidenceItems.map(normalizeEvidenceItem),
    weeklyPlanTaskIds: deriveCompletedWeeklyTaskIds(content, withMissions)
  };

  return withTimestamp({
    ...nextProgress,
    reviewItems: reconcileReviewItems(content, nextProgress, now)
  }, now);
}

export function setMissionCompletion(progress: UserProgress, mission: ProjectMission, completed: boolean, now = new Date().toISOString()): UserProgress {
  if (completed && !canCompleteMission(progress, mission)) {
    return progress;
  }

  return withTimestamp({
    ...progress,
    completedProjectMissionIds: setMembership(progress.completedProjectMissionIds, mission.id, completed),
    reviewItems: completed
      ? upsertReviewItem(progress.reviewItems, "mission", mission.id, now)
      : removeReviewItem(progress.reviewItems, "mission", mission.id)
  }, now);
}

export function setWeeklyPlanTaskCompletion(progress: UserProgress, taskId: string, completed: boolean, now = new Date().toISOString()): UserProgress {
  return withTimestamp({
    ...progress,
    weeklyPlanTaskIds: setMembership(progress.weeklyPlanTaskIds, taskId, completed)
  }, now);
}

function availableHistoryId(prefix: string, rows: { id: string }[]): string {
  // Length stops increasing when the retained history reaches its cap. Two
  // callbacks can also share a millisecond on a low-resolution device clock.
  const used = new Set(rows.map(row => row.id));
  let suffix = rows.length + 1;
  while (used.has(`${prefix}-${suffix}`)) suffix++;
  return `${prefix}-${suffix}`;
}

export function addEvidenceItem(progress: UserProgress, draft: EvidenceDraft, now = new Date().toISOString()): UserProgress {
  const validationError = validateEvidenceDraft(draft);

  if (validationError) {
    throw new Error(validationError);
  }

  const evidenceItem: EvidenceItem = {
    id: availableHistoryId(`evidence-${now.replace(/[^0-9]/g, "")}`, progress.evidenceItems),
    type: draft.type,
    title: draft.title.trim(),
    body: draft.body.trim(),
    linkedProjectMissionId: draft.linkedProjectMissionId,
    linkedLessonId: draft.linkedLessonId,
    linkedSkillIds: uniqueValues(draft.linkedSkillIds ?? []),
    uri: optionalTrimmed(draft.uri),
    repoUrl: optionalTrimmed(draft.repoUrl),
    commitHash: optionalTrimmed(draft.commitHash),
    testStatus: draft.testStatus ?? "unknown",
    artifactUri: optionalTrimmed(draft.artifactUri),
    readmeStatus: draft.readmeStatus ?? "missing",
    deploymentUrl: optionalTrimmed(draft.deploymentUrl),
    verifierOutput: optionalTrimmed(draft.verifierOutput),
    reflection: optionalTrimmed(draft.reflection),
    // Manual submissions cannot select their own provenance. Only a passing
    // local execution may create a proof artifact.
    trust: classifyEvidenceTrust({
      repoUrl: optionalTrimmed(draft.repoUrl),
      commitHash: optionalTrimmed(draft.commitHash),
      verifierOutput: optionalTrimmed(draft.verifierOutput)
    }),
    createdAt: now
  };

  return withTimestamp({
    ...progress,
    evidenceItems: [evidenceItem, ...progress.evidenceItems]
  }, now);
}

/** An old score is still history. Never apply old indexes to revised content. */
export function getCurrentQuizAttempt(progress: UserProgress, quiz: Quiz): QuizAttempt | undefined {
  const latest = progress.quizAttempts.find(attempt => attempt.quizId === quiz.id);
  return latest && !latest.importedAt && latest.questionIds?.length === quiz.questions.length
    && quiz.questions.every((q, index) => q.id === latest.questionIds?.[index])
    ? latest : undefined;
}

export function submitQuizAttempt(progress: UserProgress, quiz: Quiz, selectedChoiceIndexes: number[], now = new Date().toISOString()): UserProgress {
  const correctAnswers = quiz.questions.filter((question, index) => question.correctChoiceIndex === selectedChoiceIndexes[index]).length;
  const score = quiz.questions.length === 0 ? 0 : Math.round((correctAnswers / quiz.questions.length) * 100);
  const valid = quiz.questions.length > 0 && selectedChoiceIndexes.length === quiz.questions.length
    && quiz.questions.every((q, index) => Number.isInteger(selectedChoiceIndexes[index])
      && selectedChoiceIndexes[index] >= 0 && selectedChoiceIndexes[index] < q.choices.length);
  if (!valid) return progress;
  const passed = score >= quiz.passingScore;
  const attempt: QuizAttempt = {
    id: availableHistoryId(`quiz-attempt-${quiz.id}-${now.replace(/[^0-9]/g, "")}`, progress.quizAttempts),
    quizId: quiz.id,
    selectedChoiceIndexes: [...selectedChoiceIndexes],
    questionIds: quiz.questions.map(question => question.id),
    score,
    passed,
    attemptedAt: now
  };

  return withTimestamp({
    ...progress,
    completedQuizIds: setMembership(progress.completedQuizIds, quiz.id, passed),
    durableQuizIds: passed
      ? withDurableAchievement(quiz.id, progress.durableQuizIds)
      : progress.durableQuizIds,
    quizAttempts: [attempt, ...progress.quizAttempts].slice(0, 250),
    reviewItems: passed || getDurableQuizIds(progress).includes(quiz.id)
      ? upsertReviewItem(progress.reviewItems, "quiz", quiz.id, now)
      : removeReviewItem(progress.reviewItems, "quiz", quiz.id)
  }, now);
}

/** Hint disclosure belongs to this pending review, even after a restart. */
export function markReviewHint(progress: UserProgress, targetType: ReviewTargetType, targetId: string, now = new Date().toISOString()): UserProgress {
  const key = reviewKey(targetType, targetId);
  const pending = progress.reviewItems.find(item => reviewKey(item.targetType, item.targetId) === key);
  if (!pending || pending.hintRevealed) return progress;
  return withTimestamp({
    ...progress,
    reviewItems: progress.reviewItems.map(item => item === pending ? { ...item, hintRevealed: true } : item)
  }, now);
}

export function recordReview(progress: UserProgress, targetType: ReviewTargetType, targetId: string, rating: ReviewRating, now = new Date().toISOString(), options: { assisted?: boolean } = {}): UserProgress {
  const key = reviewKey(targetType, targetId);
  const existingItem = progress.reviewItems.find((item) => reviewKey(item.targetType, item.targetId) === key)
    ?? createReviewItem(targetType, targetId, now);
  const assisted = existingItem.hintRevealed || options.assisted === true;
  const advancedItem = advanceReviewItem(existingItem, rating, now, assisted);
  delete advancedItem.hintRevealed;
  const reviewEvent = recordReviewEvent(advancedItem, rating, now, assisted);
  if (progress.reviewEvents.some(event => event.id === reviewEvent.id)) return progress;

  return withTimestamp({
    ...progress,
    reviewItems: [
      ...progress.reviewItems.filter((item) => reviewKey(item.targetType, item.targetId) !== key),
      advancedItem
    ],
    reviewEvents: [reviewEvent, ...progress.reviewEvents].slice(0, 250)
  }, now);
}

export function generateWeeklyReport(progress: UserProgress, content: ContentPack, now = new Date().toISOString()): UserProgress {
  const snapshot = createWeeklyReportSnapshot(content, progress, now);

  return withTimestamp({
    ...progress,
    weeklyReports: upsertWeeklyReport(progress.weeklyReports, snapshot)
  }, now);
}

export function fastTrackLessons(progress: UserProgress, lessonIds: string[], quizIds: string[], now = new Date().toISOString()): UserProgress {
  let updated = progress;
  for (const lessonId of lessonIds) {
    updated = setLessonCompletion(updated, lessonId, true, now);
    updated = setLessonMiniProjectCompletion(updated, lessonId, true, now);
  }
  for (const quizId of quizIds) {
    updated = setQuizCompletion(updated, quizId, true, now);
  }
  return updated;
}

export const PLACEMENT_BATCH_SIZE = 5;

export function placementSkip(progress: UserProgress, lessonIds: string[], quizIds: string[], now = new Date().toISOString()): UserProgress {
  // Reject stale callers that send a whole track or incomplete pairs.
  if (!lessonIds.length || lessonIds.length > PLACEMENT_BATCH_SIZE || lessonIds.length !== quizIds.length
    || lessonIds.some(id => !id) || quizIds.some(id => !id)
    || new Set(lessonIds).size !== lessonIds.length || new Set(quizIds).size !== quizIds.length) {
    return progress;
  }
  return withTimestamp({
    ...progress,
    placedOutLessonIds: uniqueValues([...(progress.placedOutLessonIds || []), ...lessonIds]),
    placedOutQuizIds: uniqueValues([...(progress.placedOutQuizIds || []), ...quizIds])
  }, now);
}
