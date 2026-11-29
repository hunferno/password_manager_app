import * as Yup from "yup";
import {
  STRONG_PASSWORD_MESSAGE,
  STRONG_PASSWORD_REGEX,
} from "../lib/validation/passwordRules";

const updateUserFormStructSchema = Yup.object().shape({
  oldPassword: Yup.string()
    .min(4, "Au minimum 4 caractères")
    .required("Champ obligatoire"),
  newPassword: Yup.string()
    .matches(STRONG_PASSWORD_REGEX, STRONG_PASSWORD_MESSAGE)
    .required("Champ obligatoire"),
  confirmNewPassword: Yup.string()
    .oneOf(
      [Yup.ref("newPassword")],
      "Les mots de passe doivent être identiques"
    )
    .required("Champ obligatoire"),
});

export type UpdateUserFormValues = Yup.InferType<typeof updateUserFormStructSchema>;
export const updateUserFormStruct = updateUserFormStructSchema;
