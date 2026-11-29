import { Text, type TextProps } from "react-native";
import { type ColorTokens, type TypographyVariant, useTheme } from "../../theme";

export type AppTextProps = TextProps & {
  variant?: TypographyVariant;
  color?: keyof ColorTokens;
  align?: "left" | "center" | "right";
};

/** Texte typé par le thème (police Inter, tailles et couleurs sémantiques). */
export function AppText({
  variant = "body",
  color = "text",
  align,
  style,
  ...props
}: AppTextProps) {
  const theme = useTheme();
  return (
    <Text
      {...props}
      style={[
        theme.typography[variant],
        { color: theme.colors[color] },
        align && { textAlign: align },
        style,
      ]}
    />
  );
}
