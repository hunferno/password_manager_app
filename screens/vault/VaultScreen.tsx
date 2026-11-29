import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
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

const FILTERS: VaultFilter[] = ["all", "logins", "notes", "favorites"];

export default function VaultScreen({ navigation }: Props) {
  const { colors, spacing, radius } = useTheme();
  const { t } = useTranslation(["vault", "common"]);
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
      t("delete.title", { name: itemTitle(item) }),
      t("delete.message"),
      [
        { text: t("common:actions.cancel"), style: "cancel", onPress: () => swipeable?.close() },
        {
          text: t("common:actions.delete"),
          style: "destructive",
          onPress: async () => {
            const result = await deleteItem(item);
            if (result.ok) toaster("success", t("delete.successTitle"), t("delete.successMessage", { name: itemTitle(item) }));
            else toaster("error", t("delete.errorTitle"), result.message);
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
            accessibilityLabel={item.favorite ? t("favorites.remove") : t("favorites.add")}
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
            accessibilityLabel={t("common:actions.delete")}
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
          subtitle={item.kind === "login" ? item.username || item.url : t("secureNote")}
          accessibilityHint={t("home.itemHint")}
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
                accessibilityLabel={t("home.copyPasswordOf", { name: item.name })}
                onPress={() => void copy(item.password, t("detail.fields.password"))}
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
      title={t("home.title")}
      right={
        <IconButton
          icon="add"
          size={26}
          variant="soft"
          color="primary"
          accessibilityLabel={t("home.add")}
          onPress={() => setAddMenuOpen(true)}
        />
      }
    >
      <View style={{ paddingHorizontal: spacing.lg, gap: spacing.md }}>
        <TextField
          label={t("home.search.label")}
          icon="search"
          placeholder={t("home.search.placeholder")}
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
          {FILTERS.map((key) => (
            <Chip
              key={key}
              label={t(`home.filters.${key}`)}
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
                title={t("home.loadError")}
                description={error}
                action={{ label: t("common:actions.retry"), onPress: () => void refresh() }}
              />
            ) : items.length === 0 ? (
              <EmptyState
                icon="key-outline"
                title={t("home.empty.title")}
                description={t("home.empty.description")}
                action={{ label: t("home.empty.action"), onPress: () => openAdd("login") }}
              />
            ) : (
              <EmptyState
                icon="search-outline"
                title={t("home.noResults.title")}
                description={query ? t("home.noResults.query", { query }) : t("home.noResults.filter")}
              />
            )
          }
        />
      )}

      <Modal visible={addMenuOpen} transparent animationType="fade" onRequestClose={() => setAddMenuOpen(false)}>
        <Pressable
          accessibilityLabel={t("common:actions.close")}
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
              {t("home.addMenu.title")}
            </AppText>
            <ListItem
              title={t("home.addMenu.login.title")}
              subtitle={t("home.addMenu.login.subtitle")}
              leading={<Ionicons name="key-outline" size={22} color={colors.primary} />}
              onPress={() => openAdd("login")}
            />
            <ListItem
              title={t("home.addMenu.note.title")}
              subtitle={t("home.addMenu.note.subtitle")}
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
