import * as Yup from "yup";

const secureTextFormSchema = Yup.object().shape({
  id: Yup.string(),
  title: Yup.string()
    .min(4, "validation:minLength4")
    .required("validation:secureText.titleRequired"),
  text: Yup.string(),
});

export type SecureTextFormValues = Yup.InferType<typeof secureTextFormSchema>;
export const secureTextForm = secureTextFormSchema;
