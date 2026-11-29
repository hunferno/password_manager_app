import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { AppText, Button } from "../../components/ui";
import { useTheme } from "../../theme";
import { useLock } from "./LockContext";

/**
 * Écran de verrouillage et cache de confidentialité, affichés par-dessus l'app.
 * Le déverrouillage biométrique est proposé automatiquement à l'affichage.
 */
export function LockOverlay() {
  const { locked, obscured, unlock } = useLock();
  const { colors, spacing, radius } = useTheme();
  const { t } = useTranslation("lock");
  const prompted = useRef(false);

  useEffect(() => {
    if (!locked) {
      prompted.current = false;
      return;
    }
    if (!obscured && !prompted.current) {
      prompted.current = true;
      void unlock();
    }
  }, [locked, obscured, unlock]);

  if (!locked && !obscured) return null;

  return (
    <View
      style={[StyleSheet.absoluteFill, styles.center, { backgroundColor: colors.background, padding: spacing.xl, gap: spacing.lg }]}
      accessibilityViewIsModal
    >
      <View
        style={{
          width: 72,
          height: 72,
          borderRadius: radius.lg,
          backgroundColor: colors.primarySoft,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Ionicons name="lock-closed" size={34} color={colors.primary} />
      </View>
      <AppText variant="title" align="center">
        Lockwords
      </AppText>
      {locked && (
        <>
          <AppText variant="callout" color="textSecondary" align="center">
            {t("locked")}
          </AppText>
          <Button title={t("unlock")} icon="finger-print" onPress={() => void unlock()} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center", zIndex: 1000 },
});
