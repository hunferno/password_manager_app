/**
 * Textes du namespace « errors » (référence) : messages de repli et toasts
 * des contextes et de la couche API. Les messages renvoyés par le backend
 * sont affichés tels quels.
 */
const errors = {
  network: "Une erreur réseau est survenue",
  timeout: "Le serveur met trop de temps à répondre. Vérifiez votre connexion et réessayez.",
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
  /** Messages des codes d'erreur de l'API (champ `code`). */
  api: {
    VALIDATION_ERROR: "Certaines informations sont invalides.",
    WEAK_PASSWORD: "Le mot de passe doit contenir au moins 8 caractères, 1 lettre, 1 chiffre et 1 caractère spécial.",
    INVALID_JSON: "La requête envoyée est invalide.",
    PAYLOAD_TOO_LARGE: "Les données envoyées sont trop volumineuses.",
    NOT_FOUND: "Ressource introuvable.",
    RATE_LIMITED: "Trop de tentatives. Réessayez dans quelques minutes.",
    SERVER_ERROR: "Une erreur est survenue sur le serveur. Réessayez plus tard.",
    SERVICE_UNAVAILABLE: "Le service est temporairement indisponible.",
    EMAIL_SEND_FAILED: "L'e-mail n'a pas pu être envoyé. Réessayez dans quelques instants.",
    UNAUTHENTICATED: "Vous devez vous reconnecter.",
    TOKEN_INVALID: "Votre session a expiré. Reconnectez-vous.",
    INVALID_CREDENTIALS: "E-mail ou mot de passe incorrect.",
    ACCOUNT_NOT_VERIFIED: "Vous n'avez pas confirmé votre email.",
    EMAIL_TAKEN: "Un compte existe déjà avec cet e-mail.",
    ALREADY_VERIFIED: "Votre compte est déjà vérifié.",
    OTP_INVALID: "Code incorrect.",
    OTP_EXPIRED: "Ce code a expiré. Demandez un nouveau code.",
    OTP_TOO_MANY_ATTEMPTS: "Trop de codes incorrects. Demandez un nouveau code.",
    OTP_RESEND_TOO_SOON: "Patientez une minute avant de demander un nouveau code.",
    OLD_PASSWORD_INCORRECT: "Votre mot de passe actuel est incorrect.",
    ITEM_NOT_FOUND: "Cet élément n'existe plus.",
  },
  attemptsRemaining_one: "{{count}} essai restant",
  attemptsRemaining_other: "{{count}} essais restants",
} as const;

export default errors;
