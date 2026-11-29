import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import Constants from "expo-constants";
import * as LocalAuthentication from "expo-local-authentication";
import { type ComponentProps, type ReactNode, useContext } from "react";
import { Alert, ScrollView, StyleSheet, Switch, View } from "react-native";
import { Screen } from "../../components/layout/Screen";
import toaster from "../../components/toaster";
import { AppText, Card, Chip, ListItem } from "../../components/ui";
import { AppContext } from "../../context/appContext";
import { AuthContext } from "../../context/authContext";
import { AUTO_LOCK_OPTIONS, type AutoLockMinutes, useLock } from "../../features/lock/LockContext";
import type { SettingsStackParamList } from "../../navigators/appTypes";
import { type ThemePreference, useTheme } from "../../theme";

type Props = NativeStackScreenProps<SettingsStackParamList, "SettingsHome">;
type IconName = ComponentProps<typeof Ionicons>["name"];

const LOCK_LABELS: Record<AutoLockMinutes, string> = { 0: "Immédiat", 1: "1 min", 5: "5 min", 15: "15 min" };
const THEME_LABELS: Record<ThemePreference, string> = { system: "Auto", light: "Clair", dark: "Sombre" };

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
  const { userEmail } = useContext(AppContext);
  const { isBiometricSupported, isBiometricSet, isBioConnexionActive, activeBioConnexion, desactiveBioConnexion, onLogout } =
    useContext(AuthContext);
  const { autoLockMinutes, setAutoLockMinutes } = useLock();
  const biometricsAvailable = isBiometricSupported && isBiometricSet;
  const version = Constants.expoConfig?.version ?? "";

  const toggleBiometrics = async (enabled: boolean) => {
    if (!enabled) {
      await desactiveBioConnexion();
      toaster("info", "Biométrie désactivée", "Le verrouillage vous déconnectera désormais.");
      return;
    }
    // On confirme l'empreinte avant d'activer.
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: "Activer le déverrouillage biométrique",
      cancelLabel: "Annuler",
      disableDeviceFallback: true,
    });
    if (result.success) {
      await activeBioConnexion();
      toaster("success", "Biométrie activée", "Déverrouillez Lockwords avec votre empreinte.");
    }
  };

  const confirmLogout = () =>
    Alert.alert("Se déconnecter ?", "Vous devrez saisir votre mot de passe maître pour revenir.", [
      { text: "Annuler", style: "cancel" },
      { text: "Se déconnecter", style: "destructive", onPress: () => void onLogout() },
    ]);

  return (
    <Screen title="Réglages">
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingTop: 0, gap: spacing.xl, paddingBottom: spacing.xxxl }}>
        <Section title="Compte">
          <ListItem
            title={userEmail || "Compte"}
            subtitle="Compte Lockwords"
            leading={<RowIcon name="person-outline" />}
          />
          <ListItem
            title="Changer le mot de passe maître"
            leading={<RowIcon name="key-outline" />}
            trailing={<Ionicons name="chevron-forward" size={18} color={colors.textMuted} />}
            onPress={() => navigation.navigate("ChangePassword")}
            divider={false}
          />
        </Section>

        <Section title="Sécurité">
          <ListItem
            title="Déverrouillage biométrique"
            subtitle={biometricsAvailable ? "Empreinte ou visage" : "Non disponible sur cet appareil"}
            leading={<RowIcon name="finger-print" />}
            trailing={
              <Switch
                accessibilityLabel="Déverrouillage biométrique"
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
                <AppText variant="bodyMedium">Verrouillage automatique</AppText>
                <AppText variant="callout" color="textSecondary">
                  {isBioConnexionActive ? "Après inactivité ou en quittant l'app" : "Sans biométrie, vous serez déconnecté"}
                </AppText>
              </View>
            </View>
            <View style={[styles.row, { gap: spacing.sm, flexWrap: "wrap" }]}>
              {AUTO_LOCK_OPTIONS.map((minutes) => (
                <Chip
                  key={minutes}
                  label={LOCK_LABELS[minutes]}
                  selected={autoLockMinutes === minutes}
                  onPress={() => setAutoLockMinutes(minutes)}
                />
              ))}
            </View>
          </View>
        </Section>

        <Section title="Apparence">
          <View style={{ padding: spacing.lg, gap: spacing.md }}>
            <View style={styles.row}>
              <RowIcon name="contrast-outline" />
              <AppText variant="bodyMedium">Thème</AppText>
            </View>
            <View style={[styles.row, { gap: spacing.sm }]}>
              {(Object.keys(THEME_LABELS) as ThemePreference[]).map((pref) => (
                <Chip key={pref} label={THEME_LABELS[pref]} selected={theme.preference === pref} onPress={() => theme.setPreference(pref)} />
              ))}
            </View>
          </View>
        </Section>

        <Section title="Session">
          <ListItem
            title="Se déconnecter"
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
