import type { TranslationShape } from "../../types";
import type fr from "../fr/health";

const health: TranslationShape<typeof fr> = {
  title: "Health",
  empty: {
    title: "Nothing to analyze yet",
    description: "Add logins to measure how strong your passwords are.",
  },
  score: {
    a11y: "Security score {{score}} out of 100",
    label: "Security score out of 100",
    local: "Analyzed on your phone, nothing is sent.",
  },
  stats: { strong: "Strong", weak: "Weak", reused: "Reused" },
  reused: {
    title: "Reused passwords",
    description: "If one of these sites is hacked, the other accounts in the group are exposed.",
    sameAs_one: "Same password as {{count}} other",
    sameAs_other: "Same password as {{count}} others",
  },
  weak: {
    title: "Weak passwords",
    subtitle: "Too short or too predictable",
  },
  allGood: {
    title: "All good",
    description: "No weak or reused passwords.",
  },
};

export default health;
