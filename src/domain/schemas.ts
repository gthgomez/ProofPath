import { z } from "zod";

const nonEmptyString = z.string().min(1);

export const hiddenCheckSummarySchema = z.object({
  total: z.number().int().nonnegative(),
  passed: z.number().int().nonnegative(),
  failed: z.number().int().nonnegative()
});

export const terminalEventSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("context"),
    cwd: nonEmptyString,
    file: nonEmptyString,
    language: z.enum(["python", "sql", "javascript", "typescript"])
  }),
  z.object({ type: z.literal("command"), text: nonEmptyString }),
  z.object({
    type: z.literal("phase"),
    label: nonEmptyString,
    status: z.enum(["pending", "active", "done", "failed", "skipped"])
  }),
  z.object({ type: z.literal("stdout"), text: z.string() }),
  z.object({ type: z.literal("stderr"), text: z.string() }),
  z.object({
    type: z.literal("diagnostic"),
    severity: z.enum(["info", "warning", "error"]),
    message: nonEmptyString,
    line: z.number().int().positive().optional()
  }),
  z.object({
    type: z.literal("result"),
    status: z.enum(["passed", "failed", "timeout", "policy_blocked"]),
    runtimeMs: z.number().int().nonnegative(),
    exitCode: z.number().int().optional(),
    reason: z.enum(["success", "syntax_error", "runtime_error", "check_failed", "timeout", "policy_blocked", "runner_error"])
  })
]);

export const problemDiagnosticSchema = z.object({
  id: nonEmptyString,
  severity: z.enum(["info", "warning", "error"]),
  source: z.enum(["parser", "runtime", "check", "policy", "system"]),
  message: nonEmptyString,
  beginnerExplanation: z.string().optional(),
  rawDetail: z.string().optional(),
  line: z.number().int().positive().optional(),
  column: z.number().int().positive().optional(),
  confidence: z.enum(["known", "estimated", "unknown"])
});

export const codeRunTestResultSchema = z.object({
  id: nonEmptyString,
  name: nonEmptyString,
  passed: z.boolean(),
  visible: z.boolean(),
  message: nonEmptyString
});

export const skillSchema = z.object({
  id: nonEmptyString,
  slug: nonEmptyString,
  name: nonEmptyString,
  category: z.enum(["workflow", "language", "data", "backend", "ai", "portfolio"])
});

export const skillEdgeSchema = z.object({
  fromSkillId: nonEmptyString,
  toSkillId: nonEmptyString,
  relationType: z.enum(["prerequisite", "supports", "extends"])
});

export const roleTargetSchema = z.object({
  id: nonEmptyString,
  title: nonEmptyString,
  summary: nonEmptyString,
  trackIds: z.array(nonEmptyString).min(1),
  default: z.boolean()
});

export const trackSchema = z.object({
  id: nonEmptyString,
  slug: nonEmptyString,
  title: nonEmptyString,
  summary: nonEmptyString,
  roleTargets: z.array(nonEmptyString).min(1),
  moduleIds: z.array(nonEmptyString).min(1),
  accentColor: nonEmptyString
});

export const moduleSchema = z.object({
  id: nonEmptyString,
  trackId: nonEmptyString,
  slug: nonEmptyString,
  title: nonEmptyString,
  summary: nonEmptyString,
  lessonIds: z.array(nonEmptyString).min(1),
  projectMissionIds: z.array(nonEmptyString),
  skillIds: z.array(nonEmptyString).min(1),
  sortOrder: z.number().int().nonnegative()
});

