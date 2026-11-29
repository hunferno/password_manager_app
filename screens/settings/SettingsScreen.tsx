import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import Constants from "expo-constants";
import * as LocalAuthentication from "expo-local-authentication";
import { type ComponentProps, type ReactNode, useContext } from "react";
import { useTranslation } from "react-i18next";
import { Alert, ScrollView, StyleSheet, Switch, View } from "react-native";
import { Screen } from "../../components/layout/Screen";
import toaster from "../../components/toaster";
import { AppText, Card, Chip, ListItem } from "../../components/ui";
import { AppContext } from "../../context/appContext";
import { AuthContext } from "../../context/authContext";
import { AUTO_LOCK_OPTIONS, useLock } from "../../features/lock/LockContext";
import { type LanguagePreference, SUPPORTED_LANGUAGES } from "../../i18n";
import { useLanguage } from "../../i18n/LanguageProvider";
import type { SettingsStackParamList } from "../../navigators/appTypes";
import { type ThemePreference, useTheme } from "../../theme";

type Props = NativeStackScreenProps<SettingsStackParamList, "SettingsHome">;
type IconName = ComponentProps<typeof Ionicons>["name"];

const THEME_PREFERENCES: ThemePreference[] = ["system", "light", "dark"];
const LANGUAGE_PREFERENCES: LanguagePreference[] = ["system", ...SUPPORTED_LANGUAGES];

function Section({ title, children }: { title: string; children: ReactNode }) {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.sm }}>
      <AppText variant="caption" color="textMuted" style={{ paddingHorizontal: spacing.xs }}>
        {title.toUpperCase()}
      </AppText>
      <Card padded={false}>{children}</Card>
    </View>
  );
}

function RowIcon({ name, color }: { name: IconName; color?: string }) {
  const { colors, radius } = useTheme();
  return (
    <View style={{ width: 34, height: 34, borderRadius: radius.sm, backgroundColor: colors.primarySoft, alignItems: "center", justifyContent: "center" }}>
      <Ionicons name={name} size={18} color={color ?? colors.primary} />
    </View>
  );
}

export default function SettingsScreen({ navigation }: Props) {
  const theme = useTheme();
  const { colors, spacing } = theme;
  const { t } = useTranslation(["settings", "common"]);
  const language = useLanguage();
  const { userEmail } = useContext(AppContext);
  const { isBiometricSupported, isBiometricSet, isBioConnexionActive, activeBioConnexion, desactiveBioConnexion, onLogout } =
    useContext(AuthContext);
  const { autoLockMinutes, setAutoLockMinutes } = useLock();
  const biometricsAvailable = isBiometricSupported && isBiometricSet;
  const version = Constants.expoConfig?.version ?? "";

  const toggleBiometrics = async (enabled: boolean) => {
    if (!enabled) {
      await desactiveBioConnexion();
      toaster("info", t("biometrics.disabledTitle"), t("biometrics.disabledMessage"));
      return;
    }
    // On confirme l'empreinte avant d'activer.
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: t("biometrics.prompt"),
      cancelLabel: t("common:actions.cancel"),
      disableDeviceFallback: true,
    });
    if (result.success) {
      await activeBioConnexion();
      toaster("success", t("biometrics.enabledTitle"), t("biometrics.enabledMessage"));
    }
  };

  const confirmLogout = () =>
    Alert.alert(t("logout.confirmTitle"), t("logout.confirmMessage"), [
      { text: t("common:actions.cancel"), style: "cancel" },
      { text: t("logout.title"), style: "destructive", onPress: () => void onLogout() },
    ]);

  return (
    <Screen title={t("title")}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingTop: 0, gap: spacing.xl, paddingBottom: spacing.xxxl }}>
        <Section title={t("sections.account")}>
          <ListItem
            title={userEmail || t("account.fallback")}
            subtitle={t("account.subtitle")}
            leading={<RowIcon name="person-outline" />}
          />
          <ListItem
            title={t("account.changePassword")}
            leading={<RowIcon name="key-outline" />}
            trailing={<Ionicons name="chevron-forward" size={18} color={colors.textMuted} />}
            onPress={() => navigation.navigate("ChangePassword")}
            divider={false}
          />
        </Section>

        <Section title={t("sections.security")}>
          <ListItem
            title={t("biometrics.title")}
            subtitle={biometricsAvailable ? t("biometrics.available") : t("biometrics.unavailable")}
            leading={<RowIcon name="finger-print" />}
            trailing={
              <Switch
                accessibilityLabel={t("biometrics.title")}
                value={isBioConnexionActive}
                disabled={!biometricsAvailable}
                onValueChange={(v) => void toggleBiometrics(v)}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={colors.surface}
              />
            }
          />
          <View style={{ padding: spacing.lg, gap: spacing.md }}>
            <View style={styles.row}>
              <RowIcon name="timer-outline" />
              <View style={{ flex: 1 }}>
                <AppText variant="bodyMedium">{t("autoLock.title")}</AppText>
                <AppText variant="callout" color="textSecondary">
                  {isBioConnexionActive ? t("autoLock.withBiometrics") : t("autoLock.withoutBiometrics")}
                </AppText>
              </View>
            </View>
            <View style={[styles.row, { gap: spacing.sm, flexWrap: "wrap" }]}>
              {AUTO_LOCK_OPTIONS.map((minutes) => (
                <Chip
                  key={minutes}
                  label={minutes === 0 ? t("autoLock.immediate") : t("autoLock.minutes", { count: minutes })}
                  selected={autoLockMinutes === minutes}
                  onPress={() => setAutoLockMinutes(minutes)}
                />
              ))}
            </View>
          </View>
        </Section>

        <Section title={t("sections.appearance")}>
          <View style={{ padding: spacing.lg, gap: spacing.md }}>
            <View style={styles.row}>
              <RowIcon name="contrast-outline" />
              <AppText variant="bodyMedium">{t("theme.title")}</AppText>
            </View>
            <View style={[styles.row, { gap: spacing.sm }]}>
              {THEME_PREFERENCES.map((pref) => (
                <Chip key={pref} label={t(`theme.${pref}`)} selected={theme.preference === pref} onPress={() => theme.setPreference(pref)} />
              ))}
            </View>
          </View>
        </Section>

        <Section title={t("common:language.title")}>
          <View style={{ padding: spacing.lg, gap: spacing.md }}>
            <View style={styles.row}>
              <RowIcon name="language-outline" />
              <AppText variant="bodyMedium">{t("common:language.title")}</AppText>
            </View>
            <View style={[styles.row, { gap: spacing.sm, flexWrap: "wrap" }]}>
              {LANGUAGE_PREFERENCES.map((pref) => (
                <Chip
                  key={pref}
                  label={pref === "system" ? t("common:language.system") : t(`common:language.names.${pref}`)}
                  accessibilityLabel={pref === "system" ? t("language.systemA11y") : undefined}
                  selected={language.preference === pref}
                  onPress={() => language.setPreference(pref)}
                />
              ))}
            </View>
          </View>
        </Section>

        <Section title={t("sections.session")}>
          <ListItem
            title={t("logout.title")}
            leading={<RowIcon name="log-out-outline" color={colors.danger} />}
            onPress={confirmLogout}
            divider={false}
          />
        </Section>

        <AppText variant="caption" color="textMuted" align="center">
          Lockwords {version}
        </AppText>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
});
