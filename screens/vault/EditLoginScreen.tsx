import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Formik } from "formik";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { Screen } from "../../components/layout/Screen";
import toaster from "../../components/toaster";
import { AppText, Button, IconButton, StrengthMeter, TextField } from "../../components/ui";
import { useVault } from "../../features/vault/VaultContext";
import { translateMessage } from "../../i18n";
import type { LoginInput } from "../../features/vault/vaultTypes";
import { generatePassword } from "../../lib/utils/passwordGenerator";
import { identificationFormStruct } from "../../models/identificationFormStruct";
import type { VaultStackParamList } from "../../navigators/appTypes";
import { useTheme } from "../../theme";

type Props = NativeStackScreenProps<VaultStackParamList, "EditLogin">;

export default function EditLoginScreen({ navigation, route }: Props) {
  const { spacing, colors, radius } = useTheme();
  const { t } = useTranslation(["vault", "common"]);
  const { getItem, saveLogin } = useVault();
  const id = route.params?.id;
  const existing = id ? getItem("login", id) : undefined;
  const current = existing?.kind === "login" ? existing : undefined;
  const [apiError, setApiError] = useState("");

  const initialValues: LoginInput = {
    name: current?.name ?? "",
    url: current?.url ?? "",
    username: current?.username ?? "",
    password: current?.password ?? "",
    twoFACode: current?.twoFACode ?? "",
  };

  return (
    <Screen showBack headerTitle={current ? t("editLogin.titleEdit") : t("editLogin.titleNew")}>
      <Formik
        initialValues={initialValues}
        validationSchema={identificationFormStruct}
        enableReinitialize
        onSubmit={async (values) => {
          setApiError("");
          const result = await saveLogin(
            {
              name: values.name.trim(),
              url: values.url.trim(),
              username: values.username.trim(),
              password: values.password,
              twoFACode: values.twoFACode.trim(),
            },
            current?.id
          );
          if (!result.ok) {
            setApiError(result.message);
            return;
          }
          toaster("success", current ? t("editLogin.updated") : t("editLogin.added"), values.name.trim());
          navigation.goBack();
        }}
      >
        {({ values, errors, touched, handleChange, handleBlur, handleSubmit, setFieldValue, isSubmitting, submitCount }) => {
          const showError = (field: keyof LoginInput) =>
            (touched[field] || submitCount > 0) && errors[field] ? translateMessage(errors[field]) : undefined;
          return (
            <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
              <ScrollView
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxxl }}
              >
                {apiError ? (
                  <View style={{ backgroundColor: colors.dangerSoft, borderRadius: radius.md, padding: spacing.md }} accessibilityRole="alert">
                    <AppText color="danger">{apiError}</AppText>
                  </View>
                ) : null}
                <TextField
                  label={t("editLogin.name.label")}
                  placeholder={t("editLogin.name.placeholder")}
                  value={values.name}
                  onChangeText={handleChange("name")}
                  onBlur={handleBlur("name")}
                  error={showError("name")}
                />
                <TextField
                  label={t("editLogin.url.label")}
                  placeholder={t("editLogin.url.placeholder")}
                  icon="globe-outline"
                  value={values.url}
                  onChangeText={handleChange("url")}
                  onBlur={handleBlur("url")}
                  error={showError("url")}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="url"
                />
                <TextField
                  label={t("editLogin.username.label")}
                  placeholder={t("editLogin.username.placeholder")}
                  icon="person-outline"
                  value={values.username}
                  onChangeText={handleChange("username")}
                  onBlur={handleBlur("username")}
                  error={showError("username")}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <View style={{ gap: spacing.sm }}>
                  <TextField
                    label={t("editLogin.password.label")}
                    value={values.password}
                    onChangeText={handleChange("password")}
                    onBlur={handleBlur("password")}
                    error={showError("password")}
                    secureToggle
                    autoCapitalize="none"
                    autoCorrect={false}
                    trailing={
                      <IconButton
                        icon="sparkles-outline"
                        color="primary"
                        haptic
                        accessibilityLabel={t("editLogin.password.generate")}
                        onPress={() =>
                          void setFieldValue(
                            "password",
                            generatePassword({ length: 20, letters: true, numbers: true, symbols: true })
                          )
                        }
                      />
                    }
                  />
                  <StrengthMeter password={values.password} />
                </View>
                <TextField
                  label={t("editLogin.twoFA.label")}
                  placeholder={t("editLogin.twoFA.placeholder")}
                  helper={t("editLogin.twoFA.helper")}
                  icon="shield-checkmark-outline"
                  value={values.twoFACode}
                  onChangeText={handleChange("twoFACode")}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <Button
                  title={current ? t("common:actions.save") : t("common:actions.add")}
                  icon="checkmark"
                  size="lg"
                  loading={isSubmitting}
                  onPress={() => handleSubmit()}
                />
              </ScrollView>
            </KeyboardAvoidingView>
          );
        }}
      </Formik>
    </Screen>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 } });