export const lessonWorkshopSchema = z.object({
  language: nonEmptyString,
  tools: z.array(nonEmptyString).min(1),
  synopsis: nonEmptyString,
  prerequisites: z.array(nonEmptyString).min(1),
  testingFocus: nonEmptyString,
  codeShape: z.string().optional(),
  practice: z.object({
    starterCode: nonEmptyString,
    expectedOutput: nonEmptyString,
    checkYourAnswer: nonEmptyString
  }),
  practiceReps: z.array(z.object({
    starterCode: nonEmptyString,
    expectedOutput: nonEmptyString,
    checkYourAnswer: nonEmptyString
  })).optional(),
  miniProject: z.object({
    title: nonEmptyString,
    goal: nonEmptyString,
    steps: z.array(nonEmptyString).min(2),
    deliverables: z.array(nonEmptyString).min(1),
    verifierCommand: nonEmptyString,
    expectedEvidence: nonEmptyString,
    projectConnection: nonEmptyString,
    tester: z.object({
      codeLabel: nonEmptyString,
      outputLabel: nonEmptyString,
      requiredCodeIncludes: z.array(nonEmptyString),
      requiredOutputIncludes: z.array(nonEmptyString).min(1),
      forbiddenOutputIncludes: z.array(nonEmptyString),
      successMessage: nonEmptyString,
      failureMessage: nonEmptyString
    }),
    runnerSpec: z.object({
      language: z.enum(["python", "sql", "javascript", "typescript"]),
      instructions: nonEmptyString,
      starterCode: nonEmptyString,
      setupCode: z.string().optional(),
      visibleTests: z.array(z.object({
        id: nonEmptyString,
        name: nonEmptyString,
        code: nonEmptyString,
        expectedOutputIncludes: z.array(nonEmptyString).optional(),
        expectedOutputExact: nonEmptyString.optional(),
        expectedOutputExactLines: z.array(nonEmptyString).optional(),
        expectedOutputExactSet: z.boolean().optional()
      })).min(1),
      hiddenTests: z.array(z.object({
        id: nonEmptyString,
        name: nonEmptyString,
        code: nonEmptyString,
        expectedOutputIncludes: z.array(nonEmptyString).optional(),
        expectedOutputExact: nonEmptyString.optional(),
        expectedOutputExactLines: z.array(nonEmptyString).optional(),
        expectedOutputExactSet: z.boolean().optional()
      })),
      expectedOutput: z.array(nonEmptyString),
      timeoutMs: z.number().int().positive(),
      memoryLimitMb: z.number().int().positive().optional(),
      allowNetwork: z.literal(false)
    })
  }),
  objective: nonEmptyString,
  whyItMatters: nonEmptyString,
  coreConcept: nonEmptyString,
  workedExample: nonEmptyString,
  commonMistakes: z.array(nonEmptyString).min(1),
  misconceptionChecks: z.array(z.object({
    mistake: nonEmptyString,
    repair: nonEmptyString,
    checkPrompt: nonEmptyString
  })).min(1),
  recallCards: z.array(z.object({
    id: nonEmptyString,
    type: z.enum(["explain", "debug", "transfer"]),
    prompt: nonEmptyString,
    answerHint: nonEmptyString
  })).min(3),
  guidedExercise: nonEmptyString,
  missionConnection: nonEmptyString,
  reflectionPrompt: nonEmptyString
});

export const proofOutputSchema = z.enum([
  "code_snapshot",
  "terminal_stdout",
  "terminal_stderr",
  "auto_code_run",
  "assertion_output",
  "test_output",
  "local_file",
  "csv_sample",
  "json_sample",
  "sqlite_schema",
  "api_fixture",
  "git_commit",
  "github_repo_url",
  "readme",
  "ci_run",
  "design_note",
  "reflection"
]);

export const runnerCapabilityIdSchema = z.enum([
  "runner.run_file",
  "runner.run_checks",
  "runner.hidden_checks",
  "runner.python.beginner_native_subset",
  "runner.python.pyodide",
  "runner.sql.sqlite_memory",
  "runner.no_network",
  "runner.no_filesystem_write",
  "runner.visible_terminal_transcript"
]);

