import { StatusBar } from "expo-status-bar";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppText, IconButton } from "../ui";
import { useTheme } from "../../theme";
import { StepIndicator } from "./StepIndicator";

type AuthLayoutProps = {
  title: string;
  subtitle?: string;
  /** Affiche le bouton retour dans l'en-tête quand il est fourni. */
  onBack?: () => void;
  step?: { current: number; total: number };
  children: ReactNode;
};

/**
 * Gabarit commun des formulaires d'authentification : zone sûre, clavier,
 * en-tête (retour, indicateur d'étape, titre, sous-titre) puis contenu.
 */
export function AuthLayout({ title, subtitle, onBack, step, children }: AuthLayoutProps) {
  const { colors, spacing, scheme } = useTheme();
  const { t } = useTranslation(["auth", "common"]);
  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]}>
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView
          contentContainerStyle={[styles.grow, { padding: spacing.xl, gap: spacing.xl }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={{ gap: spacing.lg }}>
            {onBack ? (
              <IconButton
                icon="chevron-back"
                size={24}
                color="text"
                accessibilityLabel={t("common:actions.back")}
                onPress={onBack}
                style={{ marginLeft: -spacing.md }}
              />
            ) : null}
            {step ? <StepIndicator current={step.current} total={step.total} /> : null}
            <View style={{ gap: spacing.sm }}>
              <AppText variant="display" accessibilityRole="header">
                {title}
              </AppText>
              {subtitle ? (
                <AppText variant="body" color="textSecondary">
                  {subtitle}
                </AppText>
              ) : null}
            </View>
          </View>
          <View style={styles.flex}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

type AuthFormProps = { children: ReactNode; actions: ReactNode };

/** Corps de formulaire : champs en haut, actions pleine largeur en bas. */
export function AuthForm({ children, actions }: AuthFormProps) {
  const { spacing } = useTheme();
  return (
    <View style={[styles.flex, { gap: spacing.xl }]}>
      <View style={{ gap: spacing.lg }}>{children}</View>
      <View style={[styles.actions, { gap: spacing.md }]}>{actions}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  grow: { flexGrow: 1 },
  actions: { marginTop: "auto" },
});
