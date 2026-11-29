import { act, screen, userEvent } from "@testing-library/react-native";
import * as Clipboard from "expo-clipboard";
import { Alert } from "react-native";
import ItemDetailScreen from "../../../screens/vault/ItemDetailScreen";
import { createApi, createStackNavigation, renderApp } from "../../test-utils/vault";

jest.mock("@react-navigation/native", () => ({
  ...jest.requireActual("@react-navigation/native"),
  useNavigation: () => ({ goBack: jest.fn() }),
}));
jest.mock("expo-clipboard", () => ({
  setStringAsync: jest.fn(async () => true),
  getStringAsync: jest.fn(async () => ""),
}));

const setup = async (kind: "login" | "note", id: string, api = createApi()) => {
  const navigation = createStackNavigation();
   
  const route = { key: "d", name: "ItemDetail", params: { kind, id } } as any;
   
  const utils = await renderApp(<ItemDetailScreen navigation={navigation as any} route={route} />, { api });
  return { ...utils, navigation, user: userEvent.setup() };
};

afterEach(() => jest.useRealTimers());

describe("ItemDetailScreen - identifiant", () => {
  it("masque le mot de passe puis le révèle et le copie", async () => {
    const { user } = await setup("login", "l2");
    await screen.findByText("famille");
    expect(screen.getByLabelText("Mot de passe masqué")).toBeOnTheScreen();

    await user.press(screen.getByRole("button", { name: "Afficher le mot de passe" }));
    expect(screen.getByLabelText("123456")).toBeOnTheScreen();
    expect(screen.getByText("Très faible")).toBeOnTheScreen();

    await user.press(screen.getByRole("button", { name: "Copier le mot de passe" }));
    expect(Clipboard.setStringAsync).toHaveBeenCalledWith("123456");
  });

  it("affiche le code 2FA généré à partir de la clé TOTP", async () => {
    jest.useFakeTimers({ now: 59_000 });
    await setup("login", "l1");
    // RFC 6238 : t = 59 s -> 94287082, soit 287082 sur 6 chiffres.
    expect(await screen.findByText("287 082")).toBeOnTheScreen();
    expect(screen.getByText("1 s")).toBeOnTheScreen();
  });

  it("bascule le favori", async () => {
    const api = createApi();
    const { user } = await setup("login", "l2", api);
    await screen.findByText("famille");
    await user.press(screen.getByRole("button", { name: "Ajouter aux favoris" }));
    expect(api.onUpdateIdentification).toHaveBeenCalledWith("l2", { favorite: true });
    expect(await screen.findByRole("button", { name: "Retirer des favoris" })).toBeOnTheScreen();
  });

  it("ouvre l'édition", async () => {
    const { user, navigation } = await setup("login", "l2");
    await screen.findByText("famille");
    await user.press(screen.getByRole("button", { name: "Modifier" }));
    expect(navigation.navigate).toHaveBeenCalledWith("EditLogin", { id: "l2" });
  });

  it("supprime après confirmation puis revient en arrière", async () => {
    const api = createApi();
    const alert = jest.spyOn(Alert, "alert");
    const { user, navigation } = await setup("login", "l2", api);
    await screen.findByText("famille");

    await user.press(screen.getByRole("button", { name: "Supprimer" }));
    const buttons = alert.mock.calls[0][2]!;
    await act(async () => buttons.find((b) => b.text === "Supprimer")!.onPress!());

    expect(api.onDeleteIdentification).toHaveBeenCalledWith("l2");
    expect(navigation.goBack).toHaveBeenCalled();
  });
});

describe("ItemDetailScreen - note et cas limites", () => {
  it("affiche le contenu d'une note", async () => {
    await setup("note", "n1");
    expect(await screen.findByText("code-wifi")).toBeOnTheScreen();
    expect(screen.getByText("Note sécurisée")).toBeOnTheScreen();
  });

  it("indique un élément introuvable", async () => {
    await setup("login", "inconnu");
    expect(await screen.findByText("Élément introuvable")).toBeOnTheScreen();
  });
});
