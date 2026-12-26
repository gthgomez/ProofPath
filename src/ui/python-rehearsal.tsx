import { useMemo, useState } from "react";
import { rehearsalSpec, type Rehearsal } from "@/content/python/rehearsals";
import type { CodeRunAttempt } from "@/domain/types";
import { CodeLab } from "./code-lab";
import { BodyText, ButtonShell, MutedText, SectionTitle, SubPanel } from "./primitives";

export function PythonRehearsal({ id, task, delayed = false }: {
  id: string; task: Rehearsal | string; delayed?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [run, setRun] = useState<CodeRunAttempt>();
  const spec = useMemo(() => typeof task === "string" ? undefined : rehearsalSpec(task), [task]);
  const title = typeof task === "string" ? "Try a new task on a computer" : task.title;
  return <SubPanel>
    <ButtonShell variant="secondary" accessibilityState={{ expanded: open }}
      onPress={() => setOpen(value => !value)}>
      {open ? "Close · " + title : (delayed ? "One week later · " : "") + title}
    </ButtonShell>
    {open && (typeof task === "string" ? <>
      <BodyText>{task}</BodyText>
      <MutedText>Save your example, the result and one thing it could miss. Ask a peer to reproduce it in a disposable workspace.</MutedText>
    </> : spec && <>
      <SectionTitle>{delayed ? "Try this before reviewing" : "Apply it somewhere new"}</SectionTitle>
      <BodyText>{task.goal}</BodyText>
      <MutedText>{delayed ? "Work without notes first. Reset a previous draft for a fresh try. " : ""}
        {task.variation ? "The check tries additional inputs." : "The check verifies this example only. Change a value and predict the result too."}
        {" "}Practice saves a separate draft. It does not add to your score or certify independent work.</MutedText>
      <CodeLab lessonId={id} runnerSpec={spec} practiceLabel={title + " practice editor"}
        latestRun={run} onRunPassed={setRun} isSaving={false} />
      <SectionTitle>Explain your choice</SectionTitle>
      <BodyText>{task.explain}</BodyText>
    </>)}
  </SubPanel>;
}
