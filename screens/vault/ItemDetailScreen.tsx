import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { type ReactNode, useEffect, useMemo, useState } from "react";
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
import { formatDateTimeFr } from "../../lib/utils/formatDate";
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
        label="Code 2FA"
        actions={<IconButton icon="copy-outline" accessibilityLabel="Copier le code 2FA" onPress={() => void copy(value, "Code 2FA")} />}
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
      label="Code 2FA"
      actions={
        <View style={styles.fieldRow}>
          <AppText variant="caption" color={remaining <= 5 ? "danger" : "textMuted"} accessibilityLabel={`${remaining} secondes restantes`}>
            {remaining} s
          </AppText>
          <IconButton icon="copy-outline" accessibilityLabel="Copier le code 2FA" onPress={() => void copy(code, "Code 2FA")} />
        </View>
      }
    >
      <AppText variant="mono" style={{ fontSize: 24, lineHeight: 30, color: colors.primary }} accessibilityLabel={`Code ${code.split("").join(" ")}`}>
        {pretty}
      </AppText>
    </Field>
  );
}

function LoginDetails({ item }: { item: LoginItem }) {
  const { spacing } = useTheme();
  const copy = useCopy();
  const [revealed, setRevealed] = useState(false);
  const url = /^https?:\/\//i.test(item.url) ? item.url : `https://${item.url}`;

  return (
    <Card style={{ gap: spacing.lg }}>
      <Field
        label="Identifiant"
        actions={<IconButton icon="copy-outline" accessibilityLabel="Copier l'identifiant" onPress={() => void copy(item.username, "Identifiant")} />}
      >
        <AppText selectable>{item.username}</AppText>
      </Field>
      <Field
        label="Mot de passe"
        actions={
          <View style={styles.fieldRow}>
            <IconButton
              icon={revealed ? "eye-off-outline" : "eye-outline"}
              accessibilityLabel={revealed ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              onPress={() => setRevealed((v) => !v)}
            />
            <IconButton icon="copy-outline" accessibilityLabel="Copier le mot de passe" onPress={() => void copy(item.password, "Mot de passe")} />
          </View>
        }
      >
        {revealed ? (
          <PasswordText value={item.password} align="left" size={16} />
        ) : (
          <AppText accessibilityLabel="Mot de passe masqué" style={{ letterSpacing: 3 }}>
            ••••••••••••
          </AppText>
        )}
      </Field>
      <StrengthMeter password={item.password} />
      {item.twoFACode ? <TwoFactorField value={item.twoFACode} /> : null}
      <Field
        label="Site web"
        actions={<IconButton icon="open-outline" accessibilityLabel="Ouvrir le site" onPress={() => void Linking.openURL(url)} />}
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
  const { getItem, toggleFavorite, deleteItem } = useVault();
  const copy = useCopy();
  const item = getItem(route.params.kind, route.params.id);

  if (!item) {
    return (
      <Screen showBack>
        <EmptyState icon="alert-circle-outline" title="Élément introuvable" description="Il a peut-être été supprimé." />
      </Screen>
    );
  }

  const confirmDelete = () =>
    Alert.alert(`Supprimer « ${itemTitle(item)} » ?`, "Cette action est définitive.", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Supprimer",
        style: "destructive",
        onPress: async () => {
          const result = await deleteItem(item);
          if (result.ok) {
            toaster("success", "Supprimé", `« ${itemTitle(item)} » a été supprimé.`);
            navigation.goBack();
          } else {
            toaster("error", "Suppression impossible", result.message);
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
            accessibilityLabel={item.favorite ? "Retirer des favoris" : "Ajouter aux favoris"}
            onPress={() => void toggleFavorite(item)}
          />
          <IconButton
            icon="create-outline"
            accessibilityLabel="Modifier"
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
                Note sécurisée
              </AppText>
            </View>
          )}
        </View>

        {item.kind === "login" ? (
          <LoginDetails item={item} />
        ) : (
          <Card style={{ gap: spacing.md }}>
            <Field
              label="Contenu"
              actions={
                item.text ? (
                  <IconButton icon="copy-outline" accessibilityLabel="Copier la note" onPress={() => void copy(item.text, "Note")} />
                ) : null
              }
            >
              <AppText selectable color={item.text ? "text" : "textMuted"}>
                {item.text || "Cette note est vide."}
              </AppText>
            </Field>
          </Card>
        )}

        {(item.createdAt || item.updatedAt) && (
          <View style={{ gap: spacing.xs }}>
            {item.updatedAt ? (
              <AppText variant="caption" color="textMuted">
                Modifié le {formatDateTimeFr(item.updatedAt)}
              </AppText>
            ) : null}
            {item.createdAt ? (
              <AppText variant="caption" color="textMuted">
                Créé le {formatDateTimeFr(item.createdAt)}
              </AppText>
            ) : null}
          </View>
        )}

        <Button title="Supprimer" variant="secondary" icon="trash-outline" onPress={confirmDelete} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  fieldRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  hero: { alignItems: "center", paddingVertical: 8 },
});
