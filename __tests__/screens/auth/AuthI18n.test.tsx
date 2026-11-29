import { act, render, screen, userEvent } from "@testing-library/react-native";
import { AuthContext } from "../../../context/authContext";
import i18n from "../../../i18n";
import LoginScreen from "../../../screens/auth/LoginScreen";
import RegisterScreen from "../../../screens/auth/RegisterScreen";
import { createAuthValue, createNavigation } from "../../test-utils/auth";

const renderScreen = async (ui: React.ReactElement, auth = createAuthValue()) => {
  await render(<AuthContext.Provider value={auth}>{ui}</AuthContext.Provider>);
  return { auth, user: userEvent.setup() };
};

const navigation = () => ({ ...createNavigation(), canGoBack: jest.fn(() => true) });

afterEach(async () => {
  await act(() => i18n.changeLanguage("fr"));
});

describe("écrans d'authentification traduits", () => {
  it("affiche LoginScreen en anglais, erreurs de validation comprises", async () => {
    await act(() => i18n.changeLanguage("en"));
    const { user } = await renderScreen(
      <LoginScreen navigation={navigation()} route={{ key: "Login", name: "Login" } as any} />
    );

    expect(screen.getByRole("header", { name: "Sign in" })).toBeOnTheScreen();
    expect(screen.getByText("Enter your email to access your vault.")).toBeOnTheScreen();
    expect(screen.getByLabelText("Email")).toBeOnTheScreen();
    expect(screen.getByPlaceholderText("you@example.com")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Back" })).toBeOnTheScreen();
    expect(screen.getByText("Don't have an account?")).toBeOnTheScreen();
    expect(screen.getByText("Forgot password?")).toBeOnTheScreen();

    await user.type(screen.getByLabelText("Email"), "pas-un-email");
    await user.press(screen.getByText("Continue"));
    expect(await screen.findByText("Please enter a valid email!")).toBeOnTheScreen();
  });

  it("passe LoginScreen à l'étape mot de passe en anglais", async () => {
    await act(() => i18n.changeLanguage("en"));
    const { user } = await renderScreen(
      <LoginScreen navigation={navigation()} route={{ key: "Login", name: "Login" } as any} />
    );

    await user.type(screen.getByLabelText("Email"), "a@b.fr");
    await user.press(screen.getByText("Continue"));

    expect(await screen.findByRole("header", { name: "Welcome back" })).toBeOnTheScreen();
    expect(screen.getByLabelText("Master password")).toBeOnTheScreen();
  });

  it("affiche RegisterScreen en espagnol", async () => {
    await act(() => i18n.changeLanguage("es"));
    const auth = createAuthValue({
      isEmailExistsInDB: jest.fn(async () => ({ data: { isExist: true } })),
    });
    const { user } = await renderScreen(
      <RegisterScreen navigation={navigation()} route={{ key: "Register", name: "Register" } as any} />,
      auth
    );

    expect(screen.getByText("Paso 1 de 4")).toBeOnTheScreen();
    expect(screen.getByRole("header", { name: "Crear una cuenta" })).toBeOnTheScreen();
    expect(screen.getByText("Empecemos por su dirección de correo.")).toBeOnTheScreen();
    expect(screen.getByLabelText("Correo electrónico")).toBeOnTheScreen();
    expect(screen.getByText("¿Ya tiene cuenta?")).toBeOnTheScreen();

    await user.type(screen.getByLabelText("Correo electrónico"), "a@b.fr");
    await user.press(screen.getByText("Continuar"));
    expect(await screen.findByText("Este correo ya está en uso")).toBeOnTheScreen();
  });

  it("met à jour les textes quand la langue change pendant l'affichage", async () => {
    await renderScreen(
      <LoginScreen navigation={navigation()} route={{ key: "Login", name: "Login" } as any} />
    );
    expect(screen.getByRole("header", { name: "Connexion" })).toBeOnTheScreen();

    await act(() => i18n.changeLanguage("es"));
    expect(screen.getByRole("header", { name: "Iniciar sesión" })).toBeOnTheScreen();
  });
});
