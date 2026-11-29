import { render } from "@testing-library/react-native";
import type { ReactElement } from "react";
import { AppContext } from "../../context/appContext";
import { AuthContext } from "../../context/authContext";
import { LockProvider } from "../../features/lock/LockContext";
import { VaultProvider } from "../../features/vault/VaultContext";
import { createAuthValue } from "./auth";

type Api = React.ContextType<typeof AppContext>;

export const LOGINS = [
  { _id: "l1", name: "Github", url: "github.com", username: "rkone", password: "kT7#pQ2x@Lm9vR&4z", category: "", twoFACode: "otpauth://totp/Github:rkone?secret=GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ&issuer=Github", favorite: true },
  { _id: "l2", name: "Netflix", url: "netflix.com", username: "famille", password: "123456", category: "", twoFACode: "", favorite: false },
  { _id: "l3", name: "Amazon", url: "amazon.fr", username: "rkone", password: "123456", category: "", twoFACode: "", favorite: false },
];
export const NOTES = [{ _id: "n1", title: "Wifi maison", text: "code-wifi", favorite: false }];

export const createApi = (overrides: Partial<Api> = {}): Api =>
  ({
    userEmail: "a@b.fr",
    onGetAllIdentifications: jest.fn(async () => LOGINS),
    onGetAllSecureText: jest.fn(async () => NOTES),
    onCreateIdentification: jest.fn(async () => ({ message: "ok" })),
    onUpdateIdentification: jest.fn(async () => ({ message: "ok" })),
    onDeleteIdentification: jest.fn(async () => ({ message: "ok" })),
    onCreateSecureText: jest.fn(async () => ({ message: "ok" })),
    onUpdateSecureText: jest.fn(async () => ({ message: "ok" })),
    onDeleteSecureText: jest.fn(async () => ({ message: "ok" })),
    onSearchItems: jest.fn(),
    onSearchSecureText: jest.fn(),
    onUpdateUser: jest.fn(async () => ({ message: "ok" })),
    ...overrides,
  }) as Api;

/** Navigation de pile minimale pour les écrans. */
export const createStackNavigation = () => ({
  navigate: jest.fn(),
  goBack: jest.fn(),
  setOptions: jest.fn(),
  addListener: jest.fn(() => jest.fn()),
  canGoBack: jest.fn(() => true),
});

/** Rend un écran connecté (auth + API + coffre + verrouillage). */
export const renderApp = async (
  ui: ReactElement,
  { api = createApi(), auth = createAuthValue({ authState: { token: "t", authenticated: true } }) } = {}
) => {
  const utils = await render(
    <AuthContext.Provider value={auth}>
      <AppContext.Provider value={api}>
        <VaultProvider>
          <LockProvider>{ui}</LockProvider>
        </VaultProvider>
      </AppContext.Provider>
    </AuthContext.Provider>
  );
  return { ...utils, api, auth };
};
