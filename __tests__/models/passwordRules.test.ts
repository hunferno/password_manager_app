import { STRONG_PASSWORD_REGEX } from "../../lib/validation/passwordRules";

describe("STRONG_PASSWORD_REGEX", () => {
  it.each(["abcdef1!", "Motdepasse9@", "a1*bcdef", "x_y-z#12", "pass$word1"])(
    "accepte %p",
    (password) => {
      expect(STRONG_PASSWORD_REGEX.test(password)).toBe(true);
    }
  );

  it.each([
    ["trop court", "ab1!"],
    ["sans chiffre", "abcdefg!"],
    ["sans lettre", "1234567!"],
    ["sans caractère spécial", "abcdefg1"],
    // Régression : l'ancienne regex [*!$#-_@] acceptait ces mots de passe,
    // la plage #-_ incluant chiffres et majuscules.
    ["majuscule au lieu d'un spécial", "Password1"],
    ["chiffres seulement comme 'spécial'", "abcdef12"],
  ])("refuse un mot de passe %s (%p)", (_label, password) => {
    expect(STRONG_PASSWORD_REGEX.test(password)).toBe(false);
  });
});
