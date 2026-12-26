import { bridges } from "@/content/python/bridges";
import { useMemo, useState } from "react";
import { Text, View } from "react-native";
import { Link } from "expo-router";
import type { Lesson, CodeRunAttempt } from "@/domain/types";
import { teachingNotes } from "@/content/python/teaching";
import { challenges, independentSpec } from "@/content/python/independent";
import { BodyText, MutedText, SectionTitle, ButtonShell, SubPanel } from "./primitives";
import { CodeLab } from "./code-lab";
import { spacing, colors } from "./theme";

export function Coach({ lesson, previous, instructor = false }: {
  lesson: Lesson; previous?: Lesson; instructor?: boolean;
}) {
  const [step, setStep] = useState(0);
  const [showBridge, setShowBridge] = useState(false);
  const bridge = bridges[lesson.id.slice("lesson-python-".length)];
  const notes = teachingNotes(lesson);
  if (!notes.opening) return null;
  return <View style={{ gap: spacing.sm }}>
    {bridge && <>
      <ButtonShell variant="tertiary" accessibilityState={{ expanded: showBridge }}
        onPress={() => setShowBridge(value => !value)}>
        {showBridge ? "Close the short example" : "Preview a new idea"}
      </ButtonShell>
      {showBridge && <SubPanel>
        <BodyText>{bridge.idea}</BodyText>
        <Text selectable style={{ color: colors.ink, fontFamily: "monospace" }}>{bridge.example}</Text>
        <MutedText>{bridge.predict}</MutedText>
      </SubPanel>}
    </>}
    <ButtonShell variant="tertiary" accessibilityState={{ expanded: step > 0 }}
      onPress={() => setStep(step ? 0 : 1)}>
      {instructor ? (step ? "Close teaching guide" : "Teaching guide") : (step ? "Hide help" : "I need a hint")}
    </ButtonShell>
    {step > 0 && <SubPanel>
      {instructor ? <>
        <SectionTitle>Teach this idea</SectionTitle>
        <BodyText>{notes.opening}</BodyText>
        <MutedText>Demonstrate one change, then ask for a prediction before running it.</MutedText>
        <BodyText>{lesson.workshop.guidedExercise}</BodyText>
        <BodyText>{notes.question}</BodyText>
      </> : <BodyText>Compare your output with the goal. Does this common mistake fit?</BodyText>}
      <BodyText>{notes.symptom}</BodyText>
      {(instructor || step >= 2) && <BodyText>{notes.clue}</BodyText>}
      {(instructor || step >= 3) && <>
        <BodyText>{notes.repair}</BodyText>
        {instructor ? <>
          <SectionTitle>Independent exit check</SectionTitle>
          <BodyText>{notes.exit}</BodyText>
          <MutedText>Ask for a new example with different data. Have the learner predict, run and explain it without the notes. Record any help separately.</MutedText>
        </> : <>
          <MutedText>Retry one change at a time. Hide help and explain what changed.</MutedText>
          {previous && <Link href={{ pathname: "/lesson/[lessonId]", params: { lessonId: previous.id } }} asChild>
            <ButtonShell variant="secondary">Review {previous.title}</ButtonShell>
          </Link>}
        </>}
      </>}
      {!instructor && step < 3 && <ButtonShell variant="secondary" onPress={() => setStep(step + 1)}>
        {step === 1 ? "Why might that happen?" : "Show a repair"}
      </ButtonShell>}
    </SubPanel>}
  </View>;
}

export function IndependentPractice({ lessonId }: { lessonId: string }) {
  const [open, setOpen] = useState(false);
  const [help, setHelp] = useState(0);
  const [last, setLast] = useState<CodeRunAttempt>();
  const key = lessonId.slice("lesson-python-".length);
  const task = challenges[key];
  const spec = useMemo(() => task && independentSpec(key), [key, task]);
  if (!task) return null;
  return <SubPanel>
    <ButtonShell variant="secondary" accessibilityState={{ expanded: open }} onPress={() => setOpen(!open)}>
      {open ? "Close challenge" : "Start from scratch · " + task.title}
    </ButtonShell>
    {open && <>
      <SectionTitle>{task.title}</SectionTitle>
      <MutedText>Practice only. Start without help, then try a new input and explain what changes. A check verifies the tested results, not how you got them.</MutedText>
      {help > 0 && <BodyText>{task.hint}</BodyText>}
      {help === 2 && <>
        <MutedText>Compare this different example, then hide it and solve your task.</MutedText>
        <Text selectable style={{ color: colors.ink, fontFamily: "monospace" }}>{task.example}</Text>
      </>}
      <ButtonShell variant="tertiary" onPress={() => setHelp((help + 1) % 3)}>
        {["Give me a clue", "Show a similar example", "Hide the example"][help]}
      </ButtonShell>
      <CodeLab lessonId={lessonId + "-independent"} runnerSpec={spec}
        practiceLabel="Independent practice editor" latestRun={last} onRunPassed={setLast} isSaving={false} />
    </>}
  </SubPanel>;
}
