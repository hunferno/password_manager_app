import type { ReactElement } from "react";
import { render } from "@testing-library/react-native";
import { AuthContext } from "../../context/authContext";

type AuthValue = React.ContextType<typeof AuthContext>;

/** Valeur de contexte d'auth avec des jest.fn(), surchargeable par test. */
export const createAuthValue = (overrides: Partial<AuthValue> = {}): AuthValue => ({
  authState: { token: null, authenticated: false },
  isBiometricSupported: true,
  isBiometricSet: true,
  isBioConnexionActive: false,
  onRegister: jest.fn(async () => ({ message: "ok" })),
  onLogin: jest.fn(async () => ({ userInfo: {} })),
  onVerificationCode: jest.fn(async () => ({ message: "ok" })),
  onResendVerificationCode: jest.fn(async () => ({ message: "ok" })),
  onForgotPassword: jest.fn(async () => ({ code: "RESET_CODE_SENT", message: "ok" })),
  onResetPassword: jest.fn(async () => ({ message: "ok" })),
  onTokenRefreshed: jest.fn(async () => {}),
  isEmailExistsInDB: jest.fn(async () => ({ data: { isExist: true, isVerified: true } })),
  activeBioConnexion: jest.fn(async () => {}),
  desactiveBioConnexion: jest.fn(async () => {}),
  biometricConnexion: jest.fn(async () => {}),
  onLogout: jest.fn(async () => {}),
  ...overrides,
});

export const renderWithAuth = async (ui: ReactElement, value: AuthValue) =>
  render(<AuthContext.Provider value={value}>{ui}</AuthContext.Provider>);

/** Objet navigation minimal pour les écrans d'un native-stack. */
export const createNavigation = () => {
  const navigation = {
    navigate: jest.fn(),
    goBack: jest.fn(),
    popTo: jest.fn(),
    replace: jest.fn(),
    canGoBack: jest.fn(() => true),
    setOptions: jest.fn(),
    addListener: jest.fn(() => jest.fn()),
  };
  // Cast : les composants attendent un NativeStackNavigationProp complet.
  return navigation as typeof navigation & any;  
};
