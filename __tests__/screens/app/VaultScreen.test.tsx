import { screen, userEvent, waitFor } from "@testing-library/react-native";
import * as Clipboard from "expo-clipboard";
import VaultScreen from "../../../screens/vault/VaultScreen";
import { createApi, createStackNavigation, renderApp } from "../../test-utils/vault";

jest.mock("@react-navigation/native", () => ({
  ...jest.requireActual("@react-navigation/native"),
  useNavigation: () => ({ goBack: jest.fn() }),
}));
jest.mock("expo-clipboard", () => ({
  setStringAsync: jest.fn(async () => true),
  getStringAsync: jest.fn(async () => ""),
}));

 
const props = (navigation: ReturnType<typeof createStackNavigation>) => ({ navigation, route: { key: "v", name: "VaultHome" } }) as any;

const setup = async (api = createApi()) => {
  const navigation = createStackNavigation();
  const utils = await renderApp(<VaultScreen {...props(navigation)} />, { api });
  await screen.findByText("Github");
  return { ...utils, navigation, user: userEvent.setup() };
};

describe("VaultScreen", () => {
  it("liste identifiants et notes, favoris en premier", async () => {
    await setup();
    const titles = screen.getAllByText(/^(Github|Netflix|Amazon|Wifi maison)$/).map((n) => n.props.children);
    expect(titles).toEqual(["Github", "Amazon", "Netflix", "Wifi maison"]);
    expect(screen.getByRole("button", { name: "Tout · 4" })).toBeSelected();
    expect(screen.getByRole("button", { name: "Favoris · 1" })).toBeOnTheScreen();
  });

  it("filtre par catégorie", async () => {
    const { user } = await setup();
    await user.press(screen.getByRole("button", { name: "Notes · 1" }));
    expect(screen.getByText("Wifi maison")).toBeOnTheScreen();
    expect(screen.queryByText("Github")).toBeNull();
  });

  it("cherche localement sans appeler l'API", async () => {
    const { user, api } = await setup();
    await user.type(screen.getByLabelText("Rechercher"), "netf");
    expect(screen.getByText("Netflix")).toBeOnTheScreen();
    expect(screen.queryByText("Github")).toBeNull();
    expect(api.onSearchItems).not.toHaveBeenCalled();

    await user.clear(screen.getByLabelText("Rechercher"));
    await user.type(screen.getByLabelText("Rechercher"), "zzz");
    expect(screen.getByText("Aucun résultat")).toBeOnTheScreen();
  });

  it("copie un mot de passe en un tap", async () => {
    const { user } = await setup();
    await user.press(screen.getByRole("button", { name: "Copier le mot de passe de Netflix" }));
    expect(Clipboard.setStringAsync).toHaveBeenCalledWith("123456");
  });

  it("ouvre la fiche d'un élément", async () => {
    const { user, navigation } = await setup();
    await user.press(screen.getByTestId("vault-item-note-n1"));
    expect(navigation.navigate).toHaveBeenCalledWith("ItemDetail", { kind: "note", id: "n1" });
  });

  it("propose d'ajouter un identifiant ou une note", async () => {
    const { user, navigation } = await setup();
    await user.press(screen.getByRole("button", { name: "Ajouter un élément" }));
    await user.press(await screen.findByRole("button", { name: "Note sécurisée, Code wifi, carte, texte libre" }));
    expect(navigation.navigate).toHaveBeenCalledWith("EditNote");
  });

  it("invite à ajouter un premier identifiant quand le coffre est vide", async () => {
    const navigation = createStackNavigation();
    await renderApp(<VaultScreen {...props(navigation)} />, {
      api: createApi({ onGetAllIdentifications: jest.fn(async () => []), onGetAllSecureText: jest.fn(async () => []) }),
    });
    expect(await screen.findByText("Ajoutez votre premier identifiant")).toBeOnTheScreen();
    await userEvent.setup().press(screen.getByRole("button", { name: "Ajouter un identifiant" }));
    expect(navigation.navigate).toHaveBeenCalledWith("EditLogin");
  });

  it("affiche l'erreur de chargement et permet de réessayer", async () => {
    const api = createApi({ onGetAllIdentifications: jest.fn(async () => ({ error: true as const, message: "Hors ligne" })) });
    await renderApp(<VaultScreen {...props(createStackNavigation())} />, { api });
    expect(await screen.findByText("Impossible de charger le coffre")).toBeOnTheScreen();
    await userEvent.setup().press(screen.getByRole("button", { name: "Réessayer" }));
    await waitFor(() => expect(api.onGetAllIdentifications).toHaveBeenCalledTimes(2));
    expect(screen.getByText("Hors ligne")).toBeOnTheScreen();
  });
});

describe("VaultScreen - actions de glissement", () => {
  it("ajoute aux favoris et supprime après confirmation", async () => {
    const { Alert } = jest.requireActual("react-native");
    const alert = jest.spyOn(Alert, "alert");
    const { user, api } = await setup();

    await user.press(screen.getAllByRole("button", { name: "Ajouter aux favoris" })[0]);
    expect(api.onUpdateIdentification).toHaveBeenCalledWith("l3", { favorite: true });

    await user.press(screen.getAllByRole("button", { name: "Supprimer" })[0]);
    const buttons = (alert.mock.calls[0] as unknown[])[2] as { text: string; onPress?: () => Promise<void> }[];
    await buttons.find((b) => b.text === "Supprimer")!.onPress!();
    await waitFor(() => expect(api.onDeleteIdentification).toHaveBeenCalled());
  });
});