export const curriculumMetadataSchema = z.object({
  level: z.number().int().nonnegative(),
  sequence: z.number().int().nonnegative(),
  version: nonEmptyString,
  lessonKind: z.enum(["concept_only", "simulated_terminal", "run_file", "debug_repair", "proof_pack"]).optional(),
  intentionalFailure: z.boolean().optional(),
  teaches: z.array(nonEmptyString),
  requires: z.array(nonEmptyString),
  reinforces: z.array(nonEmptyString).optional(),
  usesButDoesNotTeach: z.array(nonEmptyString).optional(),
  visibleCodeConcepts: z.array(nonEmptyString).optional(),
  quizConcepts: z.array(nonEmptyString).optional(),
  proofOutputs: z.array(proofOutputSchema).optional(),
  runnerCapabilities: z.array(runnerCapabilityIdSchema).optional(),
  replacesLessonIds: z.array(nonEmptyString).optional(),
  replacedByLessonIds: z.array(nonEmptyString).optional(),
  deprecated: z.boolean().optional(),
  preserveProgress: z.boolean().optional(),
  showInActivePath: z.boolean().optional(),
  showInReviewQueue: z.boolean().optional(),
  legacyEvidenceOnly: z.boolean().optional()
});

export const missionTypeSchema = z.enum([
  "local_micro",
  "terminal_output",
  "tested_function",
  "file_processing",
  "cli",
  "github_evidence",
  "sqlite_api",
  "production_capstone"
]);

export const missionCurriculumMetadataSchema = z.object({
  level: z.number().int().nonnegative(),
  missionType: missionTypeSchema,
  requires: z.array(nonEmptyString),
  supportedLessonIds: z.array(nonEmptyString),
  requiredLessonIds: z.array(nonEmptyString).optional(),
  requiredTrackIds: z.array(nonEmptyString).optional(),
  proofOutputs: z.array(proofOutputSchema),
  runnerCapabilities: z.array(runnerCapabilityIdSchema).optional(),
  requiresGitHubEvidence: z.boolean().optional(),
  capstoneDependencyMissionIds: z.array(nonEmptyString).optional()
});

export const lessonDepthStageSchema = z.enum([
  "learn",
  "practice",
  "code_lab",
  "checkpoint",
  "evidence",
  "review"
]);

export const conceptCapsuleSchema = z.object({
  conceptId: nonEmptyString,
  definition: nonEmptyString,
  mentalModel: nonEmptyString,
  syntaxShape: z.string().optional(),
  tinyExample: nonEmptyString,
  commonMistake: nonEmptyString,
  repairHint: nonEmptyString,
  usedIn: z.array(lessonDepthStageSchema)
});

export const codeWalkthroughNoteSchema = z.object({
  id: nonEmptyString,
  label: nonEmptyString,
  codeFragment: nonEmptyString,
  conceptIds: z.array(nonEmptyString),
  explanation: nonEmptyString,
  learnerShouldBeAbleToSay: nonEmptyString
});

export const guidedEditStepSchema = z.object({
  id: nonEmptyString,
  instruction: nonEmptyString,
  conceptIds: z.array(nonEmptyString),
  targetCodeFragment: z.string().optional(),
  expectedObservation: nonEmptyString,
  wrongTurnHint: nonEmptyString
});

export const errorClinicItemSchema = z.object({
  id: nonEmptyString,
  conceptIds: z.array(nonEmptyString),
  brokenExample: nonEmptyString,
  symptom: nonEmptyString,
  likelyCause: nonEmptyString,
  fixStrategy: nonEmptyString
});

export const codeLabBridgeSchema = z.object({
  story: nonEmptyString,
  usesConcepts: z.array(nonEmptyString),
  verifierOnlyConcepts: z.array(nonEmptyString).optional(),
  learnerOwns: z.array(nonEmptyString),
  checkerOwns: z.array(nonEmptyString),
  runExpectation: nonEmptyString
});

