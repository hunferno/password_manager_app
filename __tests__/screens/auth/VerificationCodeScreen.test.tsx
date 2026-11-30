import { render, screen, userEvent, waitFor } from "@testing-library/react-native";
import Toast from "react-native-toast-message";
import { AuthContext } from "../../../context/authContext";
import VerificationCodeScreen from "../../../screens/auth/VerificationCodeScreen";
import { createAuthValue, createNavigation } from "../../test-utils/auth";

type Destination = "login" | "forgotPassword";

const setup = async (destination: Destination = "login", overrides = {}) => {
  const auth = createAuthValue(overrides);
  const navigation = {
    ...createNavigation(),
    canGoBack: jest.fn(() => true),
    replace: jest.fn(),
  };
  await render(
    <AuthContext.Provider value={auth}>
      <VerificationCodeScreen
        navigation={navigation}
        route={{
          key: "VerificationCode",
          name: "VerificationCode",
          params: { email: "a@b.fr", destination },
        } as any}
      />
    </AuthContext.Provider>
  );
  return { auth, navigation, user: userEvent.setup() };
};

const codeInput = () => screen.getByLabelText("Code de vérification");
const cellText = (index: number) =>
  screen.getByTestId(`otp-cell-${index}`, { includeHiddenElements: true });

describe("VerificationCodeScreen", () => {
  beforeEach(() => jest.clearAllMocks());

  it("affiche 6 cases et un bouton désactivé tant que le code est incomplet", async () => {
    const { auth, user } = await setup();

    for (let i = 0; i < 6; i++) expect(cellText(i)).toBeOnTheScreen();
    expect(screen.getByText(/Dernière étape/)).toBeOnTheScreen();
    expect(codeInput().props.textContentType).toBe("oneTimeCode");
    expect(codeInput().props.autoComplete).toBe("one-time-code");

    await user.type(codeInput(), "123");
    expect(screen.getByRole("button", { name: "Vérifier" })).toBeDisabled();
    await user.press(screen.getByRole("button", { name: "Vérifier" }));
    expect(auth.onVerificationCode).not.toHaveBeenCalled();
  });

  it("ne garde que les chiffres et affiche chaque chiffre dans sa case", async () => {
    const { user } = await setup();

    await user.type(codeInput(), "1a2-3");

    expect(codeInput().props.value).toBe("123");
    expect(cellText(0)).toHaveTextContent("1");
    expect(cellText(2)).toHaveTextContent("3");
    expect(cellText(3)).toHaveTextContent("");
  });

  it("vérifie le code puis ouvre la connexion après une inscription", async () => {
    const { auth, navigation, user } = await setup("login");

    await user.type(codeInput(), "123456");
    await user.press(screen.getByRole("button", { name: "Vérifier" }));

    await waitFor(() => expect(auth.onVerificationCode).toHaveBeenCalledWith("a@b.fr", "123456"));
    expect(navigation.navigate).toHaveBeenCalledWith("Login", { justVerified: true }, { pop: true });
    expect(Toast.show).toHaveBeenCalled();
  });

  it("transmet le code de réinitialisation à l'étape du nouveau mot de passe", async () => {
    const { auth, navigation, user } = await setup("forgotPassword");

    expect(screen.queryByText(/Dernière étape/)).toBeNull();
    await user.type(codeInput(), "654321");
    await user.press(screen.getByRole("button", { name: "Vérifier" }));

    // Le code n'est vérifié par l'API qu'au changement du mot de passe.
    expect(auth.onVerificationCode).not.toHaveBeenCalled();
    expect(navigation.replace).toHaveBeenCalledWith("ForgotPassword", {
      from: "verificationCode",
      email: "a@b.fr",
      code: "654321",
    });
    expect(navigation.navigate).not.toHaveBeenCalled();
  });

  it("affiche l'erreur de l'API sans naviguer", async () => {
    const { navigation, user } = await setup("login", {
      onVerificationCode: jest.fn(async () => ({ error: true, message: "Code invalide" })),
    });

    await user.type(codeInput(), "000000");
    await user.press(screen.getByRole("button", { name: "Vérifier" }));

    expect(await screen.findByText("Code invalide")).toBeOnTheScreen();
    expect(screen.getByRole("alert")).toBeOnTheScreen();
    expect(navigation.navigate).not.toHaveBeenCalled();
    expect(navigation.replace).not.toHaveBeenCalled();
  });

  it("renvoie le code par email", async () => {
    const { auth, user } = await setup();

    await user.press(screen.getByRole("button", { name: "Renvoyer le code" }));

    await waitFor(() => expect(auth.onResendVerificationCode).toHaveBeenCalledWith("a@b.fr"));
    expect(Toast.show).toHaveBeenCalledWith(expect.objectContaining({ type: "success" }));
  });

  it("affiche l'erreur du renvoi sans toast de succès", async () => {
    const { user } = await setup("login", {
      onResendVerificationCode: jest.fn(async () => ({ error: true, message: "Trop de demandes" })),
    });

    await user.press(screen.getByRole("button", { name: "Renvoyer le code" }));

    expect(await screen.findByText("Trop de demandes")).toBeOnTheScreen();
    expect(Toast.show).not.toHaveBeenCalled();
  });

  it("revient à l'écran précédent", async () => {
    const { navigation, user } = await setup();

    await user.press(screen.getByRole("button", { name: "Retour" }));

    expect(navigation.goBack).toHaveBeenCalled();
  });
});
