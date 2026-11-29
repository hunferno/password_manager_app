import { Text, type TextStyle } from "react-native";
import { useTheme } from "../../theme";

type PasswordTextProps = { value: string; size?: number; align?: TextStyle["textAlign"] };

/** Mot de passe en police à chasse fixe : chiffres et symboles mis en couleur. */
export function PasswordText({ value, size = 18, align = "center" }: PasswordTextProps) {
  const { colors, typography } = useTheme();
  return (
    <Text
      accessibilityLabel={value}
      selectable
      style={[typography.mono, { fontSize: size, lineHeight: size * 1.4, color: colors.text, textAlign: align }]}
    >
      {value.split("").map((char, index) => {
        const color = /[0-9]/.test(char)
          ? colors.primary
          : /[a-zA-Z]/.test(char)
            ? colors.text
            : colors.warning;
        return (
          <Text key={index} style={{ color }}>
            {char}
          </Text>
        );
      })}
    </Text>
  );
}
