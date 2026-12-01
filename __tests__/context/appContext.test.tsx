import { renderHook, waitFor } from "@testing-library/react-native";
import type { AxiosRequestConfig } from "axios";
import MockAdapter from "axios-mock-adapter";
import * as SecureStore from "expo-secure-store";
import { useContext } from "react";
import { axiosAPI } from "../../config/ApiRequestLayout";
import type { ReactNode } from "react";
import { AppContext, AppProvider } from "../../context/appContext";
import { AuthContext } from "../../context/authContext";
import { createAuthValue } from "../test-utils/auth";
import type { IdentificationType } from "../../types/identificationType";
import type { SecureTextType } from "../../types/secureTextType";

const mock = new MockAdapter(axiosAPI);

const identification = {
  name: "github",
  url: "github.com",
  username: "moi",
  password: "secret",
} as IdentificationType;
const note = { title: "Wifi", text: "code" } as SecureTextType;

const AUTH_MISSING = { error: true, message: "Clé d'authentification non trouvée." };

const renderApp = async () =>
  renderHook(() => useContext(AppContext), { wrapper: AppProvider });

/** Vérifie que l'appel porte le bon token, puis renvoie `body`. */
const withAuth =
  (body: unknown) =>
  (config: AxiosRequestConfig): [number, unknown] =>
    config.headers?.Authorization === "Bearer tok"
      ? [200, body]
      : [401, { message: "no auth" }];

afterEach(() => mock.reset());

describe("AppProvider sans session", () => {
  it.each([
    ["onGetAllIdentifications", []],
    ["onCreateIdentification", [identification]],
    ["onSearchItems", ["git"]],
    ["onUpdateIdentification", ["1", identification]],
    ["onDeleteIdentification", ["1"]],
    ["onGetAllSecureText", []],
    ["onCreateSecureText", [note]],
    ["onSearchSecureText", ["wif"]],
    ["onUpdateSecureText", ["1", note]],
    ["onDeleteSecureText", ["1"]],
    ["onUpdateUser", [{ oldPassword: "a", newPassword: "b" }]],
  ] as const)("%s renvoie une erreur si aucun token n'est stocké", async (name, args) => {
    const { result } = await renderApp();
    const fn = result.current[name] as (...a: unknown[]) => Promise<unknown>;
    await expect(fn(...args)).resolves.toEqual(AUTH_MISSING);
    expect(mock.history.get.length + mock.history.post.length).toBe(0);
  });
});

describe("AppProvider avec session", () => {
  beforeEach(async () => {
    await SecureStore.setItemAsync("jwt_token", "tok");
    await SecureStore.setItemAsync("user_id", "u1");
    await SecureStore.setItemAsync("email", "a@b.fr");
  });

  it("expose l'email de l'utilisateur", async () => {
    const { result } = await renderApp();
    await waitFor(() => expect(result.current.userEmail).toBe("a@b.fr"));
  });

  it("CRUD des identifiants", async () => {
    mock.onGet("/identification/get-all").reply(withAuth([identification]));
    mock.onPost("/identification/create", identification).reply(withAuth({ message: "créé" }));
    mock.onGet("/identification/search/git").reply(withAuth([identification]));
    mock.onPatch("/identification/update/42", identification).reply(withAuth({ message: "maj" }));
    mock.onDelete("/identification/delete/42").reply(withAuth({ message: "supprimé" }));
    const { result } = await renderApp();

    await expect(result.current.onGetAllIdentifications()).resolves.toEqual([identification]);
    await expect(result.current.onCreateIdentification(identification)).resolves.toEqual({
      message: "créé",
    });
    await expect(result.current.onSearchItems("git")).resolves.toEqual([identification]);
    await expect(result.current.onUpdateIdentification("42", identification)).resolves.toEqual({
      message: "maj",
    });
    await expect(result.current.onDeleteIdentification("42")).resolves.toEqual({
      message: "supprimé",
    });
  });

  it("CRUD des notes sécurisées", async () => {
    mock.onGet("/securetext/get-all").reply(withAuth([note]));
    mock.onPost("/securetext/create", note).reply(withAuth({ message: "créé" }));
    mock.onGet("/securetext/search/wif").reply(withAuth([note]));
    mock.onPatch("/securetext/update/7", note).reply(withAuth({ message: "maj" }));
    mock.onDelete("/securetext/delete/7").reply(withAuth({ message: "supprimé" }));
    const { result } = await renderApp();

    await expect(result.current.onGetAllSecureText()).resolves.toEqual([note]);
    await expect(result.current.onCreateSecureText(note)).resolves.toEqual({ message: "créé" });
    await expect(result.current.onSearchSecureText("wif")).resolves.toEqual([note]);
    await expect(result.current.onUpdateSecureText("7", note)).resolves.toEqual({
      message: "maj",
    });
    await expect(result.current.onDeleteSecureText("7")).resolves.toEqual({
      message: "supprimé",
    });
  });

  it("encode le terme de recherche dans l'URL", async () => {
    mock.onGet("/identification/search/a%2Fb%3Fc%23d").reply(withAuth([identification]));
    mock.onGet("/securetext/search/wifi%20maison").reply(withAuth([note]));
    const { result } = await renderApp();

    await expect(result.current.onSearchItems("a/b?c#d")).resolves.toEqual([identification]);
    await expect(result.current.onSearchSecureText("wifi maison")).resolves.toEqual([note]);
  });

  it("enregistre le nouveau jeton renvoyé après un changement de mot de passe", async () => {
    mock.onPatch("/user/update/u1").reply(withAuth({ message: "ok", jwt: "jwt-nouveau" }));
    const auth = createAuthValue();
    const { result } = await renderHook(() => useContext(AppContext), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <AuthContext.Provider value={auth}>
          <AppProvider>{children}</AppProvider>
        </AuthContext.Provider>
      ),
    });

    await result.current.onUpdateUser({ oldPassword: "old", newPassword: "new" });

    expect(auth.onTokenRefreshed).toHaveBeenCalledWith("jwt-nouveau");
  });

  it("met à jour le mot de passe de l'utilisateur courant", async () => {
    mock
      .onPatch("/user/update/u1", { oldPassword: "old", newPassword: "new" })
      .reply(withAuth({ message: "ok" }));
    const { result } = await renderApp();

    await expect(
      result.current.onUpdateUser({ oldPassword: "old", newPassword: "new" })
    ).resolves.toEqual({ message: "ok" });
  });

  it("transforme les erreurs de l'API en { error, message }", async () => {
    mock.onGet("/identification/get-all").reply(500, { message: "Erreur serveur" });
    mock.onDelete("/securetext/delete/7").reply(404, { message: "Introuvable" });
    const { result } = await renderApp();

    await expect(result.current.onGetAllIdentifications()).resolves.toEqual({
      error: true,
      message: "Erreur serveur",
    });
    await expect(result.current.onDeleteSecureText("7")).resolves.toEqual({
      error: true,
      message: "Introuvable",
    });
  });
});
