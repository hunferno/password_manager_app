# Traductions (fr / en / es)

L'app est traduite avec [react-i18next](https://react.i18next.com). Le **français est la
langue de référence** : chaque texte existe d'abord dans `locales/fr/`, puis dans `en/` et `es/`.

```
i18n/
├── index.ts              # initialisation, langues prises en charge, translateMessage()
├── LanguageProvider.tsx  # choix de la langue (Auto / fr / en / es), mémorisé sur le téléphone
├── resources.ts          # registre de tous les fichiers de traduction
└── locales/
    ├── fr/  common.ts auth.ts validation.ts errors.ts vault.ts generator.ts health.ts settings.ts lock.ts ui.ts
    ├── en/  (mêmes fichiers)
    └── es/  (mêmes fichiers)
```

Chaque fichier est un « namespace » (un écran ou un domaine). `common` contient ce qui est partagé
(boutons Annuler / Enregistrer…, robustesse, dates, noms des langues).

## Ajouter une phrase

1. **Français** : ajoutez la clé dans `locales/fr/<namespace>.ts`.
   ```ts
   detail: {
     lastUsed: "Utilisé le {{date}}",
   },
   ```
2. **Anglais et espagnol** : ajoutez la même clé dans `locales/en/<namespace>.ts` et
   `locales/es/<namespace>.ts`. Si vous en oubliez une, `npm run typecheck` le signale.
3. **Dans le composant** :
   ```tsx
   const { t } = useTranslation("vault");
   <AppText>{t("detail.lastUsed", { date })}</AppText>
   // texte partagé : déclarez aussi « common »
   const { t } = useTranslation(["vault", "common"]);
   t("common:actions.save");
   ```
   Hors d'un composant (contexte, service) : `import i18n from "../i18n"; i18n.t("errors:…")`.

Les clés sont typées : une faute de frappe dans `t("…")` est une erreur TypeScript.

## Règles utiles

- **Variables** : `{{nom}}`, identiques dans les 3 langues (vérifié par les tests).
- **Pluriel** : deux clés `_one` / `_other` et `t("cle", { count })`.
  ```ts
  items_one: "{{count}} élément",
  items_other: "{{count}} éléments",
  ```
- **Messages de validation (Yup)** : les schémas de `models/` renvoient une clé
  (`"validation:email.invalid"`) ; l'écran l'affiche avec `translateMessage(erreur)`.
- **Nouvelle langue** : ajoutez son code dans `SUPPORTED_LANGUAGES` (`index.ts`), un dossier
  `locales/<code>/`, l'entrée dans `resources.ts` et son nom dans `common.language.names`.

## Vérifications

`npm test` contrôle que les 3 langues ont exactement les mêmes clés, aucun texte vide et les
mêmes variables. Les messages renvoyés par l'API (backend) ne sont pas traduits : ils restent en
français tant que le serveur ne renvoie pas de codes d'erreur.
