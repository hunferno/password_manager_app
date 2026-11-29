/**
 * Registre des traductions. Pour ajouter un texte :
 *   1. ajoutez la clé dans i18n/locales/fr/<namespace>.ts (référence) ;
 *   2. ajoutez la même clé dans en/ et es/ (TypeScript signale les oublis) ;
 *   3. utilisez-la : const { t } = useTranslation("<namespace>"); t("ma.cle").
 * Pour un nouveau namespace : créez les 3 fichiers et ajoutez-les ci-dessous.
 */
import enCommon from "./locales/en/common";
import enAuth from "./locales/en/auth";
import enValidation from "./locales/en/validation";
import enErrors from "./locales/en/errors";
import enVault from "./locales/en/vault";
import enGenerator from "./locales/en/generator";
import enHealth from "./locales/en/health";
import enSettings from "./locales/en/settings";
import enLock from "./locales/en/lock";
import enUi from "./locales/en/ui";
import esCommon from "./locales/es/common";
import esAuth from "./locales/es/auth";
import esValidation from "./locales/es/validation";
import esErrors from "./locales/es/errors";
import esVault from "./locales/es/vault";
import esGenerator from "./locales/es/generator";
import esHealth from "./locales/es/health";
import esSettings from "./locales/es/settings";
import esLock from "./locales/es/lock";
import esUi from "./locales/es/ui";
import frCommon from "./locales/fr/common";
import frAuth from "./locales/fr/auth";
import frValidation from "./locales/fr/validation";
import frErrors from "./locales/fr/errors";
import frVault from "./locales/fr/vault";
import frGenerator from "./locales/fr/generator";
import frHealth from "./locales/fr/health";
import frSettings from "./locales/fr/settings";
import frLock from "./locales/fr/lock";
import frUi from "./locales/fr/ui";

export const resources = {
  fr: {
    common: frCommon,
    auth: frAuth,
    validation: frValidation,
    errors: frErrors,
    vault: frVault,
    generator: frGenerator,
    health: frHealth,
    settings: frSettings,
    lock: frLock,
    ui: frUi,
  },
  en: {
    common: enCommon,
    auth: enAuth,
    validation: enValidation,
    errors: enErrors,
    vault: enVault,
    generator: enGenerator,
    health: enHealth,
    settings: enSettings,
    lock: enLock,
    ui: enUi,
  },
  es: {
    common: esCommon,
    auth: esAuth,
    validation: esValidation,
    errors: esErrors,
    vault: esVault,
    generator: esGenerator,
    health: esHealth,
    settings: esSettings,
    lock: esLock,
    ui: esUi,
  },
} as const;

export type AppNamespace = keyof (typeof resources)["fr"];
