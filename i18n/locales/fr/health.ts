/** Textes du namespace « health » (référence). */
const health = {
  title: "Santé",
  empty: {
    title: "Rien à analyser pour l'instant",
    description: "Ajoutez des identifiants pour mesurer la robustesse de vos mots de passe.",
  },
  score: {
    a11y: "Score de sécurité {{score}} sur 100",
    label: "Score de sécurité sur 100",
    local: "Analyse faite sur votre téléphone, rien n'est envoyé.",
  },
  stats: { strong: "Robustes", weak: "Faibles", reused: "Réutilisés" },
  reused: {
    title: "Mots de passe réutilisés",
    description: "Si l'un de ces sites est piraté, les autres comptes du groupe sont exposés.",
    sameAs_one: "Même mot de passe que {{count}} autre",
    sameAs_other: "Même mot de passe que {{count}} autres",
  },
  weak: {
    title: "Mots de passe faibles",
    subtitle: "Trop court ou trop prévisible",
  },
  allGood: {
    title: "Tout est en ordre",
    description: "Aucun mot de passe faible ou réutilisé.",
  },
} as const;

export default health;
