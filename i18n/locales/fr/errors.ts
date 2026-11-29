/**
 * Textes du namespace « errors » (référence) : messages de repli et toasts
 * des contextes et de la couche API. Les messages renvoyés par le backend
 * sont affichés tels quels.
 */
const errors = {
  network: "Une erreur réseau est survenue",
  authMissing: "Clé d'authentification non trouvée.",
  notImplemented: "Fonction non implémentée.",
  sessionExpired: {
    title: "Erreur",
    message: "Votre session a expiré",
  },
  biometric: {
    prompt: "Confirmez votre identité",
    cancel: "ANNULER",
    successTitle: "Succès",
    successMessage: "Connexion réussie",
  },
  emailCheck: {
    invalidResponse: "Réponse du serveur invalide lors de la vérification de l'adresse e-mail.",
    unavailable: "Impossible de vérifier l'existence de l'adresse e-mail pour le moment.",
  },
  login: {
    wrongPassword: "Mot de passe incorrect. Veuillez réessayer.",
    notVerified: "Vous n'avez pas confirmé votre email.",
  },
  verificationEmail: {
    sendFailed:
      "Impossible d'envoyer l'email de vérification. Réessayez dans quelques instants ou vérifiez votre connexion internet.",
  },
} as const;

export default errors;