export const lessonDepthSchema = z.object({
  primaryConceptId: nonEmptyString,
  secondaryConceptIds: z.array(nonEmptyString),
  maxNewConcepts: z.number().int().positive(),
  conceptCapsules: z.array(conceptCapsuleSchema),
  codeWalkthrough: z.array(codeWalkthroughNoteSchema),
  guidedEdits: z.array(guidedEditStepSchema),
  errorClinic: z.array(errorClinicItemSchema),
  codeLabBridge: codeLabBridgeSchema,
  understandingProofPrompt: nonEmptyString,
  exitTicket: z.array(nonEmptyString)
});

export const lessonSchema = z.object({
  id: nonEmptyString,
  moduleId: nonEmptyString,
  slug: nonEmptyString,
  title: nonEmptyString,
  summary: nonEmptyString,
  bodyMarkdown: nonEmptyString,
  estimatedMinutes: z.number().int().positive(),
  difficulty: z.enum(["foundation", "applied", "portfolio"]),
  skillIds: z.array(nonEmptyString).min(1),
  quizId: nonEmptyString,
  desktopTask: nonEmptyString,
  evidencePrompt: nonEmptyString,
  workshop: lessonWorkshopSchema,
  curriculum: curriculumMetadataSchema.optional(),
  depth: lessonDepthSchema.optional()
}).superRefine((lesson, ctx) => {
  if (!lesson.curriculum?.deprecated && lesson.workshop.codeShape && lesson.workshop.codeShape.length < 20) {
    ctx.addIssue({
      path: ["workshop", "codeShape"],
      code: z.ZodIssueCode.custom,
      message: "Too small: expected string to have >=20 characters"
    });
  }
});

export const quizQuestionSchema = z.object({
  id: nonEmptyString,
  prompt: nonEmptyString,
  choices: z.array(nonEmptyString).min(2),
  correctChoiceIndex: z.number().int().nonnegative(),
  explanation: nonEmptyString,
  conceptIds: z.array(nonEmptyString).optional()
}).superRefine((question, context) => {
  if (question.correctChoiceIndex >= question.choices.length) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: "correctChoiceIndex must point at a choice"
    });
  }
});

export const quizSchema = z.object({
  id: nonEmptyString,
  lessonId: nonEmptyString,
  title: nonEmptyString,
  passingScore: z.number().min(0).max(100),
  questions: z.array(quizQuestionSchema).min(1)
});

export const missionEvidenceRequirementsSchema = z.object({
  repoUrl: z.boolean(),
  commitHash: z.boolean(),
  passingVerifierOutput: z.boolean(),
  readmeStatus: z.enum(["missing", "basic", "complete"]),
  artifactOrDeployment: z.boolean(),
  reflection: z.boolean()
});

export const projectMissionPhaseSchema = z.object({
  id: nonEmptyString,
  title: nonEmptyString,
  goal: nonEmptyString,
  tasks: z.array(nonEmptyString).min(1)
});

export const quizAttemptSchema = z.object({
  id: nonEmptyString,
  quizId: nonEmptyString,
  questionIds: z.array(nonEmptyString).optional(),
  selectedChoiceIndexes: z.array(z.number().int().nonnegative()),
  score: z.number().min(0).max(100),
  passed: z.boolean(),
  attemptedAt: nonEmptyString,
  importedAt: z.string().optional()
});

export const codeRunAttemptSchema = z.object({
  id: nonEmptyString,
  lessonId: nonEmptyString,
  language: z.enum(["python", "sql", "javascript", "typescript"]),
  runMode: z.enum(["run_file", "run_checks"]).default("run_checks"),
  command: z.string().default("proofpath checks"),
  codeSnapshot: nonEmptyString,
  stdout: z.string(),
  stderr: z.string(),
  passed: z.boolean(),
  score: z.number().min(0).max(100),
  runtimeMs: z.number().int().nonnegative(),
  testResults: z.array(codeRunTestResultSchema),
  hiddenCheckSummary: hiddenCheckSummarySchema.default({ total: 0, passed: 0, failed: 0 }),
  diagnostics: z.array(problemDiagnosticSchema).default([]),
  terminalTranscript: z.array(terminalEventSchema).default([]),
  sandboxDisclosureVersion: z.number().int().nonnegative().optional(),
  importedAt: z.string().optional(),
  createdAt: nonEmptyString
});

