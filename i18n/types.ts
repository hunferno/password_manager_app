/**
 * Forme d'un fichier de traduction : mêmes clés que le français (référence),
 * mais n'importe quel texte comme valeur. TypeScript signale ainsi toute clé
 * manquante ou en trop dans en/ et es/.
 */
export type TranslationShape<T> = T extends string
  ? string
  : T extends readonly string[]
    ? readonly string[]
    : { readonly [K in keyof T]: TranslationShape<T[K]> };
