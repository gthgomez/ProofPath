import { createContext, useContext, useState, type PropsWithChildren } from "react";
import type { UserProgress } from "@/domain/types";
import { useProgress } from "@/state/progress-provider";
import { BodyText, ButtonShell, MutedText, Panel, Row, SectionTitle } from "./primitives";

type Goal = "check" | "recall";
interface Session {
  start: number;
  goal: Goal;
}
const SessionContext = createContext<{ current?: Session; choose: (goal?: Goal) => void } | null>(null);

/** A goal lives for one app session. No streak, permanent score, or external storage. */
export function SessionProvider({ children }: PropsWithChildren) {
  const [current, setCurrent] = useState<Session>();
  function choose(goal?: Goal) {
    setCurrent(goal && { start: Date.now(), goal });
  }
  return <SessionContext.Provider value={{ current, choose }}>{children}</SessionContext.Provider>;
}

export function sessionWork(progress: UserProgress, start: number) {
  const checks = progress.codeRunAttempts.filter(run => run.runMode === "run_checks" && !run.importedAt && Date.parse(run.createdAt) >= start);
  const reviews = progress.reviewEvents.filter(event => !event.importedAt && Date.parse(event.reviewedAt) >= start);
  const passed = checks.filter(run => run.passed).length;
  const assisted = reviews.filter(event => event.assisted).length;
  return { passed, checks: checks.length, reviews: reviews.length, assisted };
}

export function SessionGoal({ canReview }: { canReview: boolean }) {
  const session = useContext(SessionContext);
  const { progress } = useProgress();
  const [choosing, setChoosing] = useState(false);
  if (!session) return null;
  const { current, choose } = session;
  if (!current && !choosing) {
    return <ButtonShell variant="tertiary" onPress={() => setChoosing(true)}>Set a session goal</ButtonShell>;
  }
  if (!current) {
    return (
      <Panel>
        <SectionTitle>What would feel useful today?</SectionTitle>
        <MutedText>Choose a goal for this visit. Closing the app clears it.</MutedText>
        <Row>
          <ButtonShell variant="secondary" onPress={() => choose("check")}>Pass a Code Lab check</ButtonShell>
          {canReview ? <ButtonShell variant="secondary" onPress={() => choose("recall")}>Review one skill</ButtonShell> : null}
          <ButtonShell variant="tertiary" onPress={() => setChoosing(false)}>Cancel</ButtonShell>
        </Row>
      </Panel>
    );
  }
  const work = sessionWork(progress, current.start);
  const reached = current.goal === "check" ? work.passed > 0 : work.reviews > 0;
  return (
    <Panel>
      <SectionTitle>{reached ? "Goal reached" : current.goal === "check" ? "Pass a Code Lab check" : "Review one skill"}</SectionTitle>
      <BodyText accessibilityLiveRegion="polite">This session · {work.passed} of {work.checks} checks passed · {work.reviews} reviews ({work.assisted} with hints)</BodyText>
      <ButtonShell variant="tertiary" onPress={() => { setChoosing(false); choose(); }}>Clear goal</ButtonShell>
    </Panel>
  );
}
