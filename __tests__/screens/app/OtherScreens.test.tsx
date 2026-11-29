import { act, fireEvent, screen, userEvent, waitFor } from "@testing-library/react-native";
import * as Clipboard from "expo-clipboard";
import * as LocalAuthentication from "expo-local-authentication";
import { Alert } from "react-native";
import GeneratorScreen from "../../../screens/generator/GeneratorScreen";
import HealthScreen from "../../../screens/health/HealthScreen";
import ChangePasswordScreen from "../../../screens/settings/ChangePasswordScreen";
import SettingsScreen from "../../../screens/settings/SettingsScreen";
import EditLoginScreen from "../../../screens/vault/EditLoginScreen";
import EditNoteScreen from "../../../screens/vault/EditNoteScreen";
import { createAuthValue } from "../../test-utils/auth";
import { createApi, createStackNavigation, renderApp } from "../../test-utils/vault";

const mockTabNavigate = jest.fn();
jest.mock("@react-navigation/native", () => ({
  ...jest.requireActual("@react-navigation/native"),
  useNavigation: () => ({ goBack: jest.fn(), navigate: mockTabNavigate }),
}));
jest.mock("expo-clipboard", () => ({
  setStringAsync: jest.fn(async () => true),
  getStringAsync: jest.fn(async () => ""),
}));

 
const asProps = (navigation: unknown, name: string, params?: object) => ({ navigation, route: { key: name, name, params } }) as any;

afterEach(() => jest.clearAllMocks());

describe("GeneratorScreen", () => {
  it("génère un mot de passe de 20 caractères et le copie", async () => {
    await renderApp(<GeneratorScreen />);
    const user = userEvent.setup();
    await user.press(screen.getByRole("button", { name: "Copier" }));
    const copied = jest.mocked(Clipboard.setStringAsync).mock.calls[0][0] as string;
    expect(copied).toHaveLength(20);
    expect(copied).toMatch(/[0-9]/);
  });

  it("génère une phrase de passe en mode phrase", async () => {
    await renderApp(<GeneratorScreen />);
    const user = userEvent.setup();
    await user.press(screen.getByRole("button", { name: "Phrase de passe" }));
    await user.press(screen.getByRole("button", { name: "Copier" }));
    const copied = jest.mocked(Clipboard.setStringAsync).mock.calls[0][0] as string;
    expect(copied.split("-")).toHaveLength(5);
  });

  it("empêche de désactiver le dernier jeu de caractères", async () => {
    await renderApp(<GeneratorScreen />);
    await fireEvent(screen.getByLabelText("Chiffres (123)"), "valueChange", false);
    await fireEvent(screen.getByLabelText("Symboles (@#$)"), "valueChange", false);
    expect(screen.getByLabelText("Lettres (Aa)")).toBeDisabled();
  });
});

describe("HealthScreen", () => {
  it("calcule le score et liste les mots de passe faibles et réutilisés", async () => {
    await renderApp(<HealthScreen />);
    expect(await screen.findByLabelText("Score de sécurité 33 sur 100")).toBeOnTheScreen();
    expect(screen.getByText("Mots de passe réutilisés")).toBeOnTheScreen();
    expect(screen.getByText("Mots de passe faibles")).toBeOnTheScreen();

    await userEvent.setup().press(screen.getAllByRole("button", { name: /^Netflix/ })[0]);
    expect(mockTabNavigate).toHaveBeenCalledWith("VaultTab", { screen: "ItemDetail", params: { kind: "login", id: "l2" }, initial: false });
  });

  it("invite à ajouter des identifiants quand il n'y en a aucun", async () => {
    await renderApp(<HealthScreen />, { api: createApi({ onGetAllIdentifications: jest.fn(async () => []) }) });
    expect(await screen.findByText("Rien à analyser pour l'instant")).toBeOnTheScreen();
  });
});

