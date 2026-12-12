import { StyleSheet, Text, View } from "react-native";
import { colors, spacing } from "./theme";

/** Geometric pieces keep the mark sharp offline without an icon font. */
export function Brand() {
  return (
    <View style={styles.brand}>
      <View style={styles.mark}>
        <View style={styles.stem} />
        <View style={styles.turn} />
        <View style={styles.dot} />
      </View>
      <Text style={styles.word}>ProofPath</Text>
    </View>
  );
}

export function NavigationGlyph({ name, active }: { name: string; active: boolean }) {
  const ink = active ? colors.teal : colors.muted;
  const edge = { borderColor: ink };
  const fill = { backgroundColor: ink };
  return (
    <View style={styles.icon} aria-hidden>
      {name === "Today" ? (
        <View style={[styles.square, edge]}>
          <View style={[styles.calendar, fill]} />
          <View style={[styles.day, fill]} />
        </View>
      ) : name === "Learn" ? (
        <View style={{ flexDirection: "row" }}>
          <View style={[styles.page, edge, { transform: [{ skewY: "10deg" }] }]} />
          <View style={[styles.page, edge, { transform: [{ skewY: "-10deg" }] }]} />
        </View>
      ) : name === "Build" ? (
        <View style={styles.grid}>{[0,1,2,3].map(n => <View key={n} style={[styles.tile, edge, n === 1 && fill]} />)}</View>
      ) : name === "Portfolio" ? (
        <>
          <View style={[styles.handle, edge]} />
          <View style={[styles.bag, edge]} />
        </>
      ) : (
        <View style={styles.sliders}>
          {[3, 10, 6].map(x => <View key={x} style={[styles.slider, fill]}><View style={[styles.knob, fill, { left: x }]} /></View>)}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  brand: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  word: { color: colors.ink, fontWeight: "900", fontSize: 21, letterSpacing: -0.8 },
  mark: { width: 34, height: 34, borderRadius: 11, backgroundColor: colors.ink },
  stem: { position: "absolute", left: 9, top: 8, height: 19, width: 5, backgroundColor: "white", borderRadius: 3 },
  turn: { position: "absolute", left: 9, top: 8, height: 14, width: 17, borderWidth: 4, borderColor: "white", borderRadius: 7 },
  dot: { position: "absolute", right: 7, bottom: 5, width: 7, height: 7, borderRadius: 4, backgroundColor: "#4DE0B8" },
  icon: { width: 24, height: 24, justifyContent: "center", alignItems: "center" },
  square: { width: 18, height: 18, borderRadius: 5, borderWidth: 2 },
  calendar: { marginTop: 3, height: 2 },
  day: { width: 4, height: 4, marginTop: 2, marginLeft: 3, borderRadius: 1 },
  page: { width: 10, height: 16, borderRadius: 2, borderWidth: 1.7 },
  grid: { flexDirection: "row", width: 18, gap: 2, flexWrap: "wrap" },
  tile: { width: 8, height: 8, borderRadius: 2, borderWidth: 1.7 },
  handle: { width: 10, height: 4, borderWidth: 2, borderBottomWidth: 0, borderTopLeftRadius: 3, borderTopRightRadius: 3 },
  bag: { width: 20, height: 14, borderWidth: 2, borderRadius: 3 },
  sliders: { gap: 4 },
  slider: { width: 18, height: 2, borderRadius: 2 },
  knob: { position: "absolute", top: -2, width: 6, height: 6, borderRadius: 3 }
});
