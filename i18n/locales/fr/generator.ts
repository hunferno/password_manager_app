/** Textes du namespace « generator » (référence). */
const generator = {
  title: "Générateur",
  regenerate: "Générer un autre",
  copiedLabel: "Mot de passe",
  modes: { password: "Mot de passe", passphrase: "Phrase de passe" },
  length: "Longueur",
  lengthA11y: "Longueur du mot de passe",
  letters: "Lettres (Aa)",
  numbers: "Chiffres (123)",
  symbols: "Symboles (@#$)",
  words: "Nombre de mots",
  separator: "Séparateur",
  separators: { dash: "Tiret", dot: "Point", underscore: "Souligné", space: "Espace" },
  capitalize: "Majuscules",
  includeNumber: "Ajouter un chiffre",
  footer: "Généré sur votre téléphone avec un aléa cryptographique. Rien n'est envoyé au serveur.",
} as const;

export default generator;
