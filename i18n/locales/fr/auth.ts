/** Textes du namespace « auth » (référence) : écrans d'accueil, connexion, inscription, vérification. */
const auth = {
  shared: {
    signIn: "Se connecter",
    createAccount: "Créer un compte",
    email: "Email",
    emailPlaceholder: "vous@exemple.fr",
    masterPassword: "Mot de passe maître",
    confirmPassword: "Confirmer le mot de passe",
    sending: "Envoi en cours…",
  },
  stepIndicator: "Étape {{current}} sur {{total}}",
  launch: {
    tagline: "L'application qui sécurise vos mots de passe. Dormez paisiblement.",
    unlock: "Déverrouiller",
    unlockWithBiometrics: "Déverrouiller avec la biométrie",
  },
  login: {
    steps: {
      email: {
        title: "Connexion",
        subtitle: "Entrez votre email pour accéder à votre coffre.",
      },
      password: {
        title: "Bon retour",
        subtitle: "Email reconnu. Entrez votre mot de passe maître.",
      },
    },
    noAccount: "Pas encore de compte ?",
    emailNotFound: "Email non reconnu",
    forgotPassword: "Mot de passe oublié ?",
    pending: {
      title: "Compte en attente de vérification",
      hint: "Vous vous souvenez de votre mot de passe ? Saisissez-le ci-dessous puis appuyez sur « Se connecter ».",
      resend: "Renvoyer le code par email",
      haveCode: "J'ai reçu le code, vérifier mon compte",
    },
    codeResentToast: {
      title: "Code renvoyé",
      message: "Vérifiez votre boîte mail",
    },
  },
  register: {
    steps: {
      email: {
        title: "Créer un compte",
        subtitle: "Commençons par votre adresse email.",
      },
      password: {
        title: "Mot de passe maître",
        subtitle:
          "C'est votre allié le plus précieux : choisissez-le robuste et gardez-le pour vous.",
      },
      confirm: {
        title: "Confirmation",
        subtitle: "Bien reçu ! Saisissez-le à nouveau pour le confirmer.",
      },
      biometrics: {
        title: "Dernière touche",
        subtitle: "Rendez l'application plus personnelle.",
      },
    },
    submit: "Créer mon compte",
    haveAccount: "Déjà un compte ?",
    emailExists: "Cet email est déjà utilisé",
    biometrics: {
      title: "Déverrouillage biométrique",
      description: "Déverrouillez l'application avec votre empreinte ou votre visage.",
      switchLabel: "Activer le déverrouillage biométrique",
    },
  },
  verification: {
    title: "Vérifiez votre email",
    /** Variables : length (nombre de chiffres), email. */
    subtitleRegister: "Dernière étape : entrez le code à {{length}} chiffres envoyé à {{email}}.",
    subtitle: "Entrez le code à {{length}} chiffres envoyé à {{email}}.",
    verify: "Vérifier",
    noCode: "Vous n'avez pas reçu de code ?",
    resend: "Renvoyer le code",
    inputLabel: "Code de vérification",
    inputHint: "{{typed}} chiffres saisis sur {{total}}",
    validity: "Ce code est valable {{minutes}} minutes.",
    registeredToast: {
      title: "Inscription",
      message: "Vous êtes maintenant inscrit",
    },
    resentToast: {
      title: "Code renvoyé",
      message: "Code renvoyé avec succès",
    },
  },
  forgotPassword: {
    steps: {
      email: {
        title: "Mot de passe oublié",
        subtitle: "Saisissez votre email : nous vous enverrons un code de vérification.",
      },
      password: {
        title: "Nouveau mot de passe",
        subtitle: "Pour finir, choisissez un nouveau mot de passe maître.",
      },
      done: {
        title: "C'est tout bon",
      },
    },
    sendCode: "Envoyer le code",
    reset: "Réinitialiser le mot de passe",
    successFallback: "Mot de passe mis à jour.",
    enterNewCode: "Saisir un nouveau code",
  },
} as const;

export default auth;
