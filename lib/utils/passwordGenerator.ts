import { secureRandomInt } from "../crypto/random";
import { WORDLIST_FR } from "./wordlistFr";

export const PASSWORD_CHARSETS = {
  letters: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%&_?-",
} as const;

export type PasswordOptions = {
  length: number;
  letters: boolean;
  numbers: boolean;
  symbols: boolean;
};

/** Renvoie un entier aléatoire dans [0, max). */
export type RandomIndex = (max: number) => number;

/** Mélange de Fisher-Yates en place, avec la source d'aléa fournie. */
function shuffle<T>(items: T[], randomIndex: RandomIndex): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

/**
 * Génère un mot de passe à partir des jeux de caractères activés.
 * Si la longueur le permet, le résultat contient au moins un caractère de
 * chaque jeu activé. Source d'aléa cryptographique par défaut.
 * Renvoie une chaîne vide si aucun jeu n'est activé ou si la longueur est <= 0.
 */
export function generatePassword(
  options: PasswordOptions,
  randomIndex: RandomIndex = secureRandomInt
): string {
  const sets: string[] = [];
  if (options.letters) sets.push(PASSWORD_CHARSETS.letters);
  if (options.numbers) sets.push(PASSWORD_CHARSETS.numbers);
  if (options.symbols) sets.push(PASSWORD_CHARSETS.symbols);

  if (sets.length === 0 || options.length <= 0) return "";

  const characters = sets.join("");
  const result: string[] = [];
  if (options.length >= sets.length) {
    for (const set of sets) result.push(set.charAt(randomIndex(set.length)));
  }
  while (result.length < options.length) {
    result.push(characters.charAt(randomIndex(characters.length)));
  }
  return shuffle(result, randomIndex).join("");
}

export type PassphraseOptions = {
  words: number;
  separator: string;
  capitalize: boolean;
  includeNumber: boolean;
};

export const PASSPHRASE_MIN_WORDS = 3;
export const PASSPHRASE_MAX_WORDS = 10;

/**
 * Génère une phrase de passe à partir de la liste de mots français.
 * Le nombre de mots est borné à [3, 10]. `capitalize` met en majuscule la
 * première lettre de chaque mot ; `includeNumber` ajoute un chiffre aléatoire
 * à la fin d'un mot tiré au hasard.
 */
export function generatePassphrase(
  options: PassphraseOptions,
  randomIndex: RandomIndex = secureRandomInt
): string {
  const requested = Number.isFinite(options.words) ? Math.round(options.words) : PASSPHRASE_MIN_WORDS;
  const count = Math.min(PASSPHRASE_MAX_WORDS, Math.max(PASSPHRASE_MIN_WORDS, requested));

  const words: string[] = [];
  for (let i = 0; i < count; i++) {
    const word = WORDLIST_FR[randomIndex(WORDLIST_FR.length)];
    words.push(options.capitalize ? word.charAt(0).toUpperCase() + word.slice(1) : word);
  }
  if (options.includeNumber) {
    const target = randomIndex(count);
    words[target] += PASSWORD_CHARSETS.numbers.charAt(randomIndex(10));
  }
  return words.join(options.separator);
}

export type PasswordStrength = "weak" | "good" | "strong";

/** Niveau de robustesse affiché dans le générateur (basé sur la longueur). */
export function getPasswordStrength(password: string): PasswordStrength {
  if (password.length <= 9) return "weak";
  if (password.length <= 13) return "good";
  return "strong";
}
