import { useContext, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, TextInput, type TextInputInstance, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AuthBanner } from "../../components/auth/AuthBanner";
import { AuthForm, AuthLayout } from "../../components/auth/AuthLayout";
import { isApiError } from "../../components/auth/isApiError";
import toaster from "../../components/toaster";
import { AppText, Button } from "../../components/ui";
import { AuthContext } from "../../context/authContext";
import type { AuthStackParamList } from "../../navigators/AuthNavigator";
import { useTheme } from "../../theme";

/** Durée de validité du code (aligné avec le backend: auth.controller VERIFICATION_CODE_EXPIRY) */
const CODE_VALIDITY_MINUTES = 15;
/** Nombre de chiffres du code de vérification. */
export const CODE_LENGTH = 6;

type VerificationCodeScreenProps = NativeStackScreenProps<AuthStackParamList, "VerificationCode">;

const VerificationCodeScreen = ({ route, navigation }: VerificationCodeScreenProps) => {
  const { email, destination } = route.params;
  const { onResendVerificationCode, onVerificationCode, onForgotPassword } = useContext(AuthContext);
  const { colors, radius, spacing, typography } = useTheme();
  const { t } = useTranslation("auth");

  const inputRef = useRef<TextInputInstance>(null);
  const [code, setCode] = useState("");
  const [focused, setFocused] = useState(false);
  const [otpErrMessage, setOtpErrMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  const isComplete = code.length === CODE_LENGTH;

  const sendVerification = async () => {
    setOtpErrMessage("");
    // Mot de passe oublié : le code est vérifié par l'API au moment du changement
    // de mot de passe ; on le transmet simplement à l'étape suivante.
    if (destination === "forgotPassword") {
      navigation.replace("ForgotPassword", { from: "verificationCode", email, code });
      return;
    }
    setSubmitting(true);
    const verificationResponse = await onVerificationCode!(email, code);
    setSubmitting(false);

    if (isApiError(verificationResponse)) {
      setOtpErrMessage(verificationResponse.message);
      return;
    }

    // Code valide : navigation selon la destination
    if (destination === "login") {
      toaster(
        "success",
        t("verification.registeredToast.title"),
        t("verification.registeredToast.message")
      );
      navigation.navigate("Login", { justVerified: true }, { pop: true });
    }
  };

  const resendVerificationCode = async () => {
    setResending(true);
    const resendResponse =
      destination === "forgotPassword" ? await onForgotPassword(email) : await onResendVerificationCode!(email);
    setResending(false);

    if (isApiError(resendResponse)) {
      setOtpErrMessage(resendResponse.message);
      return;
    }

    toaster("success", t("verification.resentToast.title"), t("verification.resentToast.message"));
  };

  // Case active : la prochaine à remplir (la dernière si le code est complet).
  const activeIndex = Math.min(code.length, CODE_LENGTH - 1);

  return (
    <AuthLayout
      title={t("verification.title")}
      subtitle={
        destination === "login"
          ? t("verification.subtitleRegister", { length: CODE_LENGTH, email })
          : t("verification.subtitle", { length: CODE_LENGTH, email })
      }
      onBack={navigation.canGoBack() ? () => navigation.goBack() : undefined}
    >
      <AuthForm
        actions={
          <>
            <Button
              title={t("verification.verify")}
              size="lg"
              fullWidth
              loading={submitting}
              disabled={!isComplete}
              onPress={sendVerification}
            />
            <View style={[styles.row, { gap: spacing.xs }]}>
              <AppText variant="callout" color="textSecondary">
                {t("verification.noCode")}
              </AppText>
              <Button
                title={resending ? t("shared.sending") : t("verification.resend")}
                variant="ghost"
                disabled={resending}
                onPress={resendVerificationCode}
              />
            </View>
          </>
        }
      >
        <AuthBanner message={otpErrMessage} />

        <Pressable
          accessible={false}
          onPress={() => inputRef.current?.focus()}
          style={{ gap: spacing.sm }}
        >
          <View style={[styles.cells, { gap: spacing.sm }]} pointerEvents="none">
            {Array.from({ length: CODE_LENGTH }, (_, index) => {
              const digit = code[index] ?? "";
              const isActive = focused && index === activeIndex;
              return (
                <View
                  key={index}
                  testID={`otp-cell-${index}`}
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                  style={[
                    styles.cell,
                    {
                      borderRadius: radius.md,
                      backgroundColor: colors.surface,
                      borderColor: isActive ? colors.primary : digit ? colors.borderStrong : colors.border,
                      borderWidth: isActive ? 1.5 : StyleSheet.hairlineWidth * 2,
                    },
                  ]}
                >
                  <AppText style={[typography.title, { color: colors.text }]}>{digit}</AppText>
                </View>
              );
            })}
          </View>
          {/* Champ unique superposé aux cases : saisie, collage et remplissage auto. */}
          <TextInput
            ref={inputRef}
            value={code}
            onChangeText={(text) => setCode(text.replace(/\D/g, "").slice(0, CODE_LENGTH))}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onSubmitEditing={() => {
              if (isComplete) sendVerification();
            }}
            maxLength={CODE_LENGTH}
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete="one-time-code"
            autoFocus
            caretHidden
            selectionColor="transparent"
            accessibilityLabel={t("verification.inputLabel")}
            accessibilityHint={t("verification.inputHint", { typed: code.length, total: CODE_LENGTH })}
            style={styles.hiddenInput}
          />
          <AppText variant="caption" color="textMuted" align="center">
            {t("verification.validity", { minutes: CODE_VALIDITY_MINUTES })}
          </AppText>
        </Pressable>
      </AuthForm>
    </AuthLayout>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", justifyContent: "center", flexWrap: "wrap" },
  cells: { flexDirection: "row", justifyContent: "center" },
  cell: { flex: 1, maxWidth: 52, aspectRatio: 0.85, alignItems: "center", justifyContent: "center" },
  hiddenInput: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 60,
    color: "transparent",
    backgroundColor: "transparent",
  },
});

export default VerificationCodeScreen;
