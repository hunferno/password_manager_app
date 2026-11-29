import { WORDLIST_FR } from "../../lib/utils/wordlistFr";

describe("WORDLIST_FR", () => {
  it("contient au moins 1024 mots", () => {
    expect(WORDLIST_FR.length).toBeGreaterThanOrEqual(1024);
  });

  it("ne contient que des mots distincts", () => {
    expect(new Set(WORDLIST_FR).size).toBe(WORDLIST_FR.length);
  });

  it("ne contient que des minuscules ASCII sans accents de 4 à 8 lettres", () => {
    const invalid = WORDLIST_FR.filter((word) => !/^[a-z]{4,8}$/.test(word));
    expect(invalid).toEqual([]);
  });

  it("est figée", () => {
    expect(Object.isFrozen(WORDLIST_FR)).toBe(true);
  });
});
