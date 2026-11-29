import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "../../theme";
import { AppText } from "./AppText";
import { Button } from "./Button";

export type EmptyStateProps = {
  icon: ComponentProps<typeof Ionicons>["name"];
  title: string;
  description?: string;
  action?: { label: string; onPress: () => void };
};

/** Écran vide : une invitation à agir plutôt qu'un message d'excuse. */
export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  const { colors, radius, spacing } = useTheme();
  return (
    <View style={[styles.container, { padding: spacing.xl, gap: spacing.md }]}>
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: radius.lg,
          backgroundColor: colors.primarySoft,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Ionicons name={icon} size={30} color={colors.primary} />
      </View>
      <AppText variant="headline" align="center">
        {title}
      </AppText>
      {description ? (
        <AppText variant="callout" color="textSecondary" align="center">
          {description}
        </AppText>
      ) : null}
      {action ? (
        <Button title={action.label} onPress={action.onPress} style={{ marginTop: spacing.sm }} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", justifyContent: "center", flex: 1 },
});
