import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { type ReactNode, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, Linking, ScrollView, StyleSheet, View } from "react-native";
import { Screen } from "../../components/layout/Screen";
import toaster from "../../components/toaster";
import {
  AppText,
  Avatar,
  Button,
  Card,
  EmptyState,
  IconButton,
  PasswordText,
  StrengthMeter,
} from "../../components/ui";
import { useCopy } from "../../features/vault/useCopy";
import { useVault } from "../../features/vault/VaultContext";
import { itemTitle, type LoginItem } from "../../features/vault/vaultTypes";
import { formatDateTime } from "../../lib/utils/formatDate";
import { generateTotp, parseTotpSecret, totpSecondsRemaining } from "../../lib/totp";
import type { VaultStackParamList } from "../../navigators/appTypes";
import { useTheme } from "../../theme";

type Props = NativeStackScreenProps<VaultStackParamList, "ItemDetail">;

function Field({ label, children, actions }: { label: string; children: ReactNode; actions?: ReactNode }) {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.xs }}>
      <AppText variant="caption" color="textMuted">
        {label}
      </AppText>
      <View style={styles.fieldRow}>
        <View style={styles.flex}>{children}</View>
        {actions}
      </View>
    </View>
  );
}

/** Code TOTP rafraîchi chaque seconde, ou texte brut si ce n'est pas une clé TOTP. */
function TwoFactorField({ value }: { value: string }) {
  const { colors } = useTheme();
  const { t } = useTranslation(["vault", "common"]);
  const copy = useCopy();
  const config = useMemo(() => parseTotpSecret(value), [value]);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!config) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [config]);

  if (!config) {
    return (
      <Field
        label={t("detail.fields.twoFA")}
        actions={<IconButton icon="copy-outline" accessibilityLabel={t("detail.copyTwoFA")} onPress={() => void copy(value, t("detail.fields.twoFA"))} />}
      >
        <AppText selectable>{value}</AppText>
      </Field>
    );
  }

  const code = generateTotp(config, now);
  const remaining = totpSecondsRemaining(config, now);
  const pretty = code.length === 6 ? `${code.slice(0, 3)} ${code.slice(3)}` : code;
  return (
    <Field
      label={t("detail.fields.twoFA")}
      actions={
        <View style={styles.fieldRow}>
          <AppText variant="caption" color={remaining <= 5 ? "danger" : "textMuted"} accessibilityLabel={t("detail.secondsRemaining", { count: remaining })}>
            {t("detail.seconds", { count: remaining })}
          </AppText>
          <IconButton icon="copy-outline" accessibilityLabel={t("detail.copyTwoFA")} onPress={() => void copy(code, t("detail.fields.twoFA"))} />
        </View>
      }
    >
      <AppText variant="mono" style={{ fontSize: 24, lineHeight: 30, color: colors.primary }} accessibilityLabel={t("detail.codeA11y", { code: code.split("").join(" ") })}>
        {pretty}
      </AppText>
    </Field>
  );
}

function LoginDetails({ item }: { item: LoginItem }) {
  const { spacing } = useTheme();
  const { t } = useTranslation(["vault", "common"]);
  const copy = useCopy();
  const [revealed, setRevealed] = useState(false);
  const url = /^https?:\/\//i.test(item.url) ? item.url : `https://${item.url}`;

  return (
    <Card style={{ gap: spacing.lg }}>
      <Field
        label={t("detail.fields.username")}
        actions={<IconButton icon="copy-outline" accessibilityLabel={t("detail.copyUsername")} onPress={() => void copy(item.username, t("detail.fields.username"))} />}
      >
        <AppText selectable>{item.username}</AppText>
      </Field>
      <Field
        label={t("detail.fields.password")}
        actions={
          <View style={styles.fieldRow}>
            <IconButton
              icon={revealed ? "eye-off-outline" : "eye-outline"}
              accessibilityLabel={revealed ? t("common:password.hide") : t("common:password.show")}
              onPress={() => setRevealed((v) => !v)}
            />
            <IconButton icon="copy-outline" accessibilityLabel={t("detail.copyPassword")} onPress={() => void copy(item.password, t("detail.fields.password"))} />
          </View>
        }
      >
        {revealed ? (
          <PasswordText value={item.password} align="left" size={16} />
        ) : (
          <AppText accessibilityLabel={t("common:password.hidden")} style={{ letterSpacing: 3 }}>
            ••••••••••••
          </AppText>
        )}
      </Field>
      <StrengthMeter password={item.password} />
      {item.twoFACode ? <TwoFactorField value={item.twoFACode} /> : null}
      <Field
        label={t("detail.fields.website")}
        actions={<IconButton icon="open-outline" accessibilityLabel={t("detail.openWebsite")} onPress={() => void Linking.openURL(url)} />}
      >
        <AppText color="primary" numberOfLines={1}>
          {item.url}
        </AppText>
      </Field>
    </Card>
  );
}

