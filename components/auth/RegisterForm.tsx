import { Formik } from "formik";
import { useContext, useState } from "react";
import { StyleSheet, Switch, View } from "react-native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {
  registerFormStruct,
  registerStep1Schema,
  registerStep2Schema,
  registerStep3Schema,
} from "../../models/registerFormStruct";
import { AuthContext } from "../../context/authContext";
import type { AuthStackParamList } from "../../navigators/AuthNavigator";
import { useTheme } from "../../theme";
import { AppText, Button, Card, StrengthMeter, TextField } from "../ui";
import { AuthBanner } from "./AuthBanner";
import { AuthForm } from "./AuthLayout";
import { isApiError } from "./isApiError";

/** Nombre d'étapes du parcours d'inscription. */
export const REGISTER_STEPS = 4;

type RegisterFormProps = {
  registerStep: number;
  setRegisterStep: React.Dispatch<React.SetStateAction<number>>;
  navigation: NativeStackNavigationProp<AuthStackParamList>;
};

const getValidationSchema = (registerStep: number) => {
  switch (registerStep) {
    case 1:
      return registerStep1Schema;
    case 2:
      return registerStep2Schema;
    case 3:
      return registerStep3Schema;
    default:
      return registerFormStruct;
  }
};

const RegisterForm = ({ registerStep, setRegisterStep, navigation }: RegisterFormProps) => {
  const { isEmailExistsInDB, onRegister, activeBioConnexion } = useContext(AuthContext);
  const { colors, spacing } = useTheme();

  const [activeBio, setActiveBio] = useState(true);
  const [registerMsgErr, setRegisterMsgErr] = useState("");

  return (
    <Formik
      initialValues={{ email: "", password: "", confirmPassword: "" }}
      validationSchema={getValidationSchema(registerStep)}
      enableReinitialize
      onSubmit={async (values) => {
        const { email, password } = values;

        if (registerStep === 1) {
          const result = await isEmailExistsInDB!(email);
          if (result.data.isExist) {
            setRegisterMsgErr("Email déja existant");
            return;
          }
          setRegisterMsgErr("");
          setRegisterStep(2);
          return;
        }
        if (registerStep === 2) {
          setRegisterMsgErr("");
          setRegisterStep(3);
          return;
        }
        if (registerStep === 3) {
          setRegisterMsgErr("");
          setRegisterStep(4);
          return;
        }

        const registration = await onRegister!(email, password);
        if (isApiError(registration)) {
          setRegisterMsgErr(registration.message);
          return;
        }
        if (activeBio) {
          activeBioConnexion!();
        }

        navigation.navigate("VerificationCode", {
          email,
          destination: "login",
        });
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
                title={registerStep === REGISTER_STEPS ? "Créer mon compte" : "Continuer"}
                size="lg"
                fullWidth
                loading={isSubmitting}
                onPress={() => handleSubmit()}
              />
              {registerStep === 1 && (
                <View style={[styles.row, { gap: spacing.xs }]}>
                  <AppText variant="callout" color="textSecondary">
                    Déjà un compte ?
                  </AppText>
                  <Button
                    title="Se connecter"
                    variant="ghost"
                    onPress={() => navigation.navigate("Login", undefined, { pop: true })}
                  />
                </View>
              )}
            </>
          }
        >
          <AuthBanner message={registerMsgErr} />

          {registerStep === 1 && (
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
                setRegisterMsgErr("");
              }}
              onSubmitEditing={() => handleSubmit()}
              error={(touched.email || submitCount > 0) && errors.email}
            />
          )}

          {registerStep > 1 && registerStep < 4 && (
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
                onBlur={() => setFieldTouched("password")}
                onChangeText={handleChange("password")}
                onSubmitEditing={() => handleSubmit()}
                error={(touched.password || submitCount > 0) && errors.password}
              />
              <StrengthMeter password={values.password} />
            </View>
          )}

          {registerStep === 3 && (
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
              onBlur={() => setFieldTouched("confirmPassword")}
              onChangeText={handleChange("confirmPassword")}
              onSubmitEditing={() => handleSubmit()}
              error={(touched.confirmPassword || submitCount > 0) && errors.confirmPassword}
            />
          )}

          {registerStep === 4 && (
            <Card style={[styles.row, styles.bioCard, { gap: spacing.md }]}>
              <View style={styles.bioText}>
                <AppText variant="headline">Déverrouillage biométrique</AppText>
                <AppText variant="callout" color="textSecondary">
                  Déverrouillez l'application avec votre empreinte ou votre visage.
                </AppText>
              </View>
              <Switch
                accessibilityLabel="Activer le déverrouillage biométrique"
                trackColor={{ false: colors.borderStrong, true: colors.primary }}
                thumbColor={colors.surface}
                ios_backgroundColor={colors.borderStrong}
                onValueChange={() => setActiveBio(!activeBio)}
                value={activeBio}
              />
            </Card>
          )}
        </AuthForm>
      )}
    </Formik>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", justifyContent: "center", flexWrap: "wrap" },
  bioCard: { justifyContent: "space-between", flexWrap: "nowrap" },
  bioText: { flex: 1, gap: 4 },
});

export default RegisterForm;
