import { useState } from "react";
import type {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from "@react-navigation/native-stack";
import { AuthLayout } from "../../components/auth/AuthLayout";
import LoginForm from "../../components/auth/LoginForm";
import type { AuthStackParamList } from "../../navigators/AuthNavigator";

type LoginScreenProps = NativeStackScreenProps<AuthStackParamList, "Login">;

const STEP_TEXTS: Record<number, { title: string; subtitle: string }> = {
  1: {
    title: "Connexion",
    subtitle: "Entrez votre email pour accéder à votre coffre.",
  },
  2: {
    title: "Bon retour",
    subtitle: "Email reconnu. Entrez votre mot de passe maître.",
  },
};

const LoginScreen = ({ navigation, route }: LoginScreenProps) => {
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

  const { title, subtitle } = STEP_TEXTS[loginStep] ?? STEP_TEXTS[1];

  return (
    <AuthLayout
      title={title}
      subtitle={subtitle}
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
