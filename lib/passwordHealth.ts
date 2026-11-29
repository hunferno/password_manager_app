import { estimatePasswordStrength } from "./utils/passwordStrength";

export type HealthItem = { id: string; name: string; password: string };

export type HealthReport = {
  total: number;
  /** Mots de passe dont le score de robustesse est <= 1. */
  weak: HealthItem[];
  /** Groupes (taille >= 2) partageant le même mot de passe, du plus grand au plus petit. */
  reused: HealthItem[][];
  /** Nombre d'éléments ni faibles ni réutilisés. */
  strongCount: number;
  /** Pourcentage arrondi d'éléments sains (100 si aucun élément). */
  score: number;
};

/** Analyse la santé d'un coffre : mots de passe faibles et réutilisés. */
export function analyzePasswordHealth(items: HealthItem[]): HealthReport {
  const flagged = new Set<number>();

  const weak: HealthItem[] = [];
  items.forEach((item, index) => {
    if (estimatePasswordStrength(item.password).score <= 1) {
      weak.push(item);
      flagged.add(index);
    }
  });

  const byPassword = new Map<string, number[]>();
  items.forEach((item, index) => {
    if (!item.password) return;
    const group = byPassword.get(item.password);
    if (group) group.push(index);
    else byPassword.set(item.password, [index]);
  });

  const reusedIndexes = [...byPassword.values()]
    .filter((group) => group.length >= 2)
    .sort((a, b) => b.length - a.length);
  for (const group of reusedIndexes) group.forEach((index) => flagged.add(index));
  const reused = reusedIndexes.map((group) => group.map((index) => items[index]));

  const total = items.length;
  const strongCount = total - flagged.size;
  const score = total === 0 ? 100 : Math.round((100 * strongCount) / total);

  return { total, weak, reused, strongCount, score };
}
