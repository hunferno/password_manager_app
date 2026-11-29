import { estimatePasswordStrength } from "../../lib/utils/passwordStrength";

const score = (password: string) => estimatePasswordStrength(password).score;

describe("estimatePasswordStrength", () => {
  it("donne 0 et « Très faible » pour un mot de passe vide", () => {
    expect(estimatePasswordStrength("")).toEqual({ score: 0, label: "Très faible", entropy: 0 });
  });

  it.each(["123456", "password", "azerty", "aaaaaaaa", "abcdefgh"])(
    "classe %p comme très faible",
    (password) => {
      expect(score(password)).toBe(0);
    }
  );

  it("plafonne à « Faible » un mot de passe contenant un mot courant", () => {
    expect(score("MonPassword2024!!")).toBeLessThanOrEqual(1);
    expect(score("Azerty!9876XyZ#")).toBeLessThanOrEqual(1);
  });

  it("note correctement des mots de passe aléatoires", () => {
    expect(score("kT7#pQ2x")).toBe(2);
    expect(score("kT7#pQ2x@Lm9")).toBe(3);
    expect(score("kT7#pQ2x@Lm9vR&4z")).toBe(4);
  });

  it("pénalise les suites et répétitions", () => {
    const random = estimatePasswordStrength("x9Fq2Lr8").entropy;
    const sequence = estimatePasswordStrength("abc12345").entropy;
    expect(sequence).toBeLessThan(random);
  });

  it("progresse avec la longueur", () => {
    const scores = ["kT7#", "kT7#pQ2x", "kT7#pQ2x@Lm9", "kT7#pQ2x@Lm9vR&4z"].map(score);
    expect(scores).toEqual([...scores].sort((a, b) => a - b));
  });
});
