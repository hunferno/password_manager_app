import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import { Pressable, type StyleProp, type ViewStyle } from "react-native";
import { haptics } from "../../lib/haptics";
import { type ColorTokens, MIN_TOUCH_TARGET, useTheme } from "../../theme";

export type IconButtonProps = {
  icon: ComponentProps<typeof Ionicons>["name"];
  /** Obligatoire : un bouton icône n'a pas de texte visible. */
  accessibilityLabel: string;
  onPress: () => void;
  variant?: "ghost" | "soft";
  color?: keyof ColorTokens;
  size?: number;
  disabled?: boolean;
  haptic?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  variant = "ghost",
  color = "textSecondary",
  size = 20,
  disabled = false,
  haptic = false,
  style,
  testID,
}: IconButtonProps) {
  const { colors, radius } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={4}
      onPress={() => {
        if (haptic) haptics.selection();
        onPress();
      }}
      style={({ pressed }) => [
        {
          width: MIN_TOUCH_TARGET,
          height: MIN_TOUCH_TARGET,
          borderRadius: radius.md,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor:
            pressed || variant === "soft" ? colors.surfaceMuted : "transparent",
          opacity: disabled ? 0.4 : 1,
        },
        style,
      ]}
    >
      <Ionicons name={icon} size={size} color={colors[color]} />
    </Pressable>
  );
}
