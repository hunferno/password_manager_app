import { useState } from "react";
import { useTranslation } from "react-i18next";
import type {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from "@react-navigation/native-stack";
import { AuthLayout } from "../../components/auth/AuthLayout";
import RegisterForm, { REGISTER_STEPS } from "../../components/auth/RegisterForm";
import type { AuthStackParamList } from "../../navigators/AuthNavigator";

type RegisterScreenProps = NativeStackScreenProps<AuthStackParamList, "Register">;

/** Clés des textes de chaque étape (namespace « auth »). */
const STEP_KEYS = {
  1: "register.steps.email",
  2: "register.steps.password",
  3: "register.steps.confirm",
  4: "register.steps.biometrics",
} as const;

const RegisterScreen = ({ navigation }: RegisterScreenProps) => {
  const { t } = useTranslation("auth");
  const [registerStep, setRegisterStep] = useState(1);
  const authNavigation = navigation as unknown as NativeStackNavigationProp<AuthStackParamList>;

  // Le retour de l'en-tête ramène d'abord à l'étape précédente.
  const handleBack =
    registerStep > 1
      ? () => setRegisterStep(registerStep - 1)
      : navigation.canGoBack()
        ? () => navigation.goBack()
        : undefined;

  const stepKey = STEP_KEYS[registerStep as keyof typeof STEP_KEYS] ?? STEP_KEYS[1];

  return (
    <AuthLayout
      title={t(`${stepKey}.title`)}
      subtitle={t(`${stepKey}.subtitle`)}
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
