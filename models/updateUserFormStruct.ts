import * as Yup from "yup";
import {
  STRONG_PASSWORD_MESSAGE,
  STRONG_PASSWORD_REGEX,
} from "../lib/validation/passwordRules";

const updateUserFormStructSchema = Yup.object().shape({
  oldPassword: Yup.string()
    .min(4, "validation:password.minLength4")
    .required("validation:required"),
  newPassword: Yup.string()
    .matches(STRONG_PASSWORD_REGEX, STRONG_PASSWORD_MESSAGE)
    .required("validation:required"),
  confirmNewPassword: Yup.string()
    .oneOf(
      [Yup.ref("newPassword")],
      "validation:password.mismatch"
    )
    .required("validation:required"),
});

export type UpdateUserFormValues = Yup.InferType<typeof updateUserFormStructSchema>;
export const updateUserFormStruct = updateUserFormStructSchema;
