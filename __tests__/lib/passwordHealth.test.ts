import { analyzePasswordHealth, type HealthItem } from "../../lib/passwordHealth";

const STRONG_A = "Vx7#qL9!mZ2@wR4$";
const STRONG_B = "kP3&nT8%yH5*bJ6^";
const STRONG_C = "Gd2!Fh7?Lm9#Qs4@";

const item = (id: string, password: string): HealthItem => ({ id, name: `Site ${id}`, password });

describe("analyzePasswordHealth", () => {
  it("renvoie un score de 100 pour un coffre vide", () => {
    expect(analyzePasswordHealth([])).toEqual({
      total: 0,
      weak: [],
      reused: [],
      strongCount: 0,
      score: 100,
    });
  });

  it("compte les mots de passe sains", () => {
    const report = analyzePasswordHealth([item("1", STRONG_A), item("2", STRONG_B)]);
    expect(report).toMatchObject({ total: 2, weak: [], reused: [], strongCount: 2, score: 100 });
  });

  it("détecte les mots de passe faibles (score <= 1)", () => {
    const weak = item("1", "azerty");
    const report = analyzePasswordHealth([weak, item("2", STRONG_A), item("3", "")]);
    expect(report.weak.map((entry) => entry.id)).toEqual(["1", "3"]);
    expect(report.strongCount).toBe(1);
    expect(report.score).toBe(33);
  });

  it("regroupe les réutilisations, triées par taille décroissante", () => {
    const items = [
      item("1", STRONG_A),
      item("2", STRONG_B),
      item("3", STRONG_B),
      item("4", STRONG_A),
      item("5", STRONG_B),
      item("6", STRONG_C),
    ];
    const report = analyzePasswordHealth(items);
    expect(report.reused.map((group) => group.map((entry) => entry.id))).toEqual([
      ["2", "3", "5"],
      ["1", "4"],
    ]);
    expect(report.weak).toEqual([]);
    expect(report.strongCount).toBe(1);
    expect(report.score).toBe(17);
  });

  it("compare exactement et ignore les mots de passe vides", () => {
    const report = analyzePasswordHealth([
      item("1", STRONG_A),
      item("2", STRONG_A.toLowerCase()),
      item("3", ""),
      item("4", ""),
    ]);
    expect(report.reused).toEqual([]);
    expect(report.weak.map((entry) => entry.id)).toEqual(["3", "4"]);
  });

  it("ne compte qu'une fois un élément à la fois faible et réutilisé", () => {
    const report = analyzePasswordHealth([
      item("1", "123456"),
      item("2", "123456"),
      item("3", STRONG_C),
    ]);
    expect(report.weak).toHaveLength(2);
    expect(report.reused).toHaveLength(1);
    expect(report.strongCount).toBe(1);
    expect(report.score).toBe(33);
  });
});
