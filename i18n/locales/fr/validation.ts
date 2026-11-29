/**
 * Textes du namespace « validation » (référence) : messages des schémas Yup.
 * Les schémas renvoient la clé complète ("validation:password.mismatch"),
 * traduite à l'affichage par translateMessage() (i18n/index.ts).
 */
const validation = {
  required: "Champ obligatoire",
  minLength4: "Au minimum 4 caractères.",
  email: {
    /** Connexion. */
    invalid: "Veuillez renseigner un email valide !",
    required: "Veuillez renseigner votre email !",
    /** Inscription. */
    invalidRegister: "Inscrivez un email valide",
    /** Mot de passe oublié. */
    invalidFormat: "Vérifiez le format de votre email",
  },
  password: {
    required: "Veuillez renseigner votre mot de passe !",
    strong: "Au minimum 8 caractères | 1 lettre | 1 chiffre | 1 caractère spécial",
    mismatch: "Les mots de passe doivent être identiques",
    /** Ancien mot de passe (changement de mot de passe). */
    minLength4: "Au minimum 4 caractères",
  },
  identification: {
    nameRequired: "Veuillez renseigner le nom du site web.",
    urlInvalid: "Veuillez renseigner un url valide.",
    urlRequired: "Veuillez renseigner le site web.",
    usernameRequired: "Veuillez renseigner le nom d'utilisateur.",
    passwordRequired: "Veuillez choisir un mot de passe.",
  },
  secureText: {
    titleRequired: "Veuillez indiquer le titre de la note.",
  },
} as const;

export default validation;