export const proofArtifactSchema = z.object({
  sourceRunAttemptId: nonEmptyString,
  lessonId: nonEmptyString,
  lessonVersion: z.string().optional(),
  missionId: z.string().optional(),
  language: z.enum(["python", "sql", "javascript", "typescript"]),
  runMode: z.literal("run_checks"),
  command: nonEmptyString,
  passed: z.boolean(),
  score: z.number().min(0).max(100).optional(),
  runtimeMs: z.number().int().nonnegative(),
  createdAt: nonEmptyString,
  stdout: z.string(),
  stderr: z.string(),
  visibleCheckResults: z.array(codeRunTestResultSchema),
  hiddenCheckSummary: hiddenCheckSummarySchema,
  codeHash: nonEmptyString,
  codeSnapshot: z.string().optional(),
  terminalTranscript: z.array(terminalEventSchema),
  sandboxDisclosureVersion: z.number().int().nonnegative().optional(),
  importedAt: z.string().optional()
});

export const projectMissionSchema = z.object({
  id: nonEmptyString,
  trackId: nonEmptyString,
  title: nonEmptyString,
  brief: nonEmptyString,
  difficulty: z.enum(["foundation", "applied", "portfolio"]),
  deliverables: z.array(nonEmptyString).min(1),
  acceptanceCriteria: z.array(nonEmptyString).min(1),
  phases: z.array(projectMissionPhaseSchema).min(1),
  starterPrompt: nonEmptyString,
  verificationCommands: z.array(nonEmptyString).min(1),
  expectedArtifacts: z.array(nonEmptyString).min(1),
  rubric: z.array(nonEmptyString).min(1),
  commonFailureModes: z.array(nonEmptyString).min(1),
  portfolioSummaryPrompt: nonEmptyString,
  evidenceRequirements: missionEvidenceRequirementsSchema,
  skillIds: z.array(nonEmptyString).min(1),
  curriculum: missionCurriculumMetadataSchema.optional()
});

export const evidenceItemSchema = z.object({
  id: nonEmptyString,
  type: z.enum(["repo", "commit", "test-output", "screenshot", "reflection", "deployment", "note"]),
  title: nonEmptyString,
  body: nonEmptyString,
  linkedProjectMissionId: z.string().optional(),
  linkedLessonId: z.string().optional(),
  linkedSkillIds: z.array(nonEmptyString).optional(),
  uri: z.string().optional(),
  repoUrl: z.string().optional(),
  commitHash: z.string().optional(),
  testStatus: z.enum(["unknown", "not-run", "passing", "failing"]).optional(),
  artifactUri: z.string().optional(),
  readmeStatus: z.enum(["missing", "basic", "complete"]).optional(),
  deploymentUrl: z.string().optional(),
  verifierOutput: z.string().optional(),
  reflection: z.string().optional(),
  proofArtifact: proofArtifactSchema.optional(),
  trust: z.enum([
    "auto_verified_code_lab",
    "reproduction_package_supplied",
    "manual_verifier_output",
    "manual_note",
    "independently_verified"
  ]).default("manual_note"),
  importedAt: z.string().optional(),
  createdAt: nonEmptyString
});

export const userProfileSchema = z.object({
  roleTargetId: nonEmptyString,
  onboardingCompletedAt: z.string().optional(),
  dashboardTourDismissed: z.boolean().optional(),
  createdAt: nonEmptyString,
  updatedAt: nonEmptyString
});

export const reviewItemSchema = z.object({
  hintRevealed: z.boolean().optional(),
  targetType: z.enum(["lesson", "quiz", "mission"]),
  targetId: nonEmptyString,
  dueAt: nonEmptyString,
  lastReviewedAt: z.string().optional(),
  intervalDays: z.number().int().positive(),
  repetitions: z.number().int().nonnegative(),
  easeFactor: z.number().min(1.3),
  lapses: z.number().int().nonnegative()
});

