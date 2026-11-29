/** Textes du namespace « settings » (référence). */
const settings = {
  title: "Réglages",
  sections: {
    account: "Compte",
    security: "Sécurité",
    appearance: "Apparence",
    session: "Session",
  },
  account: {
    fallback: "Compte",
    subtitle: "Compte Lockwords",
    changePassword: "Changer le mot de passe maître",
  },
  biometrics: {
    title: "Déverrouillage biométrique",
    available: "Empreinte ou visage",
    unavailable: "Non disponible sur cet appareil",
    prompt: "Activer le déverrouillage biométrique",
    disabledTitle: "Biométrie désactivée",
    disabledMessage: "Le verrouillage vous déconnectera désormais.",
    enabledTitle: "Biométrie activée",
    enabledMessage: "Déverrouillez Lockwords avec votre empreinte.",
  },
  autoLock: {
    title: "Verrouillage automatique",
    withBiometrics: "Après inactivité ou en quittant l'app",
    withoutBiometrics: "Sans biométrie, vous serez déconnecté",
    immediate: "Immédiat",
    minutes: "{{count}} min",
  },
  theme: {
    title: "Thème",
    system: "Auto",
    light: "Clair",
    dark: "Sombre",
  },
  language: {
    systemA11y: "Langue automatique",
  },
  logout: {
    title: "Se déconnecter",
    confirmTitle: "Se déconnecter ?",
    confirmMessage: "Vous devrez saisir votre mot de passe maître pour revenir.",
  },
  changePassword: {
    title: "Mot de passe maître",
    intro: "Le mot de passe maître protège l'accès à votre coffre. Choisissez-le long et unique.",
    current: "Mot de passe actuel",
    new: "Nouveau mot de passe",
    confirm: "Confirmer le nouveau mot de passe",
    submit: "Modifier le mot de passe",
    successTitle: "Mot de passe modifié",
    successMessage: "Utilisez-le à votre prochaine connexion.",
  },
} as const;

export default settings;