describe("EditLoginScreen", () => {
  it("valide puis crée un identifiant", async () => {
    const navigation = createStackNavigation();
    const { api } = await renderApp(<EditLoginScreen {...asProps(navigation, "EditLogin")} />);
    const user = userEvent.setup();

    await user.press(screen.getByRole("button", { name: "Ajouter" }));
    expect(await screen.findByText("Veuillez renseigner le site web.")).toBeOnTheScreen();

    await user.type(screen.getByLabelText("Nom"), "Spotify");
    await user.type(screen.getByLabelText("Site web"), "spotify.com");
    await user.type(screen.getByLabelText("Identifiant ou email"), "moi");
    await user.press(screen.getByRole("button", { name: "Générer un mot de passe" }));
    await user.press(screen.getByRole("button", { name: "Ajouter" }));

    await waitFor(() => expect(api.onCreateIdentification).toHaveBeenCalled());
    const payload = jest.mocked(api.onCreateIdentification).mock.calls[0][0];
    expect(payload).toMatchObject({ name: "Spotify", url: "spotify.com", username: "moi", twoFACode: "" });
    expect(payload.password).toHaveLength(20);
    expect(navigation.goBack).toHaveBeenCalled();
  });

  it("pré-remplit et met à jour un identifiant existant", async () => {
    const navigation = createStackNavigation();
    const { api } = await renderApp(<EditLoginScreen {...asProps(navigation, "EditLogin", { id: "l2" })} />);
    await waitFor(() => expect(screen.getByLabelText("Nom")).toHaveDisplayValue("Netflix"));

    await userEvent.setup().press(screen.getByRole("button", { name: "Enregistrer" }));
    await waitFor(() => expect(api.onUpdateIdentification).toHaveBeenCalledWith("l2", expect.objectContaining({ name: "Netflix" })));
  });
});

describe("EditNoteScreen", () => {
  it("crée une note et affiche l'erreur de l'API", async () => {
    const navigation = createStackNavigation();
    const api = createApi({ onCreateSecureText: jest.fn(async () => ({ error: true as const, message: "Serveur KO" })) });
    await renderApp(<EditNoteScreen {...asProps(navigation, "EditNote")} />, { api });
    const user = userEvent.setup();

    await user.type(screen.getByLabelText("Titre"), "Code alarme");
    await user.type(screen.getByLabelText("Contenu"), "1234");
    await user.press(screen.getByRole("button", { name: "Ajouter" }));

    expect(await screen.findByText("Serveur KO")).toBeOnTheScreen();
    expect(api.onCreateSecureText).toHaveBeenCalledWith({ title: "Code alarme", text: "1234" });
    expect(navigation.goBack).not.toHaveBeenCalled();
  });
});

describe("SettingsScreen", () => {
  const setup = async (authOverrides = {}) => {
    const navigation = createStackNavigation();
    const auth = createAuthValue({ authState: { token: "t", authenticated: true }, ...authOverrides });
    const utils = await renderApp(<SettingsScreen {...asProps(navigation, "SettingsHome")} />, { auth });
    return { ...utils, navigation, user: userEvent.setup() };
  };

  it("affiche le compte et ouvre le changement de mot de passe", async () => {
    const { user, navigation } = await setup();
    expect(await screen.findByText("a@b.fr")).toBeOnTheScreen();
    await user.press(screen.getByRole("button", { name: "Changer le mot de passe maître" }));
    expect(navigation.navigate).toHaveBeenCalledWith("ChangePassword");
  });

  it("active la biométrie après confirmation de l'empreinte", async () => {
    const { auth } = await setup();
    await fireEvent(screen.getByLabelText("Déverrouillage biométrique"), "valueChange", true);
    expect(LocalAuthentication.authenticateAsync).toHaveBeenCalled();
    expect(auth.activeBioConnexion).toHaveBeenCalled();
  });

  it("change le délai de verrouillage et le thème", async () => {
    const { user } = await setup();
    await user.press(screen.getByRole("button", { name: "15 min" }));
    expect(screen.getByRole("button", { name: "15 min" })).toBeSelected();
    expect(screen.getByRole("button", { name: "Auto" })).toBeOnTheScreen();
  });

  it("demande confirmation avant de se déconnecter", async () => {
    const alert = jest.spyOn(Alert, "alert");
    const { user, auth } = await setup();
    await user.press(screen.getByRole("button", { name: "Se déconnecter" }));
    const buttons = alert.mock.calls[0][2]!;
    await act(async () => buttons.find((b) => b.text === "Se déconnecter")!.onPress!());
    expect(auth.onLogout).toHaveBeenCalled();
  });
});

describe("ChangePasswordScreen", () => {
  it("met à jour le mot de passe maître", async () => {
    const navigation = createStackNavigation();
    const { api } = await renderApp(<ChangePasswordScreen {...asProps(navigation, "ChangePassword")} />);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText("Mot de passe actuel"), "ancien1!");
    await user.type(screen.getByLabelText("Nouveau mot de passe"), "Secret12!");
    await user.type(screen.getByLabelText("Confirmer le nouveau mot de passe"), "Secret12!");
    await user.press(screen.getByRole("button", { name: "Modifier le mot de passe" }));
    await waitFor(() => expect(api.onUpdateUser).toHaveBeenCalledWith({ oldPassword: "ancien1!", newPassword: "Secret12!" }));
    expect(navigation.goBack).toHaveBeenCalled();
  });
});
