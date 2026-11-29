import type { TranslationShape } from "../../types";
import type fr from "../fr/generator";

const generator: TranslationShape<typeof fr> = {
  title: "Generador",
  regenerate: "Generar otra",
  copiedLabel: "Contraseña",
  modes: { password: "Contraseña", passphrase: "Frase de contraseña" },
  length: "Longitud",
  lengthA11y: "Longitud de la contraseña",
  letters: "Letras (Aa)",
  numbers: "Números (123)",
  symbols: "Símbolos (@#$)",
  words: "Número de palabras",
  separator: "Separador",
  separators: { dash: "Guion", dot: "Punto", underscore: "Guion bajo", space: "Espacio" },
  capitalize: "Mayúsculas",
  includeNumber: "Añadir un número",
  footer: "Generada en su teléfono con aleatoriedad criptográfica. No se envía nada al servidor.",
};

export default generator;
