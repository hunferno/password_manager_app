import { Formik } from "formik";
import { useContext, useState } from "react";
import { View } from "react-native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { AuthContext } from "../../context/authContext";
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
  setForgetPswStep: React.Dispatch<React.SetStateAction<number>>;
  setForgotPasswordMsgSuccess: React.Dispatch<React.SetStateAction<string>>;
};

const ForgotPasswordForm = ({
  email,
  setForgetPswStep,
  setForgotPasswordMsgSuccess,
}: ForgotPasswordFormProps) => {
  const { onResetPassword } = useContext(AuthContext);
  const { spacing } = useTheme();

  const [forgotPasswordMsgErr, setForgotPasswordMsgErr] = useState("");

  return (
    <Formik
      initialValues={{ password: "", confirmPassword: "" }}
      validationSchema={forgotPasswordFormStruct}
      enableReinitialize
      onSubmit={async (values) => {
        const { password } = values;
        if (!email) return;

        const result = await onResetPassword!(email, password);

        if (isApiError(result)) {
          setForgotPasswordMsgErr(result.message);
          return;
        }

        const successResult = result as { message?: string };
        setForgotPasswordMsgSuccess(successResult?.message ?? "Mot de passe mis à jour.");
        setForgetPswStep(3);
      }}
    >
      {({ handleChange, handleSubmit, values, errors, isSubmitting }) => (
        <AuthForm
          actions={
            <Button
              title="Réinitialiser le mot de passe"
              size="lg"
              fullWidth
              loading={isSubmitting}
              onPress={() => handleSubmit()}
            />
          }
        >
          <AuthBanner message={forgotPasswordMsgErr} />
          <View style={{ gap: spacing.sm }}>
            <TextField
              label="Mot de passe maître"
              icon="lock-closed-outline"
              secureToggle
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              textContentType="newPassword"
              returnKeyType="next"
              value={values.password}
              onChangeText={handleChange("password")}
              error={errors.password}
            />
            <StrengthMeter password={values.password} />
          </View>
          <TextField
            label="Confirmer le mot de passe"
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
            error={errors.confirmPassword}
          />
        </AuthForm>
      )}
    </Formik>
  );
};

export default ForgotPasswordForm;
