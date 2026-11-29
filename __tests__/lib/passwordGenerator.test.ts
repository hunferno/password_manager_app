import {
  PASSWORD_CHARSETS,
  generatePassphrase,
  generatePassword,
  getPasswordStrength,
} from "../../lib/utils/passwordGenerator";
import { WORDLIST_FR } from "../../lib/utils/wordlistFr";

const all = { letters: true, numbers: true, symbols: true };

describe("generatePassword", () => {
  it("respecte la longueur demandée", () => {
    for (const length of [1, 8, 20, 64]) {
      expect(generatePassword({ ...all, length })).toHaveLength(length);
    }
  });

  it("n'utilise que les jeux de caractères activés", () => {
    const onlyNumbers = generatePassword({
      length: 200,
      letters: false,
      numbers: true,
      symbols: false,
    });
    expect(onlyNumbers).toMatch(/^[0-9]+$/);

    const onlySymbols = generatePassword({
      length: 200,
      letters: false,
      numbers: false,
      symbols: true,
    });
    for (const char of onlySymbols) {
      expect(PASSWORD_CHARSETS.symbols).toContain(char);
    }
  });

  it("utilise la source d'aléa injectée (tirages puis mélange Fisher-Yates)", () => {
    // randomIndex = 0 : « A », « 0 », « ! » garantis, puis le mélange
    // échange successivement les positions 2↔0 et 1↔0.
    expect(generatePassword({ ...all, length: 3 }, () => 0)).toBe("0!A");

    const charsetLength =
      PASSWORD_CHARSETS.letters.length +
      PASSWORD_CHARSETS.numbers.length +
      PASSWORD_CHARSETS.symbols.length;
    expect(charsetLength).toBe(52 + 10 + 9);
    // Longueur < nombre de jeux : pas de garantie, tirage dans l'alphabet complet.
    const last = generatePassword({ ...all, length: 2 }, (max) => max - 1);
    expect(last).toBe("--");
  });

  it("contient au moins un caractère de chaque jeu activé", () => {
    for (let i = 0; i < 200; i++) {
      const password = generatePassword({ ...all, length: 3 });
      expect(password).toMatch(/[a-zA-Z]/);
      expect(password).toMatch(/[0-9]/);
      expect(password).toMatch(/[!@#$%&_?-]/);
    }
    // Même avec une source qui favorise toujours le premier caractère.
    const biased = generatePassword({ ...all, length: 12 }, () => 0);
    expect(biased).toContain("0");
    expect(biased).toContain("!");
    expect(biased).toContain("A");
  });

  it("garantit uniquement les jeux activés", () => {
    const password = generatePassword(
      { length: 2, letters: false, numbers: true, symbols: true },
      () => 0
    );
    expect(password.split("").sort()).toEqual(["!", "0"]);
  });

  it("renvoie une chaîne vide sans jeu de caractères ou avec une longueur <= 0", () => {
    expect(
      generatePassword({ length: 10, letters: false, numbers: false, symbols: false })
    ).toBe("");
    expect(generatePassword({ ...all, length: 0 })).toBe("");
  });
});

describe("generatePassphrase", () => {
  const base = { words: 4, separator: "-", capitalize: false, includeNumber: false };

  it("tire le nombre de mots demandé dans la liste française", () => {
    const phrase = generatePassphrase(base);
    const words = phrase.split("-");
    expect(words).toHaveLength(4);
    for (const word of words) expect(WORDLIST_FR).toContain(word);
  });

  it("borne le nombre de mots à [3, 10]", () => {
    expect(generatePassphrase({ ...base, words: 1 }).split("-")).toHaveLength(3);
    expect(generatePassphrase({ ...base, words: 25 }).split("-")).toHaveLength(10);
    expect(generatePassphrase({ ...base, words: Number.NaN }).split("-")).toHaveLength(3);
  });

  it("utilise le séparateur et la source d'aléa injectée", () => {
    const first = WORDLIST_FR[0];
    expect(generatePassphrase({ ...base, words: 3, separator: " " }, () => 0)).toBe(
      `${first} ${first} ${first}`
    );
    const last = WORDLIST_FR[WORDLIST_FR.length - 1];
    expect(generatePassphrase({ ...base, words: 3, separator: "" }, (max) => max - 1)).toBe(
      last.repeat(3)
    );
  });

  it("met une majuscule à chaque mot avec capitalize", () => {
    const words = generatePassphrase({ ...base, words: 6, capitalize: true }).split("-");
    for (const word of words) expect(word).toMatch(/^[A-Z][a-z]+$/);
  });

  it("ajoute un chiffre à la fin d'un seul mot avec includeNumber", () => {
    const words = generatePassphrase({ ...base, words: 5, includeNumber: true }).split("-");
    const withDigit = words.filter((word) => /\d/.test(word));
    expect(withDigit).toHaveLength(1);
    expect(withDigit[0]).toMatch(/^[a-z]+\d$/);

    // Avec randomIndex = (max) => max - 1 : dernier mot, chiffre 9.
    const last = WORDLIST_FR[WORDLIST_FR.length - 1];
    expect(
      generatePassphrase({ ...base, words: 3, includeNumber: true }, (max) => max - 1)
    ).toBe(`${last}-${last}-${last}9`);
  });
});

describe("getPasswordStrength", () => {
  it.each([
    ["", "weak"],
    ["123456789", "weak"],
    ["1234567890", "good"],
    ["1234567890123", "good"],
    ["12345678901234", "strong"],
  ])("%p -> %s", (password, expected) => {
    expect(getPasswordStrength(password)).toBe(expected);
  });
});
