import { Formik } from "formik";
import { useContext, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { AuthContext } from "../../context/authContext";
import { translateMessage } from "../../i18n";
import { forgotPasswordFormStruct } from "../../models/forgotPasswordFormStruct";
import type { AuthStackParamList } from "../../navigators/AuthNavigator";
import { useTheme } from "../../theme";
import { Button, StrengthMeter, TextField } from "../ui";
import { AuthBanner } from "./AuthBanner";
import { AuthForm } from "./AuthLayout";
import { isApiError } from "./isApiError";

type ForgotPasswordFormProps = {
  navigation: NativeStackNavigationProp<AuthStackParamList>;
  email: string | undefined;
  code: string | undefined;
  setForgetPswStep: React.Dispatch<React.SetStateAction<number>>;
  setForgotPasswordMsgSuccess: React.Dispatch<React.SetStateAction<string>>;
};

const OTP_ERRORS = new Set(["OTP_INVALID", "OTP_EXPIRED", "OTP_TOO_MANY_ATTEMPTS"]);

const ForgotPasswordForm = ({
  navigation,
  email,
  code,
  setForgetPswStep,
  setForgotPasswordMsgSuccess,
}: ForgotPasswordFormProps) => {
  const { onResetPassword } = useContext(AuthContext);
  const { spacing } = useTheme();
  const { t } = useTranslation("auth");

  const [forgotPasswordMsgErr, setForgotPasswordMsgErr] = useState("");
  // Code refusé par l'API : on propose d'en saisir (ou d'en demander) un autre.
  const [codeRejected, setCodeRejected] = useState(false);

  return (
    <Formik
      initialValues={{ password: "", confirmPassword: "" }}
      validationSchema={forgotPasswordFormStruct}
      enableReinitialize
      onSubmit={async (values) => {
        const { password } = values;
        if (!email || !code) return;

        const result = await onResetPassword(email, code, password);

        if (isApiError(result)) {
          setForgotPasswordMsgErr(result.message);
          setCodeRejected(!!result.code && OTP_ERRORS.has(result.code));
          return;
        }

        const successResult = result as { message?: string };
        setForgotPasswordMsgSuccess(successResult?.message ?? t("forgotPassword.successFallback"));
        setForgetPswStep(3);
      }}
    >
      {({ handleChange, handleSubmit, values, errors, isSubmitting }) => (
        <AuthForm
          actions={
            <>
              <Button
                title={t("forgotPassword.reset")}
                size="lg"
                fullWidth
                loading={isSubmitting}
                onPress={() => handleSubmit()}
              />
              {codeRejected && email ? (
                <Button
                  title={t("forgotPassword.enterNewCode")}
                  variant="ghost"
                  onPress={() =>
                    navigation.replace("VerificationCode", { email, destination: "forgotPassword" })
                  }
                />
              ) : null}
            </>
          }
        >
          <AuthBanner message={forgotPasswordMsgErr} />
          <View style={{ gap: spacing.sm }}>
            <TextField
              label={t("shared.masterPassword")}
              icon="lock-closed-outline"
              secureToggle
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              textContentType="newPassword"
              returnKeyType="next"
              value={values.password}
              onChangeText={handleChange("password")}
              error={translateMessage(errors.password)}
            />
            <StrengthMeter password={values.password} />
          </View>
          <TextField
            label={t("shared.confirmPassword")}
            icon="lock-closed-outline"
            secureToggle
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="go"
            value={values.confirmPassword}
            onChangeText={handleChange("confirmPassword")}
            onSubmitEditing={() => handleSubmit()}
            error={translateMessage(errors.confirmPassword)}
          />
        </AuthForm>
      )}
    </Formik>
  );
};

export default ForgotPasswordForm;
