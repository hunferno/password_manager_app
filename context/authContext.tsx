import { createContext, ReactNode, useEffect, useRef, useState } from "react";
import {
  ApiRequestError,
  axiosAPI,
  axiosPostAPI,
  normalizeError,
  setUnauthorizedHandler,
} from "../config/ApiRequestLayout";
import * as SecureStore from "expo-secure-store";
import * as LocalAuthentication from "expo-local-authentication";
import toaster from "../components/toaster";
import i18n from "../i18n";

type AuthState = {
  token: string | null;
  authenticated: boolean | null;
};

type ApiErrorResponse = {
  error: true;
  message: string;
  /** Code d'erreur stable renvoyé par l'API (ex. OTP_EXPIRED). */
  code?: string;
};

type ApiResult<T> = T | ApiErrorResponse;

type EmailExistResult = {
  data: {
    isExist: boolean;
    /** Present when isExist is true: false = account pending email verification */
    isVerified?: boolean;
  };
  error?: true;
  message?: string;
};

/** Returned by onLogin when account exists but email is not verified */
export type LoginNotVerifiedError = {
  error: true;
  code: "ACCOUNT_NOT_VERIFIED";
  message: string;
};

interface LoginResponse {
  userInfo: {
    _id: string;
    jwt: string;
  };
}

interface TokenValidityResponse {
  status: string;
}

interface AuthContextValue {
  authState: AuthState;
  isBiometricSupported: boolean;
  isBiometricSet: boolean;
  isBioConnexionActive: boolean;
  onRegister: (email: string, password: string) => Promise<ApiResult<unknown>>;
  onLogin: (
    email: string,
    password: string
  ) => Promise<ApiResult<unknown> | LoginNotVerifiedError>;
  onVerificationCode: (
    email: string,
    otpCode: string
  ) => Promise<ApiResult<unknown>>;
  onResendVerificationCode: (email: string) => Promise<ApiResult<unknown>>;
  /** Envoie un code de réinitialisation par e-mail (réponse identique si le compte n'existe pas). */
  onForgotPassword: (email: string) => Promise<ApiResult<unknown>>;
  /** Change le mot de passe avec le code reçu par e-mail. */
  onResetPassword: (
    email: string,
    code: string,
    password: string
  ) => Promise<ApiResult<unknown>>;
  /** Enregistre le nouveau jeton renvoyé par l'API (après un changement de mot de passe). */
  onTokenRefreshed: (token: string) => Promise<void>;
  isEmailExistsInDB: (email: string) => Promise<EmailExistResult>;
  activeBioConnexion: () => Promise<void>;
  desactiveBioConnexion: () => Promise<void>;
  biometricConnexion: () => Promise<void>;
  onLogout: () => Promise<void>;
}

const buildApiError = (error: unknown): ApiErrorResponse => ({
  error: true,
  message:
    error instanceof Error
      ? error.message
      : i18n.t("common:errors.server"),
  ...(error instanceof ApiRequestError && error.code ? { code: error.code } : {}),
});

