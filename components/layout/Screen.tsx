import { useNavigation } from "@react-navigation/native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppText, IconButton } from "../ui";
import { useTheme } from "../../theme";

type ScreenProps = {
  children: ReactNode;
  /** Titre de grande taille (écrans racines des onglets). */
  title?: string;
  /** Titre compact avec bouton retour (écrans poussés dans une pile). */
  headerTitle?: string;
  showBack?: boolean;
  right?: ReactNode;
};

/** Gabarit commun : fond du thème, zones sûres et en-tête. */
export function Screen({ children, title, headerTitle, showBack = false, right }: ScreenProps) {
  const { colors, spacing } = useTheme();
  const { t } = useTranslation("common");
  const navigation = useNavigation();

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={[styles.flex, { backgroundColor: colors.background }]}>
      {(showBack || headerTitle || (right && !title)) && (
        <View style={[styles.header, { paddingHorizontal: spacing.sm, minHeight: 52 }]}>
          {showBack ? (
            <IconButton
              icon="chevron-back"
              size={24}
              color="text"
              accessibilityLabel={t("actions.back")}
              onPress={() => navigation.goBack()}
            />
          ) : (
            <View style={{ width: 44 }} />
          )}
          <AppText variant="headline" numberOfLines={1} style={styles.headerTitle}>
            {headerTitle ?? ""}
          </AppText>
          <View style={styles.right}>{right ?? <View style={{ width: 44 }} />}</View>
        </View>
      )}
      {title ? (
        <View style={[styles.titleRow, { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.md }]}>
          <AppText variant="display" accessibilityRole="header" style={styles.flex}>
            {title}
          </AppText>
          {!showBack && !headerTitle ? right : null}
        </View>
      ) : null}
      <View style={styles.flex}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center" },
  titleRow: { flexDirection: "row", alignItems: "center" },
  headerTitle: { flex: 1, textAlign: "center" },
  right: { flexDirection: "row", alignItems: "center", minWidth: 44, justifyContent: "flex-end" },
});
