import { View } from "react-native";
import { AppText } from "../ui";
import { useTheme } from "../../theme";

type StepIndicatorProps = { current: number; total: number };

/** Indicateur d'étape discret : « Étape 2 sur 4 » et barre de progression. */
export function StepIndicator({ current, total }: StepIndicatorProps) {
  const { colors, radius, spacing } = useTheme();
  const progress = Math.min(Math.max(current / total, 0), 1);
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Étape ${current} sur ${total}`}
      accessibilityValue={{ min: 1, max: total, now: current }}
      style={{ gap: spacing.xs }}
    >
      <AppText variant="caption" color="textSecondary">
        Étape {current} sur {total}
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
