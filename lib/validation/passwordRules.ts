/**
 * Règle de robustesse des nouveaux mots de passe :
 * au moins 8 caractères, 1 lettre, 1 chiffre et 1 caractère spécial parmi * ! $ # - _ @.
 *
 * Le tiret est échappé : l'ancienne classe `[*!$#-_@]` formait une plage
 * de `#` à `_` qui incluait les chiffres et les majuscules.
 */
export const STRONG_PASSWORD_REGEX =
  /^(?=.*[0-9])(?=.*[a-zA-Z])(?=.*[*!$#\-_@]).{8,}$/;

/** Clé de traduction du message (à afficher via translateMessage). */
export const STRONG_PASSWORD_MESSAGE = "validation:password.strong";
