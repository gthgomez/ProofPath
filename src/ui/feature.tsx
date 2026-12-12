import type { PropsWithChildren, ReactNode } from "react";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { colors, radius, spacing } from "./theme";

export function Feature({ kicker, title, summary, children }: PropsWithChildren<{ kicker: string; title: string; summary: string }>) {
  return (
    <View style={styles.feature}>
      <View aria-hidden pointerEvents="none" style={styles.motif}>
        {[0, 1, 2].map(i => (
          <View key={i} style={[styles.arc, { width: 44 + i * 19, height: 44 + i * 19 }]}>
            <View style={styles.point} />
          </View>
        ))}
      </View>
      <Text style={styles.kicker}>{kicker}</Text>
      <Text accessibilityRole="header" style={styles.title}>{title}</Text>
      <Text style={styles.summary}>{summary}</Text>
      {children}
    </View>
  );
}

export function Columns({ main, side }: { main: ReactNode; side: ReactNode }) {
  const { width, fontScale } = useWindowDimensions();
  const split = width >= 1100 && fontScale < 1.5;
  return (
    <View style={[styles.stack, split && styles.columns]}>
      <View style={[styles.stack, split && { flex: 1.25 }]}>{main}</View>
      <View style={[styles.stack, split && { flex: 1 }]}>{side}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.md, minWidth: 0 },
  columns: { flexDirection: "row", alignItems: "flex-start", gap: spacing.lg },
  motif: { position: "absolute", right: 0, top: 0, width: 90, height: 90 },
  arc: { position: "absolute", top: 0, right: 0, borderBottomLeftRadius: 90, borderLeftWidth: 2, borderBottomWidth: 2, borderColor: "#205066" },
  point: { position: "absolute", left: "23%", top: "64%", width: 7, height: 7, borderRadius: 4, backgroundColor: "#437E86" },
  feature: { overflow: "hidden", gap: spacing.md, padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.ink },
  kicker: { paddingRight: spacing.md, color: "#79EAC9", fontSize: 13, fontWeight: "800", textTransform: "uppercase", letterSpacing: 1 },
  title: { color: colors.surface, fontSize: 27, lineHeight: 33, fontWeight: "800", letterSpacing: -0.6 },
  summary: { color: "#DCE8F6", fontSize: 16, lineHeight: 24, maxWidth: 560 }
});
