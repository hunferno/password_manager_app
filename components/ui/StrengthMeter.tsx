import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { estimatePasswordStrength, type StrengthScore } from "../../lib/utils/passwordStrength";
import { useTheme } from "../../theme";
import { AppText } from "./AppText";

export type StrengthMeterProps = { password: string; showLabel?: boolean };

/** Jauge de robustesse en 4 segments. */
export function StrengthMeter({ password, showLabel = true }: StrengthMeterProps) {
  const { colors, spacing, radius } = useTheme();
  const { t } = useTranslation("common");
  const { score } = estimatePasswordStrength(password);
  const levels = t("strength.levels", { returnObjects: true }) as unknown as readonly string[];
  const label = levels[score];

  const colorFor: Record<StrengthScore, string> = {
    0: colors.danger,
    1: colors.danger,
    2: colors.warning,
    3: colors.success,
    4: colors.success,
  };
  const filled = password ? Math.max(score, 1) : 0;

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={t("strength.label", { label: password ? label : t("strength.empty") })}
      accessibilityValue={{ min: 0, max: 4, now: score }}
      style={{ gap: spacing.xs }}
    >
      <View style={[styles.track, { gap: spacing.xs }]}>
        {[1, 2, 3, 4].map((segment) => (
          <View
            key={segment}
            testID={`strength-segment-${segment}`}
            style={[
              styles.segment,
              {
                borderRadius: radius.pill,
                backgroundColor: segment <= filled ? colorFor[score] : colors.border,
              },
            ]}
          />
        ))}
      </View>
      {showLabel && password ? (
        <AppText variant="caption" style={{ color: colorFor[score] }}>
          {label}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: "row" },
  segment: { flex: 1, height: 4 },
});
