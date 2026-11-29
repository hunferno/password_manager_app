import { act, render, screen, userEvent } from "@testing-library/react-native";
import * as SecureStore from "expo-secure-store";
import { StrengthMeter } from "../../../components/ui";
import i18n from "../../../i18n";
import { LanguageProvider } from "../../../i18n/LanguageProvider";
import HealthScreen from "../../../screens/health/HealthScreen";
import SettingsScreen from "../../../screens/settings/SettingsScreen";
import VaultScreen from "../../../screens/vault/VaultScreen";
import { createAuthValue } from "../../test-utils/auth";
import { createApi, createStackNavigation, LOGINS, renderApp } from "../../test-utils/vault";

jest.mock("@react-navigation/native", () => ({
  ...jest.requireActual("@react-navigation/native"),
  useNavigation: () => ({ goBack: jest.fn(), navigate: jest.fn() }),
}));

const asProps = (name: string) =>
  ({ navigation: createStackNavigation(), route: { key: name, name } }) as any;

afterEach(() => jest.clearAllMocks());

describe("VaultScreen en anglais", () => {
  it("affiche le titre et les filtres en anglais", async () => {
    await act(() => i18n.changeLanguage("en"));
    await renderApp(<VaultScreen {...asProps("VaultHome")} />);
    await screen.findByText("Github");

    expect(screen.getByText("Vault")).toBeOnTheScreen();
    expect(screen.getByLabelText("Search")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "All · 4" })).toBeSelected();
    expect(screen.getByRole("button", { name: "Logins · 3" })).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Favorites · 1" })).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Copy the password for Netflix" })).toBeOnTheScreen();
    expect(screen.queryByText("Coffre")).toBeNull();
  });
});

describe("SettingsScreen : sélecteur de langue", () => {
  it("passe en anglais et mémorise le choix", async () => {
    const auth = createAuthValue({ authState: { token: "t", authenticated: true } });
    await renderApp(
      <LanguageProvider>
        <SettingsScreen {...asProps("SettingsHome")} />
      </LanguageProvider>,
      { auth }
    );
    expect(await screen.findByText("Réglages")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Langue automatique" })).toBeSelected();

    await userEvent.setup().press(screen.getByRole("button", { name: "English" }));

    expect(await screen.findByText("Settings")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Sign out" })).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "English" })).toBeSelected();
    // Les noms de langues restent dans leur propre langue.
    expect(screen.getByRole("button", { name: "Français" })).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Español" })).toBeOnTheScreen();
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith("language_preference", "en");
    expect(await SecureStore.getItemAsync("language_preference")).toBe("en");
  });
});

describe("StrengthMeter en espagnol", () => {
  it("affiche le niveau traduit", async () => {
    await act(() => i18n.changeLanguage("es"));
    await render(<StrengthMeter password="123456" />);
    expect(screen.getByText("Muy débil")).toBeOnTheScreen();
    expect(screen.getByLabelText("Seguridad: Muy débil")).toBeOnTheScreen();
  });

  it("annonce l'absence de mot de passe", async () => {
    await act(() => i18n.changeLanguage("es"));
    await render(<StrengthMeter password="" />);
    expect(screen.getByLabelText("Seguridad: sin contraseña")).toBeOnTheScreen();
  });
});

describe("HealthScreen : pluriel", () => {
  const api = () =>
    createApi({
      onGetAllIdentifications: jest.fn(async () => [
        ...LOGINS,
        { _id: "l4", name: "Spotify", url: "spotify.com", username: "moi", password: "123456", category: "", twoFACode: "", favorite: false },
      ]),
    });
  const twoLogins = () =>
    createApi({ onGetAllIdentifications: jest.fn(async () => LOGINS.filter((l) => l._id !== "l1")) });

  it("accorde au singulier en français", async () => {
    await renderApp(<HealthScreen />, { api: twoLogins() });
    expect(await screen.findAllByText("Même mot de passe que 1 autre")).toHaveLength(2);
  });

  it("accorde au pluriel en français", async () => {
    await renderApp(<HealthScreen />, { api: api() });
    expect(await screen.findAllByText("Même mot de passe que 2 autres")).toHaveLength(3);
  });

  it("accorde au singulier et au pluriel en anglais", async () => {
    await act(() => i18n.changeLanguage("en"));
    const { unmount } = await renderApp(<HealthScreen />, { api: twoLogins() });
    expect(await screen.findAllByText("Same password as 1 other")).toHaveLength(2);
    await unmount();
    await renderApp(<HealthScreen />, { api: api() });
    expect(await screen.findAllByText("Same password as 2 others")).toHaveLength(3);
    expect(screen.getByText("Reused passwords")).toBeOnTheScreen();
  });
});
