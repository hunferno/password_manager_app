export type StrengthScore = 0 | 1 | 2 | 3 | 4;

export type StrengthResult = {
  score: StrengthScore;
  label: string;
  /** Entropie estimée en bits (après pénalités). */
  entropy: number;
};

export const STRENGTH_LABELS: Record<StrengthScore, string> = {
  0: "Très faible",
  1: "Faible",
  2: "Moyen",
  3: "Robuste",
  4: "Très robuste",
};

// Mots de passe et bases de mots très courants (liste volontairement courte).
const COMMON = [
  "password",
  "motdepasse",
  "azerty",
  "qwerty",
  "123456",
  "admin",
  "letmein",
  "welcome",
  "bonjour",
  "soleil",
  "iloveyou",
  "abc123",
];

const SEQUENCES = [
  "abcdefghijklmnopqrstuvwxyz",
  "0123456789",
  "azertyuiop",
  "qwertyuiop",
  "qsdfghjklm",
  "asdfghjkl",
  "wxcvbn",
  "zxcvbnm",
];

/** Taille de l'alphabet utilisé (minuscules, majuscules, chiffres, symboles). */
function poolSize(password: string): number {
  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/[0-9]/.test(password)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(password)) pool += 33;
  return pool;
}

/**
 * Nombre de caractères "prévisibles" : ceux qui prolongent une répétition
 * (aaa) ou une suite (abc, 123, azerty) d'au moins 3 caractères.
 */
function predictableChars(password: string): number {
  const lower = password.toLowerCase();
  let penalty = 0;
  let run = 1;
  for (let i = 1; i < lower.length; i++) {
    const prev = lower[i - 1];
    const current = lower[i];
    const repeated = prev === current;
    const sequential = SEQUENCES.some((seq) => {
      const idx = seq.indexOf(prev);
      return idx >= 0 && (seq[idx + 1] === current || seq[idx - 1] === current);
    });
    if (repeated || sequential) {
      run += 1;
      if (run === 3) penalty += 2;
      else if (run > 3) penalty += 1;
    } else {
      run = 1;
    }
  }
  return penalty;
}

/** Estime la robustesse d'un mot de passe (score 0 à 4). */
export function estimatePasswordStrength(password: string): StrengthResult {
  if (!password) return { score: 0, label: STRENGTH_LABELS[0], entropy: 0 };

  const lower = password.toLowerCase();
  const containsCommon = COMMON.some((word) => lower.includes(word));
  const effectiveLength = Math.max(
    0,
    password.length - predictableChars(password) - (containsCommon ? 6 : 0)
  );
  const entropy = Math.round(effectiveLength * Math.log2(Math.max(poolSize(password), 1)));

  let score: StrengthScore;
  if (entropy < 28) score = 0;
  else if (entropy < 40) score = 1;
  else if (entropy < 60) score = 2;
  else if (entropy < 80) score = 3;
  else score = 4;

  if (containsCommon && score > 1) score = 1;

  return { score, label: STRENGTH_LABELS[score], entropy };
}
