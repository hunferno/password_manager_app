import { Ionicons } from "@expo/vector-icons";
import { type ComponentProps, type Ref, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  StyleSheet,
  TextInput,
  type TextInputInstance,
  type TextInputProps,
  View,
} from "react-native";
import { useTheme } from "../../theme";
import { AppText } from "./AppText";
import { IconButton } from "./IconButton";

export type TextFieldProps = Omit<TextInputProps, "style"> & {
  label: string;
  error?: string | false;
  helper?: string;
  icon?: ComponentProps<typeof Ionicons>["name"];
  /** Ajoute le bouton afficher / masquer pour un champ secret. */
  secureToggle?: boolean;
  /** Contenu à droite du champ (ex. bouton copier). */
  trailing?: React.ReactNode;
  ref?: Ref<TextInputInstance>;
};

export function TextField({
  label,
  error,
  helper,
  icon,
  secureToggle = false,
  secureTextEntry,
  trailing,
  editable = true,
  onFocus,
  onBlur,
  ref,
  ...inputProps
}: TextFieldProps) {
  const { colors, radius, spacing, typography } = useTheme();
  const { t } = useTranslation("common");
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const hidden = (secureToggle || secureTextEntry) && !revealed;

  const borderColor = error ? colors.danger : focused ? colors.primary : colors.border;

  return (
    <View style={{ gap: spacing.xs }}>
      <AppText variant="caption" color="textSecondary">
        {label}
      </AppText>
      <View
        style={[
          styles.field,
          {
            borderColor,
            borderRadius: radius.md,
            backgroundColor: editable ? colors.surface : colors.surfaceMuted,
            paddingLeft: spacing.md,
            borderWidth: focused || error ? 1.5 : StyleSheet.hairlineWidth * 2,
          },
        ]}
      >
        {icon && <Ionicons name={icon} size={18} color={colors.textMuted} />}
        <TextInput
          ref={ref}
          {...inputProps}
          editable={editable}
          accessibilityLabel={label}
          accessibilityHint={error || helper || undefined}
          secureTextEntry={hidden}
          placeholderTextColor={colors.textMuted}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[
            typography.body,
            styles.input,
            { color: colors.text, paddingHorizontal: icon ? spacing.sm : 0 },
            inputProps.multiline && styles.multiline,
          ]}
        />
        {secureToggle && (
          <IconButton
            icon={revealed ? "eye-off-outline" : "eye-outline"}
            accessibilityLabel={revealed ? t("password.hide") : t("password.show")}
            onPress={() => setRevealed((value) => !value)}
          />
        )}
        {trailing}
      </View>
      {error ? (
        <View style={styles.message} accessibilityLiveRegion="polite">
          <Ionicons name="alert-circle" size={14} color={colors.danger} />
          <AppText variant="caption" color="danger">
            {error}
          </AppText>
        </View>
      ) : helper ? (
        <AppText variant="caption" color="textMuted">
          {helper}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { flexDirection: "row", alignItems: "center", minHeight: 50 },
  input: { flex: 1, paddingVertical: 12 },
  multiline: { minHeight: 140, paddingRight: 12 },
  message: { flexDirection: "row", alignItems: "center", gap: 4 },
});
