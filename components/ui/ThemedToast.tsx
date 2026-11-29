import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import { StyleSheet, View } from "react-native";
import Toast, { type ToastConfig } from "react-native-toast-message";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Theme, useTheme } from "../../theme";
import { AppText } from "./AppText";

type Kind = "success" | "error" | "info";

const ICONS: Record<Kind, ComponentProps<typeof Ionicons>["name"]> = {
  success: "checkmark-circle",
  error: "alert-circle",
  info: "information-circle",
};

function ToastCard({ kind, text1, text2, theme }: { kind: Kind; text1?: string; text2?: string; theme: Theme }) {
  const { colors, radius, spacing } = theme;
  const accent = { success: colors.success, error: colors.danger, info: colors.primary }[kind];
  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radius.lg,
          padding: spacing.md,
          gap: spacing.md,
        },
      ]}
    >
      <Ionicons name={ICONS[kind]} size={22} color={accent} />
      <View style={styles.texts}>
        {text1 ? <AppText variant="bodyMedium">{text1}</AppText> : null}
        {text2 ? (
          <AppText variant="callout" color="textSecondary">
            {text2}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

/** Conteneur de toasts aux couleurs du thème (à placer une fois à la racine). */
export function ThemedToast() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const config: ToastConfig = {
    success: ({ text1, text2 }) => <ToastCard kind="success" text1={text1} text2={text2} theme={theme} />,
    error: ({ text1, text2 }) => <ToastCard kind="error" text1={text1} text2={text2} theme={theme} />,
    info: ({ text1, text2 }) => <ToastCard kind="info" text1={text1} text2={text2} theme={theme} />,
  };
  return <Toast config={config} topOffset={insets.top + 8} />;
}

const styles = StyleSheet.create({
  card: {
    width: "92%",
    flexDirection: "row",
    alignItems: "center",
    borderWidth: StyleSheet.hairlineWidth,
  },
  texts: { flex: 1 },
});
