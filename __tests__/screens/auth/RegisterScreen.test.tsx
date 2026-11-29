import { fireEvent, render, screen, userEvent, waitFor } from "@testing-library/react-native";
import { AuthContext } from "../../../context/authContext";
import RegisterScreen from "../../../screens/auth/RegisterScreen";
import { createAuthValue, createNavigation } from "../../test-utils/auth";

const setup = async (overrides = {}) => {
  const auth = createAuthValue({
    isEmailExistsInDB: jest.fn(async () => ({ data: { isExist: false } })),
    ...overrides,
  });
  const navigation = { ...createNavigation(), canGoBack: jest.fn(() => true) };
  await render(
    <AuthContext.Provider value={auth}>
      <RegisterScreen navigation={navigation} route={{ key: "Register", name: "Register" } as any} />
    </AuthContext.Provider>
  );
  return { auth, navigation, user: userEvent.setup() };
};

describe("RegisterScreen", () => {
  it("affiche l'étape 1 sur 4 avec son titre", async () => {
    await setup();

    expect(screen.getByText("Étape 1 sur 4")).toBeOnTheScreen();
    expect(screen.getByRole("header", { name: "Créer un compte" })).toBeOnTheScreen();
    expect(screen.getByLabelText("Email")).toBeOnTheScreen();
  });

  it("parcourt les 4 étapes jusqu'à l'inscription", async () => {
    const { auth, navigation, user } = await setup();

    await user.type(screen.getByLabelText("Email"), "new@b.fr");
    await user.press(screen.getByText("Continuer"));
    expect(await screen.findByText("Étape 2 sur 4")).toBeOnTheScreen();

    await user.type(screen.getByLabelText("Mot de passe maître"), "Secret12!");
    await user.press(screen.getByText("Continuer"));
    expect(await screen.findByText("Étape 3 sur 4")).toBeOnTheScreen();

    await user.type(screen.getByLabelText("Confirmer le mot de passe"), "Secret12!");
    await user.press(screen.getByText("Continuer"));
    expect(await screen.findByText("Étape 4 sur 4")).toBeOnTheScreen();

    await fireEvent(screen.getByRole("switch"), "valueChange", false);
    await user.press(screen.getByText("Créer mon compte"));

    await waitFor(() => expect(auth.onRegister).toHaveBeenCalledWith("new@b.fr", "Secret12!"));
    expect(auth.activeBioConnexion).not.toHaveBeenCalled();
    expect(navigation.navigate).toHaveBeenCalledWith("VerificationCode", {
      email: "new@b.fr",
      destination: "login",
    });
  });

  it("le bouton retour ramène à l'étape précédente puis à l'écran précédent", async () => {
    const { navigation, user } = await setup();

    await user.type(screen.getByLabelText("Email"), "new@b.fr");
    await user.press(screen.getByText("Continuer"));
    await screen.findByText("Étape 2 sur 4");

    await user.press(screen.getByRole("button", { name: "Retour" }));
    expect(await screen.findByText("Étape 1 sur 4")).toBeOnTheScreen();
    expect(screen.getByLabelText("Email").props.value).toBe("new@b.fr");
    expect(navigation.goBack).not.toHaveBeenCalled();

    await user.press(screen.getByRole("button", { name: "Retour" }));
    expect(navigation.goBack).toHaveBeenCalled();
  });
});
