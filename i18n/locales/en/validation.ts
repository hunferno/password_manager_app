import type { TranslationShape } from "../../types";
import type fr from "../fr/validation";

const validation: TranslationShape<typeof fr> = {
  required: "Required field",
  minLength4: "At least 4 characters.",
  email: {
    invalid: "Please enter a valid email!",
    required: "Please enter your email!",
    invalidRegister: "Enter a valid email",
    invalidFormat: "Check your email format",
  },
  password: {
    required: "Please enter your password!",
    strong: "At least 8 characters | 1 letter | 1 digit | 1 special character",
    mismatch: "Passwords must match",
    minLength4: "At least 4 characters",
  },
  identification: {
    nameRequired: "Please enter the website name.",
    urlInvalid: "Please enter a valid URL.",
    urlRequired: "Please enter the website.",
    usernameRequired: "Please enter the username.",
    passwordRequired: "Please choose a password.",
  },
  secureText: {
    titleRequired: "Please enter the note title.",
  },
};

export default validation;
