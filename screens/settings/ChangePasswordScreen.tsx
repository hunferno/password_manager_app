import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Formik } from "formik";
import { useContext, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { Screen } from "../../components/layout/Screen";
import toaster from "../../components/toaster";
import { AppText, Button, StrengthMeter, TextField } from "../../components/ui";
import { AppContext } from "../../context/appContext";
import { updateUserFormStruct } from "../../models/updateUserFormStruct";
import type { SettingsStackParamList } from "../../navigators/appTypes";
import { useTheme } from "../../theme";

type Props = NativeStackScreenProps<SettingsStackParamList, "ChangePassword">;

const isApiError = (value: unknown): value is { error: true; message: string } =>
  value !== null && typeof value === "object" && "error" in value && (value as { error: unknown }).error === true;

export default function ChangePasswordScreen({ navigation }: Props) {
  const { spacing, colors, radius } = useTheme();
  const { onUpdateUser } = useContext(AppContext);
  const [apiError, setApiError] = useState("");

  return (
    <Screen showBack headerTitle="Mot de passe maître">
      <Formik
        initialValues={{ oldPassword: "", newPassword: "", confirmNewPassword: "" }}
        validationSchema={updateUserFormStruct}
        onSubmit={async (values) => {
          setApiError("");
          const result = await onUpdateUser({ oldPassword: values.oldPassword, newPassword: values.newPassword });
          if (isApiError(result)) {
            setApiError(result.message);
            return;
          }
          toaster("success", "Mot de passe modifié", "Utilisez-le à votre prochaine connexion.");
          navigation.goBack();
        }}
      >
        {({ values, errors, touched, handleChange, handleBlur, handleSubmit, isSubmitting, submitCount }) => {
          const err = (field: keyof typeof values) =>
            (touched[field] || submitCount > 0) && errors[field] ? errors[field] : undefined;
          return (
            <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
              <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
                <AppText color="textSecondary">
                  Le mot de passe maître protège l'accès à votre coffre. Choisissez-le long et unique.
                </AppText>
                {apiError ? (
                  <View style={{ backgroundColor: colors.dangerSoft, borderRadius: radius.md, padding: spacing.md }} accessibilityRole="alert">
                    <AppText color="danger">{apiError}</AppText>
                  </View>
                ) : null}
                <TextField label="Mot de passe actuel" secureToggle value={values.oldPassword} onChangeText={handleChange("oldPassword")} onBlur={handleBlur("oldPassword")} error={err("oldPassword")} autoCapitalize="none" />
                <View style={{ gap: spacing.sm }}>
                  <TextField label="Nouveau mot de passe" secureToggle value={values.newPassword} onChangeText={handleChange("newPassword")} onBlur={handleBlur("newPassword")} error={err("newPassword")} autoCapitalize="none" />
                  <StrengthMeter password={values.newPassword} />
                </View>
                <TextField label="Confirmer le nouveau mot de passe" secureToggle value={values.confirmNewPassword} onChangeText={handleChange("confirmNewPassword")} onBlur={handleBlur("confirmNewPassword")} error={err("confirmNewPassword")} autoCapitalize="none" />
                <Button title="Modifier le mot de passe" size="lg" loading={isSubmitting} onPress={() => handleSubmit()} />
              </ScrollView>
            </KeyboardAvoidingView>
          );
        }}
      </Formik>
    </Screen>
  );
}
