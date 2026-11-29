import * as Yup from "yup";
import {
  STRONG_PASSWORD_MESSAGE,
  STRONG_PASSWORD_REGEX,
} from "../lib/validation/passwordRules";

const forgotPasswordFormStructSchema = Yup.object().shape({
  password: Yup.string()
    .matches(STRONG_PASSWORD_REGEX, STRONG_PASSWORD_MESSAGE)
    .required("validation:required"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "validation:password.mismatch")
    .required("validation:required"),
});

export type ForgotPasswordFormValues = Yup.InferType<typeof forgotPasswordFormStructSchema>;
export const forgotPasswordFormStruct = forgotPasswordFormStructSchema;
