import { Pressable, StyleSheet } from "react-native";
import { haptics } from "../../lib/haptics";
import { useTheme } from "../../theme";
import { AppText } from "./AppText";

export type ChipProps = {
  label: string;
  selected?: boolean;
  count?: number;
  /** Libellé lu par le lecteur d'écran, si différent du texte affiché. */
  accessibilityLabel?: string;
  onPress?: () => void;
  testID?: string;
};

export function Chip({ label, selected = false, count, onPress, testID, accessibilityLabel }: ChipProps) {
  const { colors, radius, spacing } = useTheme();
  const text = count === undefined ? label : `${label} · ${count}`;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? text}
      accessibilityState={{ selected }}
      onPress={() => {
        haptics.selection();
        onPress?.();
      }}
      style={[
        styles.chip,
        {
          borderRadius: radius.pill,
          paddingHorizontal: spacing.md,
          backgroundColor: selected ? colors.primarySoft : colors.surface,
          borderColor: selected ? colors.primary : colors.border,
        },
      ]}
    >
      <AppText variant="caption" style={{ color: selected ? colors.primary : colors.textSecondary }}>
        {text}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 36,
    justifyContent: "center",
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
});
