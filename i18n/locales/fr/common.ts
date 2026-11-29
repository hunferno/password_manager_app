/** Textes partagés par toute l'app (boutons, robustesse, dates, langues). */
const common = {
  actions: {
    add: "Ajouter",
    back: "Retour",
    cancel: "Annuler",
    close: "Fermer",
    continue: "Continuer",
    copy: "Copier",
    delete: "Supprimer",
    edit: "Modifier",
    retry: "Réessayer",
    save: "Enregistrer",
  },
  copied: {
    title: "{{label}} copié",
    message: "Effacé du presse-papiers dans 30 s",
  },
  strength: {
    label: "Robustesse : {{label}}",
    empty: "aucun mot de passe",
    levels: ["Très faible", "Faible", "Moyen", "Robuste", "Très robuste"],
  },
  password: {
    show: "Afficher le mot de passe",
    hide: "Masquer le mot de passe",
    hidden: "Mot de passe masqué",
  },
  date: {
    months: [
      "janvier",
      "février",
      "mars",
      "avril",
      "mai",
      "juin",
      "juillet",
      "août",
      "septembre",
      "octobre",
      "novembre",
      "décembre",
    ],
    /** Variables : day, month, year, hours, minutes. */
    dateTime: "{{day}} {{month}} {{year}} à {{hours}}h{{minutes}}",
  },
  language: {
    title: "Langue",
    system: "Auto",
    names: { fr: "Français", en: "English", es: "Español" },
  },
  errors: {
    generic: "Une erreur est survenue.",
    server: "Une erreur est survenue lors de l'appel au serveur.",
    network: "Une erreur réseau est survenue.",
  },
} as const;

export default common;
