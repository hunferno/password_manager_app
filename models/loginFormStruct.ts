import * as Yup from "yup";

const emailSchema = Yup.string()
  .email("validation:email.invalid")
  .required("validation:email.required");

// À la connexion on ne vérifie pas la robustesse : un compte créé avec
// l'ancienne règle doit toujours pouvoir se connecter.
const passwordSchema = Yup.string().required(
  "validation:password.required"
);

const loginFormStructSchema = Yup.object().shape({
  email: emailSchema,
  password: passwordSchema,
});

/** Schéma pour l'étape 1 (email uniquement) */
export const loginStep1Schema = Yup.object().shape({
  email: emailSchema,
  password: Yup.string(),
});

export type LoginFormValues = Yup.InferType<typeof loginFormStructSchema>;
export const loginFormStruct = loginFormStructSchema;
