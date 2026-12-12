import { useRef, useState } from "react";
import { Pressable, ScrollView, Text } from "react-native";

/** Synchronous gate for callbacks, plus a visible retry surface for the learner. */
export function useRecovery(initiallyBlocked: boolean) {
  const locked = useRef(initiallyBlocked);
  const [problem, setProblem] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [checking, setChecking] = useState(initiallyBlocked);

  function block(message: string) {
    locked.current = true;
    setProblem(message);
  }

  function ready() {
    locked.current = false;
    setChecking(false);
    setProblem(null);
  }

  const screen = problem || checking ? (
    <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 24, gap: 16, backgroundColor: "#fff" }}>
      <Text accessibilityRole="header" style={{ color: "#10273c", fontSize: 24, fontWeight: "bold" }}>
        {problem ? "Editing paused to protect your work" : "Checking saved work…"}
      </Text>
      {problem && <>
        <Text accessibilityRole="alert" style={{ color: "#10273c", fontSize: 16, lineHeight: 24 }}>{problem}</Text>
        <Pressable accessibilityRole="button" onPress={() => {
          setProblem(null);
          setChecking(true);
          setAttempt(value => value + 1);
        }} style={{ padding: 16, minHeight: 48, borderRadius: 12, backgroundColor: "#10273c" }}>
          <Text style={{ color: "#fff", fontSize: 16, textAlign: "center" }}>Retry recovery</Text>
        </Pressable>
      </>}
    </ScrollView>
  ) : null;

  return { locked, block, ready, attempt, screen };
}
