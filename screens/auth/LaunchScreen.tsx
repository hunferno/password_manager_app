import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { StatusBar } from "expo-status-bar";
import { useContext } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AppText, Button } from "../../components/ui";
import { AuthContext } from "../../context/authContext";
import { haptics } from "../../lib/haptics";
import type { AuthStackParamList } from "../../navigators/AuthNavigator";
import { MIN_TOUCH_TARGET, useTheme } from "../../theme";

type LaunchScreenProps = NativeStackScreenProps<AuthStackParamList, "Launch">;

const LaunchScreen = ({ navigation }: LaunchScreenProps) => {
  const { colors, radius, spacing, scheme } = useTheme();
  const { t } = useTranslation("auth");
  const {
    biometricConnexion,
    isBiometricSupported,
    isBiometricSet,
    isBioConnexionActive,
    authState,
  } = useContext(AuthContext);

  const canUnlockWithBiometrics =
    isBiometricSupported &&
    isBiometricSet &&
    isBioConnexionActive &&
    authState?.token != null;

  const bioConnexion = async () => {
    haptics.light();
    await biometricConnexion!();
  };

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]}>
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />
      <View style={[styles.flex, { padding: spacing.xl }]}>
        <View style={[styles.hero, { gap: spacing.md }]}>
          <Image
            source={require("../../assets/images/launchImg.png")}
            contentFit="contain"
            style={styles.logo}
            accessibilityIgnoresInvertColors
          />
          <AppText variant="display" align="center" accessibilityRole="header">
            Lockwords
          </AppText>
          <AppText variant="body" color="textSecondary" align="center">
            {t("launch.tagline")}
          </AppText>
        </View>

        <View style={{ gap: spacing.md }}>
          {canUnlockWithBiometrics && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("launch.unlockWithBiometrics")}
              onPress={() => bioConnexion()}
              style={({ pressed }) => [
                styles.bioButton,
                {
                  gap: spacing.sm,
                  borderRadius: radius.md,
                  borderColor: colors.primary,
                  backgroundColor: pressed
                    ? colors.primarySoft
                    : colors.surface,
                },
              ]}
            >
              <Ionicons name="finger-print" size={22} color={colors.primary} />
              <AppText variant="bodyMedium" color="primary">
                {t("launch.unlock")}
              </AppText>
            </Pressable>
          )}
          <Button
            title={t("shared.createAccount")}
            size="lg"
            fullWidth
            onPress={() =>
              navigation.navigate("Register", undefined, { pop: true })
            }
          />
          <Button
            title={t("shared.signIn")}
            variant="secondary"
            size="lg"
            fullWidth
            onPress={() =>
              navigation.navigate("Login", undefined, { pop: true })
            }
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  hero: { flex: 1, alignItems: "center", justifyContent: "center" },
  logo: { width: 112, height: 112 },
  bioButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minHeight: Math.max(54, MIN_TOUCH_TARGET),
    borderWidth: 1.5,
  },
});

export default LaunchScreen;
