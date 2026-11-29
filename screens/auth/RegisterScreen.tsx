import { useState } from "react";
import type {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from "@react-navigation/native-stack";
import { AuthLayout } from "../../components/auth/AuthLayout";
import RegisterForm, { REGISTER_STEPS } from "../../components/auth/RegisterForm";
import type { AuthStackParamList } from "../../navigators/AuthNavigator";

type RegisterScreenProps = NativeStackScreenProps<AuthStackParamList, "Register">;

const STEP_TEXTS: Record<number, { title: string; subtitle: string }> = {
  1: {
    title: "Créer un compte",
    subtitle: "Commençons par votre adresse email.",
  },
  2: {
    title: "Mot de passe maître",
    subtitle: "C'est votre allié le plus précieux : choisissez-le robuste et gardez-le pour vous.",
  },
  3: {
    title: "Confirmation",
    subtitle: "Bien reçu ! Saisissez-le à nouveau pour le confirmer.",
  },
  4: {
    title: "Dernière touche",
    subtitle: "Rendez l'application plus personnelle.",
  },
};

const RegisterScreen = ({ navigation }: RegisterScreenProps) => {
  const [registerStep, setRegisterStep] = useState(1);
  const authNavigation = navigation as unknown as NativeStackNavigationProp<AuthStackParamList>;

  // Le retour de l'en-tête ramène d'abord à l'étape précédente.
  const handleBack =
    registerStep > 1
      ? () => setRegisterStep(registerStep - 1)
      : navigation.canGoBack()
        ? () => navigation.goBack()
        : undefined;

  const { title, subtitle } = STEP_TEXTS[registerStep] ?? STEP_TEXTS[1];

  return (
    <AuthLayout
      title={title}
      subtitle={subtitle}
      onBack={handleBack}
      step={{ current: registerStep, total: REGISTER_STEPS }}
    >
      <RegisterForm
        registerStep={registerStep}
        setRegisterStep={setRegisterStep}
        navigation={authNavigation}
      />
    </AuthLayout>
  );
};

export default RegisterScreen;
