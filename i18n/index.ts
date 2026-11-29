/* eslint-disable import/no-named-as-default-member -- i18n est l'instance i18next, pas le module. */
import { getLocales } from "expo-localization";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { resources } from "./resources";

export const SUPPORTED_LANGUAGES = ["fr", "en", "es"] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];
export type LanguagePreference = Language | "system";

export const FALLBACK_LANGUAGE: Language = "fr";

export const isLanguage = (value: unknown): value is Language =>
  (SUPPORTED_LANGUAGES as readonly unknown[]).includes(value);

/** Première langue du téléphone prise en charge, sinon le français. */
export function getDeviceLanguage(): Language {
  try {
    const match = getLocales()
      .map((locale) => locale.languageCode)
      .find(isLanguage);
    return match ?? FALLBACK_LANGUAGE;
  } catch {
    return FALLBACK_LANGUAGE;
  }
}

export const resolveLanguage = (preference: LanguagePreference): Language =>
  preference === "system" ? getDeviceLanguage() : preference;

if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    resources,
    lng: getDeviceLanguage(),
    fallbackLng: FALLBACK_LANGUAGE,
    supportedLngs: SUPPORTED_LANGUAGES,
    ns: Object.keys(resources.fr),
    defaultNS: "common",
    interpolation: { escapeValue: false },
    returnNull: false,
    // Les ressources sont embarquées : initialisation synchrone.
    initAsync: false,
  });
}

/**
 * Traduit un message d'erreur de validation : les schémas Yup renvoient une
 * clé ("validation:emailInvalid"), les autres messages (API) passent tels quels.
 */
export function translateMessage(
  message: string | undefined | false
): string | undefined {
  if (!message) return undefined;
  return i18n.exists(message)
    ? (i18n.t as (key: string) => string)(message)
    : message;
}

export default i18n;
