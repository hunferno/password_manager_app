import { Platform } from "react-native";

/** Couleurs sémantiques : les composants n'utilisent que ces clés. */
export type ColorTokens = {
  background: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  borderStrong: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryPressed: string;
  primarySoft: string;
  onPrimary: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  onDanger: string;
  overlay: string;
  skeleton: string;
};

export const lightColors: ColorTokens = {
  background: "#F6F7FB",
  surface: "#FFFFFF",
  surfaceMuted: "#EEF0F6",
  border: "#E3E6EE",
  borderStrong: "#CBD0DC",
  text: "#0E1220",
  textSecondary: "#5B6275",
  textMuted: "#8A91A3",
  primary: "#4F46E5",
  primaryPressed: "#4338CA",
  primarySoft: "#EEF0FF",
  onPrimary: "#FFFFFF",
  success: "#15803D",
  successSoft: "#E7F7EC",
  warning: "#B45309",
  warningSoft: "#FEF3E2",
  danger: "#DC2626",
  dangerSoft: "#FDECEC",
  onDanger: "#FFFFFF",
  overlay: "rgba(14, 18, 32, 0.45)",
  skeleton: "#E6E9F0",
};

export const darkColors: ColorTokens = {
  background: "#0B0E17",
  surface: "#141826",
  surfaceMuted: "#1C2131",
  border: "#262C3D",
  borderStrong: "#363D52",
  text: "#F2F4F8",
  textSecondary: "#A4ABBD",
  textMuted: "#6E7588",
  primary: "#818CF8",
  primaryPressed: "#6366F1",
  primarySoft: "#1E2140",
  onPrimary: "#0B0E17",
  success: "#4ADE80",
  successSoft: "#10291A",
  warning: "#FBBF24",
  warningSoft: "#2B2210",
  danger: "#F87171",
  dangerSoft: "#2E1517",
  onDanger: "#2A0A0C",
  overlay: "rgba(0, 0, 0, 0.6)",
  skeleton: "#1F2435",
};

/** Paires fond / texte des avatars (même index en clair et en sombre). */
export const avatarPalette = {
  light: [
    { bg: "#EEEDFE", fg: "#3C3489" },
    { bg: "#E1F5EE", fg: "#085041" },
    { bg: "#FAECE7", fg: "#712B13" },
    { bg: "#FBEAF0", fg: "#72243E" },
    { bg: "#E6F1FB", fg: "#0C447C" },
    { bg: "#FAEEDA", fg: "#633806" },
    { bg: "#EAF3DE", fg: "#27500A" },
  ],
  dark: [
    { bg: "#3C3489", fg: "#CECBF6" },
    { bg: "#085041", fg: "#9FE1CB" },
    { bg: "#712B13", fg: "#F5C4B3" },
    { bg: "#72243E", fg: "#F4C0D1" },
    { bg: "#0C447C", fg: "#B5D4F4" },
    { bg: "#633806", fg: "#FAC775" },
    { bg: "#27500A", fg: "#C0DD97" },
  ],
} as const;

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

/** Taille minimale d'une zone tactile (recommandation iOS / Android). */
export const MIN_TOUCH_TARGET = 44;

export const fontFamily = {
  regular: "Inter_400Regular",
  medium: "Inter_500Medium",
  semibold: "Inter_600SemiBold",
  bold: "Inter_700Bold",
  mono: Platform.select({ ios: "Menlo", default: "monospace" }),
} as const;

export const typography = {
  display: { fontFamily: fontFamily.bold, fontSize: 30, lineHeight: 36, letterSpacing: -0.5 },
  title: { fontFamily: fontFamily.semibold, fontSize: 22, lineHeight: 28, letterSpacing: -0.3 },
  headline: { fontFamily: fontFamily.semibold, fontSize: 17, lineHeight: 22 },
  body: { fontFamily: fontFamily.regular, fontSize: 15, lineHeight: 22 },
  bodyMedium: { fontFamily: fontFamily.medium, fontSize: 15, lineHeight: 22 },
  callout: { fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fontFamily.medium, fontSize: 12, lineHeight: 16 },
  mono: { fontFamily: fontFamily.mono, fontSize: 17, lineHeight: 24, letterSpacing: 1 },
} as const;

export type TypographyVariant = keyof typeof typography;

export type ColorScheme = "light" | "dark";

export type Theme = {
  scheme: ColorScheme;
  colors: ColorTokens;
  avatars: readonly { bg: string; fg: string }[];
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
};

export const createTheme = (scheme: ColorScheme): Theme => ({
  scheme,
  colors: scheme === "dark" ? darkColors : lightColors,
  avatars: avatarPalette[scheme],
  spacing,
  radius,
  typography,
});
