import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AuthForm, AuthLayout } from "../../components/auth/AuthLayout";
import ForgotPasswordEmailForm from "../../components/auth/ForgotPasswordEmailForm";
import ForgotPasswordForm from "../../components/auth/ForgotPasswordForm";
import { Button } from "../../components/ui";
import type { AuthStackParamList } from "../../navigators/AuthNavigator";
import { useTheme } from "../../theme";

type ForgotPasswordScreenProps = NativeStackScreenProps<AuthStackParamList, "ForgotPassword">;

const ForgotPasswordScreen = ({ navigation, route }: ForgotPasswordScreenProps) => {
  const { colors, radius } = useTheme();
  const { t } = useTranslation("auth");
  const email = route.params?.email;
  const code = route.params?.code;
  const from = route.params?.from;

  const [forgetPswStep, setForgetPswStep] = useState(from === "verificationCode" ? 2 : 1);
  const [forgotPasswordMsgSuccess, setForgotPasswordMsgSuccess] = useState("");

  // Arrivée depuis l'écran de vérification : on passe au choix du mot de passe.
  // Ajustement pendant le rendu (et non dans un effet) pour éviter un rendu en cascade.
  const [handledFrom, setHandledFrom] = useState(from);
  if (from !== handledFrom) {
    setHandledFrom(from);
    if (from === "verificationCode") setForgetPswStep(2);
  }

  const handleConnexion = () => {
    navigation.navigate("Login", { fromPasswordUpdate: true }, { pop: true });
  };

  const texts = {
    1: {
      title: t("forgotPassword.steps.email.title"),
      subtitle: t("forgotPassword.steps.email.subtitle"),
    },
    2: {
      title: t("forgotPassword.steps.password.title"),
      subtitle: t("forgotPassword.steps.password.subtitle"),
    },
    3: {
      title: t("forgotPassword.steps.done.title"),
      subtitle: forgotPasswordMsgSuccess,
    },
  }[forgetPswStep] ?? { title: t("forgotPassword.steps.email.title"), subtitle: "" };

  return (
    <AuthLayout
      title={texts.title}
      subtitle={texts.subtitle}
      onBack={navigation.canGoBack() ? () => navigation.goBack() : undefined}
    >
      {forgetPswStep === 1 && <ForgotPasswordEmailForm navigation={navigation} />}

      {forgetPswStep === 2 && (
        <ForgotPasswordForm
          navigation={navigation}
          email={email}
          code={code}
          setForgetPswStep={setForgetPswStep}
          setForgotPasswordMsgSuccess={setForgotPasswordMsgSuccess}
        />
      )}

      {forgetPswStep === 3 && (
        <AuthForm
          actions={
            <Button title={t("shared.signIn")} size="lg" fullWidth onPress={handleConnexion} />
          }
        >
          <View
            style={[styles.successIcon, { borderRadius: radius.lg, backgroundColor: colors.successSoft }]}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <Ionicons name="checkmark-circle" size={32} color={colors.success} />
          </View>
        </AuthForm>
      )}
    </AuthLayout>
  );
};

const styles = StyleSheet.create({
  successIcon: { width: 64, height: 64, alignItems: "center", justifyContent: "center" },
});

export default ForgotPasswordScreen;