export const reviewEventSchema = z.object({
  importedAt: nonEmptyString.optional(),
  id: nonEmptyString,
  targetType: z.enum(["lesson", "quiz", "mission"]),
  targetId: nonEmptyString,
  rating: z.enum(["again", "hard", "good", "easy"]),
  reviewedAt: nonEmptyString,
  nextDueAt: nonEmptyString,
  intervalDays: z.number().int().positive(),
  assisted: z.boolean().optional()
});

export const weeklyReportSnapshotSchema = z.object({
  importedAt: nonEmptyString.optional(),
  id: nonEmptyString,
  weekStart: nonEmptyString,
  generatedAt: nonEmptyString,
  roleTargetId: nonEmptyString,
  readinessScore: z.number().min(0).max(100),
  lessonsCompleted: z.number().int().nonnegative(),
  quizzesCompleted: z.number().int().nonnegative(),
  missionsCompleted: z.number().int().nonnegative(),
  evidenceCount: z.number().int().nonnegative(),
  passingEvidenceCount: z.number().int().nonnegative(),
  reviewEventsCount: z.number().int().nonnegative(),
  summary: nonEmptyString,
  wins: z.array(nonEmptyString),
  risks: z.array(nonEmptyString),
  nextActions: z.array(nonEmptyString),
  portfolioSummary: z.string().optional(),
  portfolioBullets: z.array(nonEmptyString).optional(),
  projectGaps: z.array(nonEmptyString).optional(),
  portfolioMarkdown: z.string().optional()
});

export const userProgressSchema = z.object({
  profile: userProfileSchema.optional(),
  completedLessonIds: z.array(nonEmptyString),
  completedLessonMiniProjectIds: z.array(nonEmptyString).optional(),
  durableLessonMiniProjectIds: z.array(nonEmptyString).optional(),
  completedQuizIds: z.array(nonEmptyString),
  durableQuizIds: z.array(nonEmptyString).optional(),
  placedOutLessonIds: z.array(nonEmptyString).optional().default([]),
  placedOutQuizIds: z.array(nonEmptyString).optional().default([]),
  completedProjectMissionIds: z.array(nonEmptyString),
  completedProjectMissionDeliverableIds: z.array(nonEmptyString).optional(),
  completedProjectMissionPhaseIds: z.array(nonEmptyString).optional(),
  evidenceItems: z.array(evidenceItemSchema),
  quizAttempts: z.array(quizAttemptSchema).optional(),
  codeRunAttempts: z.array(codeRunAttemptSchema).optional(),
  weeklyPlanTaskIds: z.array(nonEmptyString),
  reviewItems: z.array(reviewItemSchema).optional(),
  reviewEvents: z.array(reviewEventSchema).optional(),
  weeklyReports: z.array(weeklyReportSnapshotSchema).optional(),
  restoreTransactionId: nonEmptyString.optional(),
  updatedAt: nonEmptyString
});

export const weeklyPlanTaskSchema = z.object({
  id: nonEmptyString,
  title: nonEmptyString,
  detail: nonEmptyString,
  linkedLessonId: z.string().optional(),
  linkedProjectMissionId: z.string().optional(),
  minutes: z.number().int().positive()
});

export const weeklyPlanSchema = z.object({
  id: nonEmptyString,
  weekStart: nonEmptyString,
  headline: nonEmptyString,
  tasks: z.array(weeklyPlanTaskSchema).min(1)
});

export const contentPackSchema = z.object({
  skills: z.array(skillSchema).min(1),
  skillEdges: z.array(skillEdgeSchema),
  tracks: z.array(trackSchema).min(1),
  modules: z.array(moduleSchema).min(1),
  lessons: z.array(lessonSchema).min(1),
  quizzes: z.array(quizSchema).min(1),
  projectMissions: z.array(projectMissionSchema).min(1),
  weeklyPlan: weeklyPlanSchema
});
