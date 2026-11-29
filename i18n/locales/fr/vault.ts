/** Textes du namespace « vault » (référence). */
const vault = {
  home: {
    title: "Coffre",
    add: "Ajouter un élément",
    search: {
      label: "Rechercher",
      placeholder: "Github, Netflix, wifi…",
    },
    filters: {
      all: "Tout",
      logins: "Identifiants",
      notes: "Notes",
      favorites: "Favoris",
    },
    itemHint: "Ouvre la fiche. Glissez vers la gauche pour plus d'actions.",
    copyPasswordOf: "Copier le mot de passe de {{name}}",
    loadError: "Impossible de charger le coffre",
    empty: {
      title: "Ajoutez votre premier identifiant",
      description: "Vos mots de passe et notes sont chiffrés et disponibles sur tous vos appareils.",
      action: "Ajouter un identifiant",
    },
    noResults: {
      title: "Aucun résultat",
      query: "Rien ne correspond à « {{query}} ».",
      filter: "Aucun élément dans ce filtre.",
    },
    addMenu: {
      title: "AJOUTER",
      login: { title: "Identifiant", subtitle: "Site, application, compte" },
      note: { title: "Note sécurisée", subtitle: "Code wifi, carte, texte libre" },
    },
  },
  secureNote: "Note sécurisée",
  favorites: {
    add: "Ajouter aux favoris",
    remove: "Retirer des favoris",
  },
  delete: {
    title: "Supprimer « {{name}} » ?",
    message: "Cette action est définitive.",
    successTitle: "Supprimé",
    successMessage: "« {{name}} » a été supprimé.",
    errorTitle: "Suppression impossible",
  },
  detail: {
    notFound: {
      title: "Élément introuvable",
      description: "Il a peut-être été supprimé.",
    },
    fields: {
      username: "Identifiant",
      password: "Mot de passe",
      twoFA: "Code 2FA",
      website: "Site web",
      content: "Contenu",
      note: "Note",
    },
    copyUsername: "Copier l'identifiant",
    copyPassword: "Copier le mot de passe",
    copyTwoFA: "Copier le code 2FA",
    copyNote: "Copier la note",
    openWebsite: "Ouvrir le site",
    secondsRemaining_one: "{{count}} seconde restante",
    secondsRemaining_other: "{{count}} secondes restantes",
    seconds: "{{count}} s",
    codeA11y: "Code {{code}}",
    emptyNote: "Cette note est vide.",
    updatedAt: "Modifié le {{date}}",
    createdAt: "Créé le {{date}}",
  },
  editLogin: {
    titleNew: "Nouvel identifiant",
    titleEdit: "Modifier l'identifiant",
    added: "Identifiant ajouté",
    updated: "Identifiant modifié",
    name: { label: "Nom", placeholder: "Github" },
    url: { label: "Site web", placeholder: "github.com" },
    username: { label: "Identifiant ou email", placeholder: "nom@exemple.fr" },
    password: { label: "Mot de passe", generate: "Générer un mot de passe" },
    twoFA: {
      label: "Clé 2FA (facultatif)",
      placeholder: "JBSWY3DPEHPK3PXP ou otpauth://…",
      helper: "Collez la clé secrète fournie par le site pour afficher les codes à 6 chiffres.",
    },
  },
  editNote: {
    titleNew: "Nouvelle note",
    titleEdit: "Modifier la note",
    added: "Note ajoutée",
    updated: "Note modifiée",
    title: { label: "Titre", placeholder: "Wifi maison" },
    content: { label: "Contenu", placeholder: "Saisissez le texte à protéger" },
  },
} as const;

export default vault;
