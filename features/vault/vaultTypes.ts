import type { IdentificationType } from "../../types/identificationType";
import type { SecureTextType } from "../../types/secureTextType";

export type LoginItem = {
  kind: "login";
  id: string;
  name: string;
  url: string;
  username: string;
  password: string;
  twoFACode: string;
  favorite: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type NoteItem = {
  kind: "note";
  id: string;
  title: string;
  text: string;
  favorite: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type VaultItem = LoginItem | NoteItem;

export type VaultFilter = "all" | "logins" | "notes" | "favorites";

export type LoginInput = Pick<LoginItem, "name" | "url" | "username" | "password" | "twoFACode">;
export type NoteInput = Pick<NoteItem, "title" | "text">;

/** Texte affiché en titre d'un élément du coffre. */
export const itemTitle = (item: VaultItem) => (item.kind === "login" ? item.name : item.title);

export const toLoginItem = (raw: IdentificationType): LoginItem => ({
  kind: "login",
  id: raw._id ?? "",
  name: raw.name ?? "",
  url: raw.url ?? "",
  username: raw.username ?? "",
  password: raw.password ?? "",
  twoFACode: raw.twoFACode ?? "",
  favorite: raw.favorite === true,
  createdAt: raw.createdAt,
  updatedAt: raw.updatedAt,
});

// L'API stocke ce texte par défaut quand une note est créée sans contenu.
const EMPTY_NOTE_PLACEHOLDER = "Aucun texte n'a été saisi";

export const toNoteItem = (raw: SecureTextType): NoteItem => ({
  kind: "note",
  id: raw._id ?? "",
  title: raw.title ?? "",
  text: raw.text && raw.text !== EMPTY_NOTE_PLACEHOLDER ? raw.text : "",
  favorite: raw.favorite === true,
  createdAt: raw.createdAt,
  updatedAt: raw.updatedAt,
});

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();

/** Filtre local : catégorie puis recherche (sans accents ni casse). */
export function filterVaultItems(items: VaultItem[], filter: VaultFilter, query: string): VaultItem[] {
  const q = normalize(query);
  return items.filter((item) => {
    if (filter === "logins" && item.kind !== "login") return false;
    if (filter === "notes" && item.kind !== "note") return false;
    if (filter === "favorites" && !item.favorite) return false;
    if (!q) return true;
    const haystack =
      item.kind === "login" ? [item.name, item.url, item.username] : [item.title];
    return haystack.some((field) => normalize(field).includes(q));
  });
}

/** Tri : favoris d'abord, puis ordre alphabétique (fr). */
export function sortVaultItems(items: VaultItem[]): VaultItem[] {
  return [...items].sort((a, b) => {
    if (a.favorite !== b.favorite) return a.favorite ? -1 : 1;
    return itemTitle(a).localeCompare(itemTitle(b), "fr", { sensitivity: "base" });
  });
}
