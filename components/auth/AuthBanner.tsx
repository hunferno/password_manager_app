import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";
import { AppText } from "../ui";
import { useTheme } from "../../theme";

type AuthBannerProps = { message: string };

/** Bandeau d'erreur renvoyée par l'API (fond dangerSoft, texte danger). */
export function AuthBanner({ message }: AuthBannerProps) {
  const { colors, radius, spacing } = useTheme();
  if (!message) return null;
  return (
    <View
      accessible
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[
        styles.banner,
        {
          backgroundColor: colors.dangerSoft,
          borderRadius: radius.md,
          padding: spacing.md,
          gap: spacing.sm,
        },
      ]}
    >
      <Ionicons name="alert-circle" size={18} color={colors.danger} />
      <AppText variant="callout" color="danger" style={styles.text}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { flexDirection: "row", alignItems: "flex-start" },
  text: { flex: 1 },
});
