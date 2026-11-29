import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useMemo, useRef, useState } from "react";
import { Alert, FlatList, Modal, Pressable, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import ReanimatedSwipeable, {
  type SwipeableMethods,
} from "react-native-gesture-handler/ReanimatedSwipeable";
import { Screen } from "../../components/layout/Screen";
import toaster from "../../components/toaster";
import {
  AppText,
  Avatar,
  Chip,
  EmptyState,
  IconButton,
  ListItem,
  ListItemSkeleton,
  TextField,
} from "../../components/ui";
import { useCopy } from "../../features/vault/useCopy";
import { useVault } from "../../features/vault/VaultContext";
import {
  filterVaultItems,
  itemTitle,
  type VaultFilter,
  type VaultItem,
} from "../../features/vault/vaultTypes";
import { haptics } from "../../lib/haptics";
import type { VaultStackParamList } from "../../navigators/appTypes";
import { useTheme } from "../../theme";

type Props = NativeStackScreenProps<VaultStackParamList, "VaultHome">;

const FILTERS: { key: VaultFilter; label: string }[] = [
  { key: "all", label: "Tout" },
  { key: "logins", label: "Identifiants" },
  { key: "notes", label: "Notes" },
  { key: "favorites", label: "Favoris" },
];

export default function VaultScreen({ navigation }: Props) {
  const { colors, spacing, radius } = useTheme();
  const { items, loading, refreshing, error, refresh, deleteItem, toggleFavorite } = useVault();
  const copy = useCopy();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<VaultFilter>("all");
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const openSwipeable = useRef<SwipeableMethods | null>(null);

  const counts = useMemo(
    () => ({
      all: items.length,
      logins: items.filter((i) => i.kind === "login").length,
      notes: items.filter((i) => i.kind === "note").length,
      favorites: items.filter((i) => i.favorite).length,
    }),
    [items]
  );
  const visible = useMemo(() => filterVaultItems(items, filter, query), [items, filter, query]);

  const confirmDelete = (item: VaultItem, swipeable?: SwipeableMethods) => {
    haptics.warning();
    Alert.alert(
      `Supprimer « ${itemTitle(item)} » ?`,
      "Cette action est définitive.",
      [
        { text: "Annuler", style: "cancel", onPress: () => swipeable?.close() },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            const result = await deleteItem(item);
            if (result.ok) toaster("success", "Supprimé", `« ${itemTitle(item)} » a été supprimé.`);
            else toaster("error", "Suppression impossible", result.message);
          },
        },
      ]
    );
  };

  const openAdd = (kind: "login" | "note") => {
    setAddMenuOpen(false);
    navigation.navigate(kind === "login" ? "EditLogin" : "EditNote");
  };

  const renderItem = ({ item }: { item: VaultItem }) => (
    <ReanimatedSwipeable
      friction={2}
      rightThreshold={60}
      overshootRight={false}
      onSwipeableWillOpen={() => openSwipeable.current?.close()}
      renderRightActions={(_progress, _translation, methods) => (
        <View style={[styles.swipeActions, { backgroundColor: colors.surface }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={item.favorite ? "Retirer des favoris" : "Ajouter aux favoris"}
            onPress={() => {
              methods.close();
              void toggleFavorite(item);
            }}
            style={[styles.swipeButton, { backgroundColor: colors.warning }]}
          >
            <Ionicons name={item.favorite ? "star" : "star-outline"} size={22} color={colors.surface} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Supprimer"
            onPress={() => confirmDelete(item, methods)}
            style={[styles.swipeButton, { backgroundColor: colors.danger }]}
          >
            <Ionicons name="trash-outline" size={22} color={colors.onDanger} />
          </Pressable>
        </View>
      )}
    >
      <View style={{ backgroundColor: colors.background }}>
        <ListItem
          testID={`vault-item-${item.kind}-${item.id}`}
          title={itemTitle(item)}
          subtitle={item.kind === "login" ? item.username || item.url : "Note sécurisée"}
          accessibilityHint="Ouvre la fiche. Glissez vers la gauche pour plus d'actions."
          leading={
            <View>
              <Avatar name={itemTitle(item)} />
              {item.favorite && (
                <View style={[styles.star, { backgroundColor: colors.background }]}>
                  <Ionicons name="star" size={12} color={colors.warning} />
                </View>
              )}
            </View>
          }
          onPress={() => navigation.navigate("ItemDetail", { kind: item.kind, id: item.id })}
          trailing={
            item.kind === "login" ? (
              <IconButton
                icon="copy-outline"
                accessibilityLabel={`Copier le mot de passe de ${item.name}`}
                onPress={() => void copy(item.password, "Mot de passe")}
              />
            ) : (
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            )
          }
        />
      </View>
    </ReanimatedSwipeable>
  );

  return (
    <Screen
      title="Coffre"
      right={
        <IconButton
          icon="add"
          size={26}
          variant="soft"
          color="primary"
          accessibilityLabel="Ajouter un élément"
          onPress={() => setAddMenuOpen(true)}
        />
      }
    >
      <View style={{ paddingHorizontal: spacing.lg, gap: spacing.md }}>
        <TextField
          label="Rechercher"
          icon="search"
          placeholder="Github, Netflix, wifi…"
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
          {FILTERS.map(({ key, label }) => (
            <Chip
              key={key}
              label={label}
              count={counts[key]}
              selected={filter === key}
              onPress={() => setFilter(key)}
            />
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <View style={{ marginTop: spacing.md }}>
          {Array.from({ length: 6 }, (_, i) => (
            <ListItemSkeleton key={i} />
          ))}
        </View>
      ) : (
        <FlatList
          data={visible}
          keyExtractor={(item) => `${item.kind}-${item.id}`}
          renderItem={renderItem}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[{ paddingTop: spacing.md, paddingBottom: spacing.xxl }, visible.length === 0 && styles.flexGrow]}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} colors={[colors.primary]} />
          }
          ListEmptyComponent={
            error ? (
              <EmptyState
                icon="cloud-offline-outline"
                title="Impossible de charger le coffre"
                description={error}
                action={{ label: "Réessayer", onPress: () => void refresh() }}
              />
            ) : items.length === 0 ? (
              <EmptyState
                icon="key-outline"
                title="Ajoutez votre premier identifiant"
                description="Vos mots de passe et notes sont chiffrés et disponibles sur tous vos appareils."
                action={{ label: "Ajouter un identifiant", onPress: () => openAdd("login") }}
              />
            ) : (
              <EmptyState
                icon="search-outline"
                title="Aucun résultat"
                description={query ? `Rien ne correspond à « ${query} ».` : "Aucun élément dans ce filtre."}
              />
            )
          }
        />
      )}

      <Modal visible={addMenuOpen} transparent animationType="fade" onRequestClose={() => setAddMenuOpen(false)}>
        <Pressable
          accessibilityLabel="Fermer"
          style={[styles.backdrop, { backgroundColor: colors.overlay }]}
          onPress={() => setAddMenuOpen(false)}
        >
          <View
            style={[
              styles.sheet,
              { backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.sm, margin: spacing.lg },
            ]}
          >
            <AppText variant="caption" color="textMuted" style={{ padding: spacing.md }}>
              AJOUTER
            </AppText>
            <ListItem
              title="Identifiant"
              subtitle="Site, application, compte"
              leading={<Ionicons name="key-outline" size={22} color={colors.primary} />}
              onPress={() => openAdd("login")}
            />
            <ListItem
              title="Note sécurisée"
              subtitle="Code wifi, carte, texte libre"
              leading={<Ionicons name="document-text-outline" size={22} color={colors.primary} />}
              onPress={() => openAdd("note")}
              divider={false}
            />
          </View>
        </Pressable>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flexGrow: { flexGrow: 1 },
  swipeActions: { flexDirection: "row" },
  swipeButton: { width: 72, alignItems: "center", justifyContent: "center" },
  star: { position: "absolute", right: -4, bottom: -4, borderRadius: 10, padding: 2 },
  backdrop: { flex: 1, justifyContent: "flex-end" },
  sheet: { overflow: "hidden" },
});
