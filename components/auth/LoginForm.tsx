import { Formik } from "formik";
import { useContext, useState } from "react";
import { StyleSheet, View } from "react-native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { loginFormStruct, loginStep1Schema } from "../../models/loginFormStruct";
import { AuthContext } from "../../context/authContext";
import type { AuthStackParamList } from "../../navigators/AuthNavigator";
import { useTheme } from "../../theme";
import toaster from "../toaster";
import { AppText, Button, Card, TextField } from "../ui";
import { AuthBanner } from "./AuthBanner";
import { AuthForm } from "./AuthLayout";
import { isApiError, isLoginNotVerifiedError } from "./isApiError";

type LoginFormProps = {
  navigation: NativeStackNavigationProp<AuthStackParamList>;
  loginStep: number;
  setLoginStep: React.Dispatch<React.SetStateAction<number>>;
};

const LoginForm = ({ navigation, loginStep, setLoginStep }: LoginFormProps) => {
  const { onLogin, isEmailExistsInDB, onResendVerificationCode } = useContext(AuthContext);
  const { spacing } = useTheme();

  const [email, setEmail] = useState("");
  const [loginMsgErr, setLoginMsgErr] = useState("");
  const [showPendingVerification, setShowPendingVerification] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);

  const handleResendCode = async () => {
    if (!email.trim()) return;
    setResendLoading(true);
    setLoginMsgErr("");
    const result = await onResendVerificationCode!(email.trim());
    setResendLoading(false);
    if (isApiError(result)) {
      setLoginMsgErr(result.message);
    } else {
      toaster("success", "Code renvoyé", "Vérifiez votre boîte mail");
    }
  };

  const goToVerificationScreen = () => {
    if (!email.trim()) return;
    navigation.navigate("VerificationCode", {
      email: email.trim(),
      destination: "forgotPassword",
    });
  };

  return (
    <Formik
      initialValues={{ email: "", password: "" }}
      validationSchema={loginStep === 1 ? loginStep1Schema : loginFormStruct}
      enableReinitialize
      onSubmit={async (values) => {
        setShowPendingVerification(false);
        if (loginStep === 1) {
          const result = await isEmailExistsInDB!(values.email);
          if (result.data.isExist) {
            setLoginMsgErr("");
            setShowPendingVerification(result.data.isVerified === false);
            setLoginStep(2);
          } else {
            setShowPendingVerification(false);
            setLoginMsgErr("Email non reconnu");
          }
          return;
        }
        const result = await onLogin!(values.email, values.password);
        if (isLoginNotVerifiedError(result)) {
          setShowPendingVerification(true);
          setLoginMsgErr(result.message);
          return;
        }
        if (isApiError(result)) {
          setLoginMsgErr(result.message);
        }
      }}
    >
      {({
        handleChange,
        handleSubmit,
        setFieldTouched,
        touched,
        values,
        errors,
        submitCount,
        isSubmitting,
      }) => (
        <AuthForm
          actions={
            <>
              <Button
                title={loginStep < 2 ? "Continuer" : "Se connecter"}
                size="lg"
                fullWidth
                loading={isSubmitting}
                onPress={() => handleSubmit()}
              />
              <View style={[styles.row, { gap: spacing.xs }]}>
                <AppText variant="callout" color="textSecondary">
                  Pas encore de compte ?
                </AppText>
                <Button
                  title="Créer un compte"
                  variant="ghost"
                  onPress={() => navigation.navigate("Register", undefined, { pop: true })}
                />
              </View>
            </>
          }
        >
          <AuthBanner message={loginMsgErr} />

          {showPendingVerification && email.trim() ? (
            <Card style={{ gap: spacing.sm }}>
              <AppText variant="headline">Compte en attente de vérification</AppText>
              {loginStep === 2 && (
                <AppText variant="callout" color="textSecondary">
                  Vous vous souvenez de votre mot de passe ? Saisissez-le ci-dessous puis
                  appuyez sur « Se connecter ».
                </AppText>
              )}
              <Button
                title={resendLoading ? "Envoi en cours…" : "Renvoyer le code par email"}
                variant="ghost"
                icon="mail-outline"
                disabled={resendLoading}
                onPress={handleResendCode}
                style={styles.alignStart}
              />
              <Button
                title="J'ai reçu le code, vérifier mon compte"
                variant="ghost"
                icon="shield-checkmark-outline"
                onPress={goToVerificationScreen}
                style={styles.alignStart}
              />
            </Card>
          ) : null}

          {loginStep === 1 && (
            <TextField
              label="Email"
              placeholder="vous@exemple.fr"
              icon="mail-outline"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              keyboardType="email-address"
              returnKeyType="next"
              value={values.email}
              onBlur={() => setFieldTouched("email")}
              onChangeText={(text) => {
                handleChange("email")(text);
                setEmail(text);
                setLoginMsgErr("");
                setShowPendingVerification(false);
              }}
              onSubmitEditing={() => handleSubmit()}
              error={(touched.email || submitCount > 0) && errors.email}
            />
          )}

          {loginStep === 2 && (
            <TextField
              label="Mot de passe maître"
              icon="lock-closed-outline"
              secureToggle
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="current-password"
              textContentType="password"
              returnKeyType="go"
              value={values.password}
              onBlur={() => setFieldTouched("password")}
              onChangeText={(text) => {
                handleChange("password")(text);
                setLoginMsgErr("");
              }}
              onSubmitEditing={() => handleSubmit()}
              error={(touched.password || submitCount > 0) && errors.password}
            />
          )}

          <Button
            title="Mot de passe oublié ?"
            variant="ghost"
            onPress={() => navigation.navigate({ name: "ForgotPassword", params: {} })}
            style={styles.alignStart}
          />
        </AuthForm>
      )}
    </Formik>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", justifyContent: "center", flexWrap: "wrap" },
  alignStart: { alignSelf: "flex-start", paddingHorizontal: 0 },
});

export default LoginForm;
