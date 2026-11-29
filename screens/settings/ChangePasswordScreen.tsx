import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Formik } from "formik";
import { useContext, useState } from "react";
import { useTranslation } from "react-i18next";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { Screen } from "../../components/layout/Screen";
import toaster from "../../components/toaster";
import { AppText, Button, StrengthMeter, TextField } from "../../components/ui";
import { AppContext } from "../../context/appContext";
import { translateMessage } from "../../i18n";
import { updateUserFormStruct } from "../../models/updateUserFormStruct";
import type { SettingsStackParamList } from "../../navigators/appTypes";
import { useTheme } from "../../theme";

type Props = NativeStackScreenProps<SettingsStackParamList, "ChangePassword">;

const isApiError = (value: unknown): value is { error: true; message: string } =>
  value !== null && typeof value === "object" && "error" in value && (value as { error: unknown }).error === true;

export default function ChangePasswordScreen({ navigation }: Props) {
  const { spacing, colors, radius } = useTheme();
  const { t } = useTranslation("settings");
  const { onUpdateUser } = useContext(AppContext);
  const [apiError, setApiError] = useState("");

  return (
    <Screen showBack headerTitle={t("changePassword.title")}>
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
          toaster("success", t("changePassword.successTitle"), t("changePassword.successMessage"));
          navigation.goBack();
        }}
      >
        {({ values, errors, touched, handleChange, handleBlur, handleSubmit, isSubmitting, submitCount }) => {
          const err = (field: keyof typeof values) =>
            (touched[field] || submitCount > 0) && errors[field] ? translateMessage(errors[field]) : undefined;
          return (
            <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
              <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
                <AppText color="textSecondary">
                  {t("changePassword.intro")}
                </AppText>
                {apiError ? (
                  <View style={{ backgroundColor: colors.dangerSoft, borderRadius: radius.md, padding: spacing.md }} accessibilityRole="alert">
                    <AppText color="danger">{apiError}</AppText>
                  </View>
                ) : null}
                <TextField label={t("changePassword.current")} secureToggle value={values.oldPassword} onChangeText={handleChange("oldPassword")} onBlur={handleBlur("oldPassword")} error={err("oldPassword")} autoCapitalize="none" />
                <View style={{ gap: spacing.sm }}>
                  <TextField label={t("changePassword.new")} secureToggle value={values.newPassword} onChangeText={handleChange("newPassword")} onBlur={handleBlur("newPassword")} error={err("newPassword")} autoCapitalize="none" />
                  <StrengthMeter password={values.newPassword} />
                </View>
                <TextField label={t("changePassword.confirm")} secureToggle value={values.confirmNewPassword} onChangeText={handleChange("confirmNewPassword")} onBlur={handleBlur("confirmNewPassword")} error={err("confirmNewPassword")} autoCapitalize="none" />
                <Button title={t("changePassword.submit")} size="lg" loading={isSubmitting} onPress={() => handleSubmit()} />
              </ScrollView>
            </KeyboardAvoidingView>
          );
        }}
      </Formik>
    </Screen>
  );
}
