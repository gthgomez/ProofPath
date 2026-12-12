import type { CodeRunAttempt, LessonRunnerSpec } from "@/domain/types";

export interface PracticeAction {
  /** Copy only on an explicit request. Existing work needs a second choice. */
  open(source: string, replace: boolean): "loaded" | "conflict" | "busy";
  /** Native-only. Run a file through the bridge without touching the graded editor. */
  runFile?(source: string, finish: (output: string) => void): void;
}

export interface CodeLabProps {
  afterStatus?: import("react").ReactNode;
  practiceLabel?: string;
  /** Render the pending check action in the lesson footer instead of duplicating it. */
  footerAction?: import("react").Ref<{ runChecks(): void }>;
  onBusyChange?: (running: boolean) => void;
  attemptHistory?: CodeRunAttempt[];
  /** True when this lesson has a durable passing achievement (may predate history compaction). */
  historicalAchievement?: boolean;
  practiceAction?: import("react").Ref<PracticeAction>;
  isSaving: boolean;
  latestRun?: CodeRunAttempt;
  lessonId: string;
  onRunPassed: (attempt: CodeRunAttempt) => void;
  runnerSpec: LessonRunnerSpec;
}
