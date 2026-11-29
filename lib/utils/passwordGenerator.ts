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

// TODO (PR sécurité) : remplacer par une source cryptographique (expo-crypto).
const defaultRandomIndex: RandomIndex = (max) =>
  Math.floor(Math.random() * max);

/**
 * Génère un mot de passe à partir des jeux de caractères activés.
 * Renvoie une chaîne vide si aucun jeu n'est activé ou si la longueur est <= 0.
 */
export function generatePassword(
  options: PasswordOptions,
  randomIndex: RandomIndex = defaultRandomIndex
): string {
  let characters = "";
  if (options.letters) characters += PASSWORD_CHARSETS.letters;
  if (options.numbers) characters += PASSWORD_CHARSETS.numbers;
  if (options.symbols) characters += PASSWORD_CHARSETS.symbols;

  if (!characters || options.length <= 0) return "";

  let result = "";
  for (let i = 0; i < options.length; i++) {
    result += characters.charAt(randomIndex(characters.length));
  }
  return result;
}

export type PasswordStrength = "weak" | "good" | "strong";

/** Niveau de robustesse affiché dans le générateur (basé sur la longueur). */
export function getPasswordStrength(password: string): PasswordStrength {
  if (password.length <= 9) return "weak";
  if (password.length <= 13) return "good";
  return "strong";
}
