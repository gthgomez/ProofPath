import { useEffect, useState } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { exampleForLesson, type PythonExample } from "@/domain/python-trace";
import { BodyText, ButtonShell, MutedText, SectionTitle, SubPanel } from "@/ui/primitives";
import { colors, radius, spacing } from "@/ui/theme";

export function PythonTrace({ lessonId }: { lessonId: string }) {
  const example = exampleForLesson(lessonId);
  return example ? <TraceDisclosure key={lessonId} example={example} /> : null;
}

function TraceDisclosure({ example }: { example: PythonExample }) {
  const [open, setOpen] = useState(false);
  return (
    <SubPanel>
      <ButtonShell variant="secondary" accessibilityState={{ expanded: open }} onPress={() => setOpen(!open)}>
        {open ? "Hide worked trace" : "Show worked trace"}
      </ButtonShell>
      {open && <Player example={example} />}
    </SubPanel>
  );
}

const speeds = [1, 2, 0.5];

function Player({ example }: { example: PythonExample }) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedIndex, setSpeedIndex] = useState(0);
  const [prediction, setPrediction] = useState<string>();
  const { frames, code } = example;
  const current = frames[step - 1];
  const finished = step === frames.length;
  const answer = frames[frames.length - 1].output!;
  const options = [...example.alternatives];
  options.splice(example.title.length % (options.length + 1), 0, answer);
  const speed = speeds[speedIndex];

  useEffect(() => {
    if (!playing || finished) return;
    const timer = setTimeout(() => {
      setStep(step + 1);
      if (step + 1 === frames.length) setPlaying(false);
    }, 3000 / speed);
    return () => clearTimeout(timer);
  }, [playing, step, finished, speed, frames.length]);

  function move(to: number) {
    setPlaying(false);
    setStep(to);
    if (to === 0) setPrediction(undefined);
  }

  return (
    <View style={styles.stack}>
      <SectionTitle>{example.title}</SectionTitle>
      <MutedText>This is a prepared example. Use Code Lab to run your own code.</MutedText>
      <View style={styles.code}>
        {code.map((line, index) => {
          const active = current?.line === index + 1;
          return (
            <Text key={index} style={[styles.mono, active && styles.active]}
              accessibilityLabel={`${active ? "Current " : ""}line ${index + 1}, ${line}`}>
              {`${active ? "▶" : " "} ${index + 1}  ${line}`}
            </Text>
          );
        })}
      </View>
      <View style={styles.row}>
        <ButtonShell size="compact" variant="secondary" disabled={!step} onPress={() => move(step - 1)}>Previous line</ButtonShell>
        <ButtonShell size="compact" disabled={finished} onPress={() => move(step + 1)}>Next line</ButtonShell>
        <ButtonShell size="compact" variant="secondary" onPress={() => finished ? move(0) : setPlaying(!playing)}>
          {finished ? "Start over" : playing ? "Pause trace" : "Play trace"}
        </ButtonShell>
        <ButtonShell size="compact" variant="tertiary" onPress={() => setSpeedIndex((speedIndex + 1) % speeds.length)}>
          {`Speed ${speed}×`}
        </ButtonShell>
      </View>
      {step === 0 && (
        <>
          <BodyText>Predict the output, or step through to find out.</BodyText>
          <View style={styles.row}>
            {options.map(value => (
              <ButtonShell key={value} size="compact" variant={prediction === value ? "primary" : "secondary"} selected={prediction === value}
                accessibilityLabel={`Predict ${value.replace(/\n/g, " then a new line with ")}`}
                onPress={() => setPrediction(value)}>{value}</ButtonShell>
            ))}
          </View>
        </>
      )}
      {prediction !== undefined && <BodyText>{`Your prediction\n${prediction}`}</BodyText>}
      {current && (
        <View style={styles.stack} accessibilityLiveRegion="polite">
          <BodyText>{`Step ${step} of ${frames.length} · Line ${current.line} · ${current.scope ?? "Main script"}`}</BodyText>
          <BodyText>{current.note}</BodyText>
          {Object.entries(current.values).map(([name, value]) => (
            <View key={name} style={styles.row}>
              <Text style={styles.name}>{name}</Text>
              {Array.isArray(value)
                ? value.map((item, index) => (
                  <Text key={index} style={styles.cell}>{`[${index}] ${JSON.stringify(item)}`}</Text>
                ))
                : <Text style={styles.cell}>{JSON.stringify(value)}</Text>}
            </View>
          ))}
          <MutedText>Output so far</MutedText>
          <Text style={[styles.mono, styles.output]}>{current.output ?? "Nothing printed yet"}</Text>
          {finished && (
            <BodyText>{prediction === undefined ? "" : prediction === answer ? "You predicted it. " : "Compare your prediction with the output. "}{example.explanation}</BodyText>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.sm },
  row: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: spacing.xs },
  code: { backgroundColor: colors.ink, paddingVertical: spacing.xs, borderRadius: radius.md },
  mono: { fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace", color: colors.surface, fontSize: 14, padding: spacing.xs },
  active: { color: colors.ink, backgroundColor: colors.greenMuted, fontWeight: "700" },
  name: { fontWeight: "700", color: colors.text },
  cell: { padding: spacing.xs, color: colors.blueStrong, backgroundColor: colors.blueSoft, borderRadius: radius.sm, flexShrink: 1 },
  output: { color: colors.greenStrong, backgroundColor: colors.greenSoft, borderRadius: radius.sm }
});
