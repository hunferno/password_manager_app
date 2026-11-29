import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import { type ComponentProps, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { Screen } from "../../components/layout/Screen";
import { AppText, Avatar, Card, EmptyState, ListItem, Skeleton } from "../../components/ui";
import { useVault } from "../../features/vault/VaultContext";
import type { LoginItem } from "../../features/vault/vaultTypes";
import { analyzePasswordHealth, type HealthItem } from "../../lib/passwordHealth";
import type { AppTabParamList } from "../../navigators/appTypes";
import { type ColorTokens, useTheme } from "../../theme";

function Stat({ value, label, color, icon }: { value: number; label: string; color: keyof ColorTokens; icon: ComponentProps<typeof Ionicons>["name"] }) {
  const { colors, spacing, radius } = useTheme();
  return (
    <View style={[styles.stat, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.lg, padding: spacing.md, gap: spacing.xs }]}>
      <Ionicons name={icon} size={18} color={colors[color]} />
      <AppText variant="title">{value}</AppText>
      <AppText variant="caption" color="textSecondary">
        {label}
      </AppText>
    </View>
  );
}

export default function HealthScreen() {
  const { colors, spacing } = useTheme();
  const { t } = useTranslation("health");
  const navigation = useNavigation<BottomTabNavigationProp<AppTabParamList>>();
  const { items, loading, refreshing, refresh } = useVault();

  const logins = useMemo(() => items.filter((i): i is LoginItem => i.kind === "login"), [items]);
  const report = useMemo(
    () => analyzePasswordHealth(logins.map((l) => ({ id: l.id, name: l.name, password: l.password }))),
    [logins]
  );
  const scoreColor = report.score >= 80 ? colors.success : report.score >= 50 ? colors.warning : colors.danger;
  const reusedCount = report.reused.reduce((sum, group) => sum + group.length, 0);

  const open = (item: HealthItem) =>
    navigation.navigate("VaultTab", { screen: "ItemDetail", params: { kind: "login", id: item.id }, initial: false });

  const renderItem = (item: HealthItem, subtitle: string, last: boolean) => (
    <ListItem
      key={item.id}
      title={item.name}
      subtitle={subtitle}
      leading={<Avatar name={item.name} size={36} />}
      onPress={() => open(item)}
      divider={!last}
      trailing={<Ionicons name="chevron-forward" size={18} color={colors.textMuted} />}
    />
  );

  return (
    <Screen title={t("title")}>
      <ScrollView
        contentContainerStyle={{ padding: spacing.lg, paddingTop: 0, gap: spacing.lg, paddingBottom: spacing.xxxl }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} colors={[colors.primary]} />}
      >
        {loading ? (
          <Card style={{ gap: spacing.md }}>
            <Skeleton width={120} height={48} />
            <Skeleton width="70%" />
          </Card>
        ) : logins.length === 0 ? (
          <EmptyState
            icon="pulse-outline"
            title={t("empty.title")}
            description={t("empty.description")}
          />
        ) : (
          <>
            <Card style={{ alignItems: "center", gap: spacing.xs }}>
              <AppText variant="display" style={{ fontSize: 52, lineHeight: 60, color: scoreColor }} accessibilityLabel={t("score.a11y", { score: report.score })}>
                {report.score}
              </AppText>
              <AppText color="textSecondary">{t("score.label")}</AppText>
              <AppText variant="caption" color="textMuted" align="center">
                {t("score.local")}
              </AppText>
            </Card>

            <View style={[styles.stats, { gap: spacing.sm }]}>
              <Stat value={report.strongCount} label={t("stats.strong")} color="success" icon="shield-checkmark" />
              <Stat value={report.weak.length} label={t("stats.weak")} color="danger" icon="warning" />
              <Stat value={reusedCount} label={t("stats.reused")} color="warning" icon="copy" />
            </View>

            {report.reused.length > 0 && (
              <View style={{ gap: spacing.sm }}>
                <AppText variant="headline">{t("reused.title")}</AppText>
                <AppText variant="callout" color="textSecondary">
                  {t("reused.description")}
                </AppText>
                {report.reused.map((group, index) => (
                  <Card key={index} padded={false}>
                    {group.map((item, i) => renderItem(item, t("reused.sameAs", { count: group.length - 1 }), i === group.length - 1))}
                  </Card>
                ))}
              </View>
            )}

            {report.weak.length > 0 && (
              <View style={{ gap: spacing.sm }}>
                <AppText variant="headline">{t("weak.title")}</AppText>
                <Card padded={false}>
                  {report.weak.map((item, i) => renderItem(item, t("weak.subtitle"), i === report.weak.length - 1))}
                </Card>
              </View>
            )}

            {report.weak.length === 0 && report.reused.length === 0 && (
              <EmptyState icon="shield-checkmark-outline" title={t("allGood.title")} description={t("allGood.description")} />
            )}
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: "row" },
  stat: { flex: 1, borderWidth: StyleSheet.hairlineWidth },
});
