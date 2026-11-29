import {
  PASSWORD_CHARSETS,
  generatePassword,
  getPasswordStrength,
} from "../../lib/utils/passwordGenerator";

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

  it("utilise la source d'aléa injectée", () => {
    const first = generatePassword({ ...all, length: 3 }, () => 0);
    expect(first).toBe("AAA");
    const charsetLength =
      PASSWORD_CHARSETS.letters.length +
      PASSWORD_CHARSETS.numbers.length +
      PASSWORD_CHARSETS.symbols.length;
    const last = generatePassword({ ...all, length: 2 }, (max) => max - 1);
    expect(last).toBe("--");
    expect(charsetLength).toBe(52 + 10 + 9);
  });

  it("renvoie une chaîne vide sans jeu de caractères ou avec une longueur <= 0", () => {
    expect(
      generatePassword({ length: 10, letters: false, numbers: false, symbols: false })
    ).toBe("");
    expect(generatePassword({ ...all, length: 0 })).toBe("");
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