export default function ItemDetailScreen({ navigation, route }: Props) {
  const { spacing } = useTheme();
  const { t } = useTranslation(["vault", "common"]);
  const { getItem, toggleFavorite, deleteItem } = useVault();
  const copy = useCopy();
  const item = getItem(route.params.kind, route.params.id);

  if (!item) {
    return (
      <Screen showBack>
        <EmptyState icon="alert-circle-outline" title={t("detail.notFound.title")} description={t("detail.notFound.description")} />
      </Screen>
    );
  }

  const confirmDelete = () =>
    Alert.alert(t("delete.title", { name: itemTitle(item) }), t("delete.message"), [
      { text: t("common:actions.cancel"), style: "cancel" },
      {
        text: t("common:actions.delete"),
        style: "destructive",
        onPress: async () => {
          const result = await deleteItem(item);
          if (result.ok) {
            toaster("success", t("delete.successTitle"), t("delete.successMessage", { name: itemTitle(item) }));
            navigation.goBack();
          } else {
            toaster("error", t("delete.errorTitle"), result.message);
          }
        },
      },
    ]);

  return (
    <Screen
      showBack
      right={
        <>
          <IconButton
            icon={item.favorite ? "star" : "star-outline"}
            color={item.favorite ? "warning" : "textSecondary"}
            haptic
            accessibilityLabel={item.favorite ? t("favorites.remove") : t("favorites.add")}
            onPress={() => void toggleFavorite(item)}
          />
          <IconButton
            icon="create-outline"
            accessibilityLabel={t("common:actions.edit")}
            onPress={() => navigation.navigate(item.kind === "login" ? "EditLogin" : "EditNote", { id: item.id })}
          />
        </>
      }
    >
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxxl }}>
        <View style={[styles.hero, { gap: spacing.sm }]}>
          <Avatar name={itemTitle(item)} size={64} />
          <AppText variant="title" align="center">
            {itemTitle(item)}
          </AppText>
          {item.kind === "login" ? (
            <AppText color="textSecondary">{item.url}</AppText>
          ) : (
            <View style={styles.fieldRow}>
              <Ionicons name="document-text-outline" size={14} />
              <AppText variant="caption" color="textSecondary">
                {t("secureNote")}
              </AppText>
            </View>
          )}
        </View>

        {item.kind === "login" ? (
          <LoginDetails item={item} />
        ) : (
          <Card style={{ gap: spacing.md }}>
            <Field
              label={t("detail.fields.content")}
              actions={
                item.text ? (
                  <IconButton icon="copy-outline" accessibilityLabel={t("detail.copyNote")} onPress={() => void copy(item.text, t("detail.fields.note"))} />
                ) : null
              }
            >
              <AppText selectable color={item.text ? "text" : "textMuted"}>
                {item.text || t("detail.emptyNote")}
              </AppText>
            </Field>
          </Card>
        )}

        {(item.createdAt || item.updatedAt) && (
          <View style={{ gap: spacing.xs }}>
            {item.updatedAt ? (
              <AppText variant="caption" color="textMuted">
                {t("detail.updatedAt", { date: formatDateTime(item.updatedAt) })}
              </AppText>
            ) : null}
            {item.createdAt ? (
              <AppText variant="caption" color="textMuted">
                {t("detail.createdAt", { date: formatDateTime(item.createdAt) })}
              </AppText>
            ) : null}
          </View>
        )}

        <Button title={t("common:actions.delete")} variant="secondary" icon="trash-outline" onPress={confirmDelete} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  fieldRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  hero: { alignItems: "center", paddingVertical: 8 },
});
