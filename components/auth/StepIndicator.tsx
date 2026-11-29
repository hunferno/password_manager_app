import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { AppText } from "../ui";
import { useTheme } from "../../theme";

type StepIndicatorProps = { current: number; total: number };

/** Indicateur d'étape discret : « Étape 2 sur 4 » et barre de progression. */
export function StepIndicator({ current, total }: StepIndicatorProps) {
  const { colors, radius, spacing } = useTheme();
  const { t } = useTranslation("auth");
  const label = t("stepIndicator", { current, total });
  const progress = Math.min(Math.max(current / total, 0), 1);
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 1, max: total, now: current }}
      style={{ gap: spacing.xs }}
    >
      <AppText variant="caption" color="textSecondary">
        {label}
      </AppText>
      <View
        style={{ height: 4, borderRadius: radius.pill, backgroundColor: colors.border, overflow: "hidden" }}
      >
        <View
          testID="step-indicator-fill"
          style={{
            width: `${progress * 100}%`,
            height: "100%",
            borderRadius: radius.pill,
            backgroundColor: colors.primary,
          }}
        />
      </View>
    </View>
  );
}
