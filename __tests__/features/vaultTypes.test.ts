import {
  filterVaultItems,
  itemTitle,
  sortVaultItems,
  toLoginItem,
  toNoteItem,
  type VaultItem,
} from "../../features/vault/vaultTypes";

const login = (id: string, name: string, extra: Partial<VaultItem> = {}): VaultItem =>
  ({ kind: "login", id, name, url: `${name.toLowerCase()}.com`, username: "moi", password: "x", twoFACode: "", favorite: false, ...extra }) as VaultItem;
const note = (id: string, title: string, extra: Partial<VaultItem> = {}): VaultItem =>
  ({ kind: "note", id, title, text: "", favorite: false, ...extra }) as VaultItem;

describe("conversion depuis l'API", () => {
  it("convertit un identifiant en complétant les champs manquants", () => {
    expect(
      toLoginItem({ _id: "1", name: "github", url: "github.com", username: "moi", password: "p", category: "x", twoFACode: "" })
    ).toEqual({
      kind: "login",
      id: "1",
      name: "github",
      url: "github.com",
      username: "moi",
      password: "p",
      twoFACode: "",
      favorite: false,
      createdAt: undefined,
      updatedAt: undefined,
    });
  });

  it("lit le favori et masque le texte par défaut de l'API pour une note vide", () => {
    const item = toNoteItem({ _id: "2", title: "Wifi", text: "Aucun texte n'a été saisi", favorite: true });
    expect(item).toMatchObject({ kind: "note", text: "", favorite: true });
    expect(itemTitle(item)).toBe("Wifi");
  });
});

describe("filterVaultItems", () => {
  const items = [
    login("1", "Github", { favorite: true }),
    login("2", "Société Générale"),
    note("3", "Wifi maison"),
  ];

  it("filtre par catégorie", () => {
    expect(filterVaultItems(items, "logins", "").map((i) => i.id)).toEqual(["1", "2"]);
    expect(filterVaultItems(items, "notes", "").map((i) => i.id)).toEqual(["3"]);
    expect(filterVaultItems(items, "favorites", "").map((i) => i.id)).toEqual(["1"]);
    expect(filterVaultItems(items, "all", "")).toHaveLength(3);
  });

  it("cherche sans tenir compte des accents ni de la casse", () => {
    expect(filterVaultItems(items, "all", "societe").map((i) => i.id)).toEqual(["2"]);
    expect(filterVaultItems(items, "all", "  WIFI ").map((i) => i.id)).toEqual(["3"]);
    expect(filterVaultItems(items, "all", "github.com").map((i) => i.id)).toEqual(["1"]);
  });

  it("ne cherche jamais dans les mots de passe ni le contenu des notes", () => {
    const secret = [login("1", "A", { password: "trouvemoi" } as Partial<VaultItem>), note("2", "B", { text: "trouvemoi" } as Partial<VaultItem>)];
    expect(filterVaultItems(secret, "all", "trouvemoi")).toEqual([]);
  });
});

describe("sortVaultItems", () => {
  it("place les favoris en premier puis trie par ordre alphabétique", () => {
    const sorted = sortVaultItems([note("1", "zèbre"), login("2", "Amazon"), login("3", "Netflix", { favorite: true }), note("4", "école")]);
    expect(sorted.map(itemTitle)).toEqual(["Netflix", "Amazon", "école", "zèbre"]);
  });
});
