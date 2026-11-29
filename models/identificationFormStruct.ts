import * as Yup from "yup";

const identificationFormStructSchema = Yup.object().shape({
  id: Yup.string(),
  twoFACode: Yup.string(),
  name: Yup.string()
    .min(4, "validation:minLength4")
    .required("validation:identification.nameRequired"),
  url: Yup.string()
    .matches(
      /^(http:\/\/www\.|https:\/\/www\.|http:\/\/|https:\/\/)?[a-z0-9]+([\-\.]{1}[a-z0-9]+)*\.[a-z]{2,5}(:[0-9]{1,5})?(\/.*)?$/,
      "validation:identification.urlInvalid"
    )
    .required("validation:identification.urlRequired"),
  username: Yup.string()
    .required("validation:identification.usernameRequired"),
  password: Yup.string()
    .min(4, "validation:minLength4")
    .required("validation:identification.passwordRequired"),
});

export type IdentificationFormValues = Yup.InferType<typeof identificationFormStructSchema>;
export const identificationFormStruct = identificationFormStructSchema;
