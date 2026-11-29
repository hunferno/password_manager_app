import { act, renderHook, waitFor } from "@testing-library/react-native";
import MockAdapter from "axios-mock-adapter";
import * as LocalAuthentication from "expo-local-authentication";
import * as SecureStore from "expo-secure-store";
import { useContext } from "react";
import Toast from "react-native-toast-message";
import { axiosAPI } from "../../config/ApiRequestLayout";
import { AuthContext, AuthProvider } from "../../context/authContext";

const mock = new MockAdapter(axiosAPI);

const renderAuth = async () => {
  const utils = await renderHook(() => useContext(AuthContext), {
    wrapper: AuthProvider,
  });
  // Laisse les vérifications initiales (token, biométrie) se terminer.
  await waitFor(() => expect(utils.result.current.isBiometricSupported).toBe(true));
  return utils;
};

afterEach(() => {
  mock.reset();
  jest.clearAllMocks();
});

describe("AuthProvider - démarrage", () => {
  it("reste déconnecté sans token stocké", async () => {
    const { result } = await renderAuth();
    expect(result.current.authState).toEqual({ token: null, authenticated: null });
    expect(result.current.isBiometricSet).toBe(true);
  });

  it("restaure un token valide sans authentifier (déverrouillage biométrique requis)", async () => {
    await SecureStore.setItemAsync("jwt_token", "tok");
    await SecureStore.setItemAsync("active_bio", "true");
    mock.onPost("/user/verify_token_validity", { token: "tok" }).reply(200, {
      message: "Valid token",
    });

    const { result } = await renderAuth();

    await waitFor(() => expect(result.current.authState.token).toBe("tok"));
    expect(result.current.authState.authenticated).toBe(false);
    expect(result.current.isBioConnexionActive).toBe(true);
  });

  it("supprime un token expiré", async () => {
    await SecureStore.setItemAsync("jwt_token", "old");
    mock.onPost("/user/verify_token_validity").reply(401, { message: "Expired token" });

    const { result } = await renderAuth();

    await waitFor(() => expect(result.current.authState.authenticated).toBe(false));
    expect(result.current.authState.token).toBeNull();
    expect(await SecureStore.getItemAsync("jwt_token")).toBeNull();
  });
});

describe("AuthProvider - connexion", () => {
  it("stocke la session et authentifie en cas de succès", async () => {
    mock.onPost("/user/login", { email: "a@b.fr", password: "pwd" }).reply(200, {
      userInfo: { _id: "u1", jwt: "jwt-1" },
    });
    const { result } = await renderAuth();

    await act(async () => {
      await result.current.onLogin("a@b.fr", "pwd");
    });

    expect(result.current.authState).toEqual({ token: "jwt-1", authenticated: true });
    expect(await SecureStore.getItemAsync("jwt_token")).toBe("jwt-1");
    expect(await SecureStore.getItemAsync("user_id")).toBe("u1");
    expect(await SecureStore.getItemAsync("email")).toBe("a@b.fr");
  });

  it("renvoie le message de l'API sur un 401", async () => {
    mock.onPost("/user/login").reply(401, { message: "Mot de passe incorrect" });
    const { result } = await renderAuth();

    const response = await result.current.onLogin("a@b.fr", "bad");

    expect(response).toEqual({ error: true, message: "Mot de passe incorrect" });
    expect(result.current.authState.authenticated).not.toBe(true);
  });

  it("signale un compte non vérifié (403 ACCOUNT_NOT_VERIFIED)", async () => {
    mock.onPost("/user/login").reply(403, {
      code: "ACCOUNT_NOT_VERIFIED",
      message: "Vous n'avez pas confirmé votre email.",
    });
    const { result } = await renderAuth();

    await expect(result.current.onLogin("a@b.fr", "pwd")).resolves.toEqual({
      error: true,
      code: "ACCOUNT_NOT_VERIFIED",
      message: "Vous n'avez pas confirmé votre email.",
    });
  });

  it("renvoie une erreur générique pour les autres échecs", async () => {
    mock.onPost("/user/login").networkError();
    const { result } = await renderAuth();

    await expect(result.current.onLogin("a@b.fr", "pwd")).resolves.toEqual({
      error: true,
      message: "Network Error",
    });
  });
});

