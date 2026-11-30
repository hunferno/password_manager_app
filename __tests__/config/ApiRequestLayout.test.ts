import MockAdapter from "axios-mock-adapter";
import {
  ApiRequestError,
  axiosAPI,
  axiosDeleteAPI,
  axiosGetAPI,
  axiosPatchAPI,
  axiosPostAPI,
} from "../../config/ApiRequestLayout";

const mock = new MockAdapter(axiosAPI);

afterEach(() => mock.reset());
afterAll(() => mock.restore());

describe("ApiRequestLayout", () => {
  it("utilise EXPO_PUBLIC_API_URL comme baseURL", () => {
    expect(axiosAPI.defaults.baseURL).toBe("https://api.test.local/api");
  });

  it("GET renvoie les données et ajoute le header Bearer si un token est fourni", async () => {
    mock.onGet("/items").reply((config) => [
      200,
      { auth: config.headers?.Authorization ?? null },
    ]);

    await expect(axiosGetAPI("/items", "tok")).resolves.toEqual({ auth: "Bearer tok" });
    await expect(axiosGetAPI("/items")).resolves.toEqual({ auth: null });
  });

  it("POST, PATCH et DELETE envoient le corps et renvoient les données", async () => {
    mock.onPost("/create", { a: 1 }).reply(201, { ok: "post" });
    mock.onPatch("/update/1", { b: 2 }).reply(200, { ok: "patch" });
    mock.onDelete("/delete/1").reply(200, { ok: "delete" });

    await expect(axiosPostAPI("/create", { a: 1 }, "t")).resolves.toEqual({ ok: "post" });
    await expect(axiosPatchAPI("/update/1", { b: 2 }, "t")).resolves.toEqual({ ok: "patch" });
    await expect(axiosDeleteAPI("/delete/1", "t")).resolves.toEqual({ ok: "delete" });
  });

  it("remonte le message d'erreur renvoyé par l'API", async () => {
    mock.onPost("/login").reply(401, { message: "Mot de passe incorrect" });
    await expect(axiosPostAPI("/login", {})).rejects.toThrow("Mot de passe incorrect");
  });

  it("traduit le code d'erreur et indique les essais restants", async () => {
    mock.onPost("/user/register/verification").reply(400, { code: "OTP_INVALID", message: "Code faux", attemptsRemaining: 2 });
    const error = (await axiosPostAPI("/user/register/verification", {}).catch((e: unknown) => e)) as ApiRequestError;
    expect(error).toBeInstanceOf(ApiRequestError);
    expect(error).toMatchObject({ code: "OTP_INVALID", status: 400, attemptsRemaining: 2 });
    expect(error.message).toBe("Code incorrect. 2 essais restants");
  });

  it("se rabat sur le message d'axios quand l'API ne renvoie pas de message", async () => {
    mock.onGet("/boom").reply(500);
    await expect(axiosGetAPI("/boom")).rejects.toThrow(/500/);
  });

  it("gère les erreurs réseau", async () => {
    mock.onDelete("/x").networkError();
    await expect(axiosDeleteAPI("/x")).rejects.toThrow("Network Error");
  });
});
