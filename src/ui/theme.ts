export const colors = {
  background: "#F4F7FA",
  surface: "#FFFFFF",
  surfaceElevated: "#FFFFFF",
  surfaceMuted: "#F1F5F9",
  surfacePressed: "#D6E3FA",
  text: "#102941",
  muted: "#4A5C78",
  mutedStrong: "#263B58",
  border: "#DBE4EC",
  borderStrong: "#B8CAE8",
  blue: "#143958", // navy primary
  blueSoft: "#E8F0F8",
  blueMuted: "#B7CAE6",
  blueStrong: "#08234F",
  gold: "#0B5CAD", // accessible electric-blue secondary/accent
  goldSoft: "#E7F0FE",
  goldMuted: "#B5D4FF",
  goldStrong: "#084A8A",
  amber: "#0B5CAD", // keep key compatibility, same accent family
  amberSoft: "#E7F0FE",
  amberMuted: "#B5D4FF",
  amberStrong: "#084A8A",
  emerald: "#0B6F61",
  emeraldSoft: "#E5F6F2",
  emeraldMuted: "#9FD8C9",
  emeraldStrong: "#084F45",
  green: "#0B6F61",
  greenSoft: "#E5F6F2",
  greenMuted: "#9FD8C9",
  greenStrong: "#084F45",
  teal: "#006B5D",
  tealSoft: "#DBF6EC",
  tealMuted: "#A6E2D2",
  tealStrong: "#00514A",
  crimson: "#B42318",
  crimsonSoft: "#FCEFED",
  crimsonMuted: "#EFAEA9",
  crimsonStrong: "#8E1B13",
  rose: "#B42318",
  roseSoft: "#FCEFED",
  roseMuted: "#EFAEA9",
  roseStrong: "#8E1B13",
  ink: "#102941",
  inkSoft: "#EAF0FA",
  inkMuted: "#C3CFDD",
  inkStrong: "#0A1626"
};

export const semanticColors = {
  lessonPrimary: colors.blue,
  lessonSoft: colors.blueSoft,
  lessonStrong: colors.blueStrong,

  missionPrimary: colors.gold,
  missionSoft: colors.goldSoft,
  missionStrong: colors.goldStrong,

  proofPrimary: colors.gold,
  proofSoft: colors.goldSoft,
  proofStrong: colors.goldStrong,

  success: colors.emerald,
  successSoft: colors.emeraldSoft,
  successStrong: colors.emeraldStrong,

  progress: colors.teal,
  progressSoft: colors.tealSoft,
  progressStrong: colors.tealStrong,

  warning: colors.amber,
  warningSoft: colors.amberSoft,
  warningStrong: colors.amberStrong,

  danger: colors.crimson,
  dangerSoft: colors.crimsonSoft,
  dangerStrong: colors.crimsonStrong,

  headingText: colors.text,
  mutedText: colors.muted,
  badgeBackground: colors.surface,
  badgeBorder: colors.border,
  codeBackground: colors.surfaceMuted
};

export type Tone = "blue" | "teal" | "amber" | "rose" | "green" | "ink";

export const toneColors: Record<Tone, { fg: string; bg: string; border: string; strong: string }> = {
  blue: {
    fg: colors.blue,
    bg: colors.blueSoft,
    border: colors.blueMuted,
    strong: colors.blueStrong
  },
  amber: {
    fg: colors.gold,
    bg: colors.goldSoft,
    border: colors.goldMuted,
    strong: colors.goldStrong
  },
  green: {
    fg: colors.emerald,
    bg: colors.emeraldSoft,
    border: colors.emeraldMuted,
    strong: colors.emeraldStrong
  },
  teal: {
    fg: colors.teal,
    bg: colors.tealSoft,
    border: colors.tealMuted,
    strong: colors.tealStrong
  },
  rose: {
    fg: colors.crimson,
    bg: colors.crimsonSoft,
    border: colors.crimsonMuted,
    strong: colors.crimsonStrong
  },
  ink: {
    fg: colors.ink,
    bg: colors.inkSoft,
    border: colors.inkMuted,
    strong: colors.inkStrong
  }
};

export const spacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 22,
  xl: 30
};

export const radius = {
  sm: 9,
  md: 13,
  lg: 20
};

export const sizing = {
  minTapTarget: 48,
  compactTapTarget: 48
};