describe("AuthProvider - déconnexion et biométrie", () => {
  it("vide le stockage à la déconnexion", async () => {
    await SecureStore.setItemAsync("jwt_token", "tok");
    await SecureStore.setItemAsync("active_bio", "true");
    mock.onPost("/user/verify_token_validity").reply(200, {});
    const { result } = await renderAuth();
    await waitFor(() => expect(result.current.isBioConnexionActive).toBe(true));

    await act(() => result.current.onLogout());

    expect(result.current.authState).toEqual({ token: null, authenticated: false });
    expect(result.current.isBioConnexionActive).toBe(false);
    expect(await SecureStore.getItemAsync("jwt_token")).toBeNull();
    expect(await SecureStore.getItemAsync("active_bio")).toBeNull();
  });

  it("active puis désactive la connexion biométrique", async () => {
    const { result } = await renderAuth();

    await act(() => result.current.activeBioConnexion());
    expect(result.current.isBioConnexionActive).toBe(true);
    expect(await SecureStore.getItemAsync("active_bio")).toBe("true");

    await act(() => result.current.desactiveBioConnexion());
    expect(result.current.isBioConnexionActive).toBe(false);
  });

  it("authentifie après une empreinte valide", async () => {
    const { result } = await renderAuth();

    await act(() => result.current.biometricConnexion());

    expect(result.current.authState.authenticated).toBe(true);
    expect(Toast.show).toHaveBeenCalledWith(
      expect.objectContaining({ type: "success", text2: "Connexion réussie" })
    );
  });

  it("n'authentifie pas si la biométrie échoue", async () => {
    jest
      .mocked(LocalAuthentication.authenticateAsync)
      .mockResolvedValueOnce({ success: false, error: "user_cancel" });
    const { result } = await renderAuth();

    await act(() => result.current.biometricConnexion());

    expect(result.current.authState.authenticated).toBeNull();
  });
});

describe("AuthProvider - inscription et vérification", () => {
  it("isEmailExistsInDB renvoie l'existence et l'état de vérification", async () => {
    mock.onPost("/user/isEmailExistsInDB").reply(200, { isExist: true, isVerified: false });
    const { result } = await renderAuth();

    await expect(result.current.isEmailExistsInDB("a@b.fr")).resolves.toEqual({
      data: { isExist: true, isVerified: false },
    });
  });

  it("isEmailExistsInDB signale une réponse invalide ou une erreur", async () => {
    const { result } = await renderAuth();

    mock.onPost("/user/isEmailExistsInDB").replyOnce(200, { foo: "bar" });
    const invalid = await result.current.isEmailExistsInDB("a@b.fr");
    expect(invalid.error).toBe(true);
    expect(invalid.data.isExist).toBe(false);

    mock.onPost("/user/isEmailExistsInDB").replyOnce(500, { message: "KO" });
    await expect(result.current.isEmailExistsInDB("a@b.fr")).resolves.toEqual({
      data: { isExist: false },
      error: true,
      message: "KO",
    });
  });

  it("appelle les bons endpoints pour register, vérification et reset", async () => {
    mock.onPost("/user/register", { email: "a@b.fr", password: "p" }).reply(201, { message: "ok1" });
    mock
      .onPost("/user/register/verification", { email: "a@b.fr", receivedCode: "123456" })
      .reply(200, { message: "ok2" });
    mock.onPost("/user/reset_password", { email: "a@b.fr", password: "p" }).reply(200, { message: "ok3" });
    const { result } = await renderAuth();

    await expect(result.current.onRegister("a@b.fr", "p")).resolves.toEqual({ message: "ok1" });
    await expect(result.current.onVerificationCode("a@b.fr", "123456")).resolves.toEqual({
      message: "ok2",
    });
    await expect(result.current.onResetPassword("a@b.fr", "p")).resolves.toEqual({
      message: "ok3",
    });
  });

  it("reformule les erreurs d'envoi d'email au renvoi du code", async () => {
    const { result } = await renderAuth();

    mock.onPost("/user/resendVerificationCode").replyOnce(503, {
      message: "Service email temporairement indisponible",
    });
    const mailError = await result.current.onResendVerificationCode("a@b.fr");
    expect(mailError).toEqual({
      error: true,
      message: expect.stringMatching(/^Impossible d'envoyer l'email de vérification/),
    });

    mock.onPost("/user/resendVerificationCode").replyOnce(403, { message: "Compte déjà vérifié" });
    await expect(result.current.onResendVerificationCode("a@b.fr")).resolves.toEqual({
      error: true,
      message: "Compte déjà vérifié",
    });
  });
});
