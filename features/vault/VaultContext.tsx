import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AppContext } from "../../context/appContext";
import i18n from "../../i18n";
import type { IdentificationType } from "../../types/identificationType";
import type { SecureTextType } from "../../types/secureTextType";
import {
  type LoginInput,
  type NoteInput,
  sortVaultItems,
  toLoginItem,
  toNoteItem,
  type VaultItem,
} from "./vaultTypes";

type Result = { ok: true } | { ok: false; message: string };

type VaultContextValue = {
  items: VaultItem[];
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  getItem: (kind: VaultItem["kind"], id: string) => VaultItem | undefined;
  saveLogin: (input: LoginInput, id?: string) => Promise<Result>;
  saveNote: (input: NoteInput, id?: string) => Promise<Result>;
  toggleFavorite: (item: VaultItem) => Promise<Result>;
  deleteItem: (item: VaultItem) => Promise<Result>;
};

const VaultContext = createContext<VaultContextValue | null>(null);

const errorMessage = (value: unknown): string | null =>
  value !== null &&
  typeof value === "object" &&
  "error" in value &&
  (value as { error: unknown }).error === true
    ? String((value as { message?: unknown }).message ?? i18n.t("common:errors.generic"))
    : null;

const toResult = (value: unknown): Result => {
  const message = errorMessage(value);
  return message ? { ok: false, message } : { ok: true };
};

export function VaultProvider({ children }: { children: ReactNode }) {
  const api = useContext(AppContext);
  const [items, setItems] = useState<VaultItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const apiRef = useRef(api);
  useEffect(() => {
    apiRef.current = api;
  }, [api]);

  const load = useCallback(async () => {
    const [logins, notes] = await Promise.all([
      apiRef.current.onGetAllIdentifications(),
      apiRef.current.onGetAllSecureText(),
    ]);
    const loadError = errorMessage(logins) ?? errorMessage(notes);
    if (loadError) {
      setError(loadError);
      return;
    }
    setError(null);
    setItems(
      sortVaultItems([
        ...(logins as IdentificationType[]).map(toLoginItem),
        ...(notes as SecureTextType[]).map(toNoteItem),
      ])
    );
  }, []);

  useEffect(() => {
    let active = true;
    load().finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [load]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  const getItem = useCallback(
    (kind: VaultItem["kind"], id: string) => items.find((i) => i.kind === kind && i.id === id),
    [items]
  );

  const saveLogin = useCallback(
    async (input: LoginInput, id?: string) => {
      const payload = { ...input, category: "Identification" };
      const result = toResult(
        id
          ? await apiRef.current.onUpdateIdentification(id, payload)
          : await apiRef.current.onCreateIdentification(payload)
      );
      if (result.ok) await load();
      return result;
    },
    [load]
  );

  const saveNote = useCallback(
    async (input: NoteInput, id?: string) => {
      const result = toResult(
        id
          ? await apiRef.current.onUpdateSecureText(id, input)
          : await apiRef.current.onCreateSecureText(input)
      );
      if (result.ok) await load();
      return result;
    },
    [load]
  );

  const toggleFavorite = useCallback(async (item: VaultItem) => {
    const favorite = !item.favorite;
    // Mise à jour optimiste, annulée si l'API refuse.
    const apply = (value: boolean) =>
      setItems((current) =>
        sortVaultItems(
          current.map((i) => (i.kind === item.kind && i.id === item.id ? { ...i, favorite: value } : i))
        )
      );
    apply(favorite);
    const result = toResult(
      item.kind === "login"
        ? await apiRef.current.onUpdateIdentification(item.id, { favorite })
        : await apiRef.current.onUpdateSecureText(item.id, { favorite })
    );
    if (!result.ok) apply(item.favorite);
    return result;
  }, []);

  const deleteItem = useCallback(async (item: VaultItem) => {
    const result = toResult(
      item.kind === "login"
        ? await apiRef.current.onDeleteIdentification(item.id)
        : await apiRef.current.onDeleteSecureText(item.id)
    );
    if (result.ok) {
      setItems((current) => current.filter((i) => !(i.kind === item.kind && i.id === item.id)));
    }
    return result;
  }, []);

  const value = useMemo(
    () => ({ items, loading, refreshing, error, refresh, getItem, saveLogin, saveNote, toggleFavorite, deleteItem }),
    [items, loading, refreshing, error, refresh, getItem, saveLogin, saveNote, toggleFavorite, deleteItem]
  );

  return <VaultContext.Provider value={value}>{children}</VaultContext.Provider>;
}

export function useVault(): VaultContextValue {
  const context = useContext(VaultContext);
  if (!context) throw new Error("useVault doit être utilisé dans un VaultProvider.");
  return context;
}
