import { useState } from "react";
import { useTranslation } from "react-i18next";
import type {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from "@react-navigation/native-stack";
import { AuthLayout } from "../../components/auth/AuthLayout";
import LoginForm from "../../components/auth/LoginForm";
import type { AuthStackParamList } from "../../navigators/AuthNavigator";

type LoginScreenProps = NativeStackScreenProps<AuthStackParamList, "Login">;

/** Clés des textes de chaque étape (namespace « auth »). */
const STEP_KEYS = {
  1: "login.steps.email",
  2: "login.steps.password",
} as const;

const LoginScreen = ({ navigation, route }: LoginScreenProps) => {
  const { t } = useTranslation("auth");
  const [loginStep, setLoginStep] = useState(1);
  const [resetFormKey, setResetFormKey] = useState(0);
  const authNavigation = navigation as unknown as NativeStackNavigationProp<AuthStackParamList>;

  const justVerified = route.params?.justVerified;
  const fromPasswordUpdate = route.params?.fromPasswordUpdate;

  // Retour sur l'écran après une vérification de compte ou un changement de
  // mot de passe : on revient à l'étape email avec un formulaire vierge.
  // Ajustement pendant le rendu (et non dans un effet) pour éviter un rendu en cascade.
  const [handledParams, setHandledParams] = useState({
    justVerified: !!justVerified,
    fromPasswordUpdate,
  });
  const isNewJustVerified = !!justVerified && !handledParams.justVerified;
  if (isNewJustVerified || fromPasswordUpdate !== handledParams.fromPasswordUpdate) {
    setHandledParams({
      justVerified: handledParams.justVerified || !!justVerified,
      fromPasswordUpdate,
    });
    if (isNewJustVerified || fromPasswordUpdate) {
      setLoginStep(1);
      setResetFormKey((k) => k + 1);
    }
  }

  const stepKey = STEP_KEYS[loginStep as keyof typeof STEP_KEYS] ?? STEP_KEYS[1];

  return (
    <AuthLayout
      title={t(`${stepKey}.title`)}
      subtitle={t(`${stepKey}.subtitle`)}
      onBack={navigation.canGoBack() ? () => navigation.goBack() : undefined}
    >
      <LoginForm
        key={resetFormKey}
        navigation={authNavigation}
        loginStep={loginStep}
        setLoginStep={setLoginStep}
      />
    </AuthLayout>
  );
};

export default LoginScreen;
