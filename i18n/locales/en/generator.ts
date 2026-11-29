import type { TranslationShape } from "../../types";
import type fr from "../fr/generator";

const generator: TranslationShape<typeof fr> = {
  title: "Generator",
  regenerate: "Generate another",
  copiedLabel: "Password",
  modes: { password: "Password", passphrase: "Passphrase" },
  length: "Length",
  lengthA11y: "Password length",
  letters: "Letters (Aa)",
  numbers: "Numbers (123)",
  symbols: "Symbols (@#$)",
  words: "Number of words",
  separator: "Separator",
  separators: { dash: "Dash", dot: "Dot", underscore: "Underscore", space: "Space" },
  capitalize: "Capital letters",
  includeNumber: "Add a number",
  footer: "Generated on your phone with cryptographic randomness. Nothing is sent to the server.",
};

export default generator;
