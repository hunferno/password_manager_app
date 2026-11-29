import type { TranslationShape } from "../../types";
import type fr from "../fr/validation";

const validation: TranslationShape<typeof fr> = {
  required: "Campo obligatorio",
  minLength4: "Mínimo 4 caracteres.",
  email: {
    invalid: "¡Introduzca un correo válido!",
    required: "¡Introduzca su correo!",
    invalidRegister: "Introduzca un correo válido",
    invalidFormat: "Compruebe el formato de su correo",
  },
  password: {
    required: "¡Introduzca su contraseña!",
    strong: "Mínimo 8 caracteres | 1 letra | 1 número | 1 carácter especial",
    mismatch: "Las contraseñas deben coincidir",
    minLength4: "Mínimo 4 caracteres",
  },
  identification: {
    nameRequired: "Introduzca el nombre del sitio web.",
    urlInvalid: "Introduzca una URL válida.",
    urlRequired: "Introduzca el sitio web.",
    usernameRequired: "Introduzca el nombre de usuario.",
    passwordRequired: "Elija una contraseña.",
  },
  secureText: {
    titleRequired: "Indique el título de la nota.",
  },
};

export default validation;
