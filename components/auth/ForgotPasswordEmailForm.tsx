import { Formik } from "formik";
import { useContext, useState } from "react";
import { useTranslation } from "react-i18next";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { AuthContext } from "../../context/authContext";
import { translateMessage } from "../../i18n";
import { forgotPasswordEmailFormStruct } from "../../models/forgotPasswordEmailFormStruct";
import type { AuthStackParamList } from "../../navigators/AuthNavigator";
import { Button, TextField } from "../ui";
import { AuthBanner } from "./AuthBanner";
import { AuthForm } from "./AuthLayout";
import { isApiError } from "./isApiError";

type ForgotPasswordEmailFormProps = {
  navigation: NativeStackNavigationProp<AuthStackParamList>;
};

const ForgotPasswordEmailForm = ({ navigation }: ForgotPasswordEmailFormProps) => {
  const { onResendVerificationCode } = useContext(AuthContext);
  const { t } = useTranslation("auth");

  const [forgotPasswordMsgErr, setForgotPasswordMsgErr] = useState("");

  return (
    <Formik
      initialValues={{ email: "" }}
      validationSchema={forgotPasswordEmailFormStruct}
      enableReinitialize
      onSubmit={async (values) => {
        const { email } = values;

        const result = await onResendVerificationCode!(email);

        if (isApiError(result)) {
          setForgotPasswordMsgErr(result.message);
          return;
        }

        navigation.navigate("VerificationCode", {
          email,
          destination: "forgotPassword",
        });
      }}
    >
      {({ handleChange, handleSubmit, values, errors, isSubmitting }) => (
        <AuthForm
          actions={
            <Button
              title={t("forgotPassword.sendCode")}
              size="lg"
              fullWidth
              loading={isSubmitting}
              onPress={() => handleSubmit()}
            />
          }
        >
          <AuthBanner message={forgotPasswordMsgErr} />
          <TextField
            label={t("shared.email")}
            placeholder={t("shared.emailPlaceholder")}
            icon="mail-outline"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            keyboardType="email-address"
            returnKeyType="send"
            value={values.email}
            onChangeText={handleChange("email")}
            onSubmitEditing={() => handleSubmit()}
            error={translateMessage(errors.email)}
          />
        </AuthForm>
      )}
    </Formik>
  );
};

export default ForgotPasswordEmailForm;