export const AuthContext = createContext<AuthContextValue>({
  authState: {
    token: null,
    authenticated: null,
  },
  isBiometricSupported: false,
  isBiometricSet: false,
  isBioConnexionActive: false,
  onRegister: async () => buildApiError("Not implemented"),
  onLogin: async () => buildApiError("Not implemented"),
  onVerificationCode: async () => buildApiError("Not implemented"),
  onResendVerificationCode: async () => buildApiError("Not implemented"),
  onForgotPassword: async () => buildApiError("Not implemented"),
  onResetPassword: async () => buildApiError("Not implemented"),
  onTokenRefreshed: async () => {},
  isEmailExistsInDB: async () => ({
    data: { isExist: false },
    error: true,
    message: i18n.t("errors:notImplemented"),
  }),
  activeBioConnexion: async () => {},
  desactiveBioConnexion: async () => {},
  biometricConnexion: async () => {},
  onLogout: async () => {},
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [authState, setAuthState] = useState<AuthState>({
    token: null,
    authenticated: null,
  });
  const [isBiometricSupported, setIsBiometricSupported] = useState(false);
  const [isBiometricSet, setIsBiometricSet] = useState(false);
  const [isBioConnexionActive, setIsBioConnexionActive] = useState(false);

  // UTILS FUNCTIONS
  const checkToken = async () => {
    const token = await SecureStore.getItemAsync("jwt_token");

    if (!token) {
      return;
    }

    try {
      const result = await axiosPostAPI<TokenValidityResponse>(
        "/user/verify_token_validity",
        { token }
      );

      if (["4", "5"].includes(result.status)) {
        await SecureStore.deleteItemAsync("jwt_token");
        await SecureStore.deleteItemAsync("email");
        await SecureStore.deleteItemAsync("active_bio");

        setIsBioConnexionActive(false);
        setAuthState({
          token: null,
          authenticated: false,
        });
        toaster("error", i18n.t("errors:sessionExpired.title"), i18n.t("errors:sessionExpired.message"));
        return;
      }

      setAuthState({
        token,
        authenticated: false,
      });

      const activeBio = await SecureStore.getItemAsync("active_bio");
      if (activeBio) {
        setIsBioConnexionActive(true);
      }
    } catch {
      await SecureStore.deleteItemAsync("jwt_token");
      setAuthState({
        token: null,
        authenticated: false,
      });
    }
  };

  const biometricConnexion = async () => {
    const fingerprintAuth = await LocalAuthentication.authenticateAsync({
      promptMessage: i18n.t("errors:biometric.prompt"),
      disableDeviceFallback: true,
      cancelLabel: i18n.t("errors:biometric.cancel"),
    });

    if (fingerprintAuth.success === true) {
      setAuthState((prevState) => ({
        ...prevState,
        authenticated: true,
      }));
      toaster("success", i18n.t("errors:biometric.successTitle"), i18n.t("errors:biometric.successMessage"));
    } else {
      setAuthState((prevState) => ({
        ...prevState,
        authenticated: null,
      }));
    }
  };

  const activeBioConnexion = async () => {
    await SecureStore.setItemAsync("active_bio", "true");
    setIsBioConnexionActive(true);
  };

  const desactiveBioConnexion = async () => {
    await SecureStore.deleteItemAsync("active_bio");
    setIsBioConnexionActive(false);
  };

  const checkBiometricSupport = async () => {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    setIsBiometricSupported(hasHardware);
  };

  const checkBiometricSet = async () => {
    const isEnroll = await LocalAuthentication.isEnrolledAsync();
    setIsBiometricSet(isEnroll);
  };

  useEffect(() => {
    void checkToken();
    void checkBiometricSupport();
    void checkBiometricSet();
  }, []);

  // API FUNCTIONS
  const register = async (
    email: string,
    password: string
  ): Promise<ApiResult<unknown>> => {
    try {
      const result = await axiosPostAPI("/user/register", { email, password });
      return result;
    } catch (error) {
      return buildApiError(error);
    }
  };

  const isEmailExistsInDB = async (
    email: string
  ): Promise<EmailExistResult> => {
    try {
      const result = await axiosPostAPI<{
        isExist: boolean;
        isVerified?: boolean;
      }>("/user/isEmailExistsInDB", { email });

      if (typeof result.isExist !== "boolean") {
        const apiError = buildApiError(
          new Error(i18n.t("errors:emailCheck.invalidResponse"))
        );
        return {
          data: { isExist: false },
          error: apiError.error,
          message: apiError.message,
        };
      }

      return {
        data: {
          isExist: result.isExist,
          ...(result.isExist && typeof result.isVerified === "boolean" && { isVerified: result.isVerified }),
        },
      };
    } catch (error) {
      const apiError = buildApiError(error);
      return {
        data: { isExist: false },
        error: apiError.error,
        message:
          apiError.message ?? i18n.t("errors:emailCheck.unavailable"),
      };
    }
  };

  const login = async (
    email: string,
    password: string
  ): Promise<ApiResult<unknown> | LoginNotVerifiedError> => {
    try {
      const response = await axiosAPI.post<LoginResponse>("/user/login", {
        email,
        password,
      });
      const result = response.data;

      const { _id, jwt } = result.userInfo;

      await SecureStore.setItemAsync("user_id", _id);
      await SecureStore.setItemAsync("jwt_token", jwt);
      await SecureStore.setItemAsync("email", email);

      setAuthState({
        token: jwt,
        authenticated: true,
      });

      return result;
    } catch (error) {
      // Message déjà traduit à partir du code renvoyé par l'API (INVALID_CREDENTIALS…).
      const apiError = normalizeError(error);
      if (apiError.code === "ACCOUNT_NOT_VERIFIED") {
        return { error: true, code: "ACCOUNT_NOT_VERIFIED", message: apiError.message };
      }
      return buildApiError(apiError);
    }
  };

  const forgotPassword = async (email: string): Promise<ApiResult<unknown>> => {
    try {
      return await axiosPostAPI("/user/forgot_password", { email });
    } catch (error) {
      return buildApiError(error);
    }
  };

  const resetPassword = async (
    email: string,
    code: string,
    password: string
  ): Promise<ApiResult<unknown>> => {
    try {
      const result = await axiosPostAPI("/user/reset_password", {
        email,
        code,
        password,
      });
      return result;
    } catch (error) {
      return buildApiError(error);
    }
  };

  const verificationCode = async (
    email: string,
    otpCode: string
  ): Promise<ApiResult<unknown>> => {
    try {
      const result = await axiosPostAPI("/user/register/verification", {
        email,
        receivedCode: otpCode,
      });
      return result;
    } catch (error) {
      return buildApiError(error);
    }
  };

  const resendVerificationCode = async (
    email: string
  ): Promise<ApiResult<unknown>> => {
    try {
      const result = await axiosPostAPI("/user/resendVerificationCode", {
        email,
      });
      return result;
    } catch (error) {
      return buildApiError(error);
    }
  };

  const logout = async () => {
    await SecureStore.deleteItemAsync("jwt_token");
    await SecureStore.deleteItemAsync("email");
    await SecureStore.deleteItemAsync("active_bio");

    setIsBioConnexionActive(false);

    setAuthState({
      token: null,
      authenticated: false,
    });
  };

  const tokenRefreshed = async (token: string) => {
    await SecureStore.setItemAsync("jwt_token", token);
    setAuthState((previous) => ({ ...previous, token }));
  };

  // Session refusée par l'API (expirée ou révoquée) : déconnexion avec un message.
  const authenticatedRef = useRef(authState.authenticated);
  useEffect(() => {
    authenticatedRef.current = authState.authenticated;
  }, [authState.authenticated]);
  useEffect(() => {
    setUnauthorizedHandler(() => {
      if (!authenticatedRef.current) return;
      authenticatedRef.current = false;
      toaster("error", i18n.t("errors:sessionExpired.title"), i18n.t("errors:api.TOKEN_INVALID"));
      void logout();
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  const value: AuthContextValue = {
    onRegister: register,
    onLogin: login,
    onLogout: logout,
    onResendVerificationCode: resendVerificationCode,
    onVerificationCode: verificationCode,
    onForgotPassword: forgotPassword,
    onResetPassword: resetPassword,
    onTokenRefreshed: tokenRefreshed,
    isEmailExistsInDB,
    activeBioConnexion,
    biometricConnexion,
    desactiveBioConnexion,
    authState,
    isBiometricSupported,
    isBiometricSet,
    isBioConnexionActive,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
