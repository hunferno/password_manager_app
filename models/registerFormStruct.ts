import * as Yup from "yup";
import {
  STRONG_PASSWORD_MESSAGE,
  STRONG_PASSWORD_REGEX,
} from "../lib/validation/passwordRules";

const emailSchema = Yup.string()
  .email("validation:email.invalidRegister")
  .required("validation:required");

const passwordSchema = Yup.string()
  .matches(STRONG_PASSWORD_REGEX, STRONG_PASSWORD_MESSAGE)
  .required("validation:required");

const confirmPasswordSchema = Yup.string()
  .oneOf([Yup.ref("password")], "validation:password.mismatch")
  .required("validation:required");

const registerFormStructSchema = Yup.object().shape({
  email: emailSchema,
  password: passwordSchema,
  confirmPassword: confirmPasswordSchema,
});

/** Schéma pour l'étape 1 (email uniquement) */
export const registerStep1Schema = Yup.object().shape({
  email: emailSchema,
  password: Yup.string(),
  confirmPassword: Yup.string(),
});

/** Schéma pour l'étape 2 (email + mot de passe) */
export const registerStep2Schema = Yup.object().shape({
  email: emailSchema,
  password: passwordSchema,
  confirmPassword: Yup.string(),
});

/** Schéma pour l'étape 3 (email + mot de passe + confirmation) */
export const registerStep3Schema = Yup.object().shape({
  email: emailSchema,
  password: passwordSchema,
  confirmPassword: confirmPasswordSchema,
});

export type RegisterFormValues = Yup.InferType<typeof registerFormStructSchema>;
export const registerFormStruct = registerFormStructSchema;
