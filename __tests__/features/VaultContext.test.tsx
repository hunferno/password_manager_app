import { act, renderHook, waitFor } from "@testing-library/react-native";
import type { ReactNode } from "react";
import { AppContext } from "../../context/appContext";
import { useVault, VaultProvider } from "../../features/vault/VaultContext";

type Api = React.ContextType<typeof AppContext>;

const createApi = (overrides: Partial<Api> = {}): Api =>
  ({
    userEmail: "a@b.fr",
    onGetAllIdentifications: jest.fn(async () => [
      { _id: "l1", name: "github", url: "github.com", username: "moi", password: "p", category: "", twoFACode: "", favorite: false },
    ]),
    onGetAllSecureText: jest.fn(async () => [{ _id: "n1", title: "Wifi", text: "code", favorite: true }]),
    onCreateIdentification: jest.fn(async () => ({ message: "ok" })),
    onUpdateIdentification: jest.fn(async () => ({ message: "ok" })),
    onDeleteIdentification: jest.fn(async () => ({ message: "ok" })),
    onCreateSecureText: jest.fn(async () => ({ message: "ok" })),
    onUpdateSecureText: jest.fn(async () => ({ message: "ok" })),
    onDeleteSecureText: jest.fn(async () => ({ message: "ok" })),
    onSearchItems: jest.fn(),
    onSearchSecureText: jest.fn(),
    onUpdateUser: jest.fn(),
    ...overrides,
  }) as Api;

const setup = async (api: Api) => {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <AppContext.Provider value={api}>
      <VaultProvider>{children}</VaultProvider>
    </AppContext.Provider>
  );
  const utils = await renderHook(() => useVault(), { wrapper });
  await waitFor(() => expect(utils.result.current.loading).toBe(false));
  return utils;
};

describe("VaultProvider", () => {
  it("charge identifiants et notes, favoris en premier", async () => {
    const { result } = await setup(createApi());
    expect(result.current.items.map((i) => `${i.kind}:${i.id}`)).toEqual(["note:n1", "login:l1"]);
    expect(result.current.error).toBeNull();
    expect(result.current.getItem("login", "l1")).toMatchObject({ name: "github" });
  });

  it("expose l'erreur de chargement", async () => {
    const { result } = await setup(
      createApi({ onGetAllSecureText: jest.fn(async () => ({ error: true as const, message: "Serveur indisponible" })) })
    );
    expect(result.current.error).toBe("Serveur indisponible");
    expect(result.current.items).toEqual([]);
  });

  it("crée puis modifie un identifiant et recharge le coffre", async () => {
    const api = createApi();
    const { result } = await setup(api);
    const input = { name: "Netflix", url: "netflix.com", username: "moi", password: "pwd", twoFACode: "" };

    await act(async () => {
      expect(await result.current.saveLogin(input)).toEqual({ ok: true });
    });
    expect(api.onCreateIdentification).toHaveBeenCalledWith({ ...input, category: "Identification" });

    await act(async () => {
      await result.current.saveLogin(input, "l1");
    });
    expect(api.onUpdateIdentification).toHaveBeenCalledWith("l1", { ...input, category: "Identification" });
    expect(api.onGetAllIdentifications).toHaveBeenCalledTimes(3);
  });

  it("renvoie le message d'erreur de l'API à l'enregistrement", async () => {
    const { result } = await setup(
      createApi({ onCreateSecureText: jest.fn(async () => ({ error: true as const, message: "Titre requis" })) })
    );
    await expect(result.current.saveNote({ title: "", text: "" })).resolves.toEqual({ ok: false, message: "Titre requis" });
  });

  it("bascule un favori de façon optimiste et annule si l'API refuse", async () => {
    let reject = false;
    const api = createApi({
      onUpdateIdentification: jest.fn(async () => (reject ? { error: true as const, message: "KO" } : { message: "ok" })),
    });
    const { result } = await setup(api);
    const loginItem = result.current.getItem("login", "l1")!;

    await act(async () => {
      await result.current.toggleFavorite(loginItem);
    });
    expect(api.onUpdateIdentification).toHaveBeenCalledWith("l1", { favorite: true });
    expect(result.current.getItem("login", "l1")?.favorite).toBe(true);

    reject = true;
    await act(async () => {
      await result.current.toggleFavorite(result.current.getItem("login", "l1")!);
    });
    expect(result.current.getItem("login", "l1")?.favorite).toBe(true);
  });

  it("supprime un élément localement après succès", async () => {
    const api = createApi();
    const { result } = await setup(api);

    await act(async () => {
      await result.current.deleteItem(result.current.getItem("note", "n1")!);
    });

    expect(api.onDeleteSecureText).toHaveBeenCalledWith("n1");
    expect(result.current.getItem("note", "n1")).toBeUndefined();
  });

  it("refuse d'être utilisé hors du provider", async () => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    await expect(renderHook(() => useVault())).rejects.toThrow(/VaultProvider/);
  });
});
