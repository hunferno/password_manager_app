import { render, screen, userEvent, waitFor } from "@testing-library/react-native";
import { AuthContext } from "../../../context/authContext";
import ForgotPasswordScreen from "../../../screens/auth/ForgotPasswordScreen";
import { createAuthValue, createNavigation } from "../../test-utils/auth";

type ForgotParams = { email?: string; code?: string; from?: "verificationCode" };

const setup = async (params: ForgotParams = {}, overrides = {}) => {
  const auth = createAuthValue(overrides);
  const navigation = { ...createNavigation(), canGoBack: jest.fn(() => true) };
  const ui = (p: ForgotParams) => (
    <AuthContext.Provider value={auth}>
      <ForgotPasswordScreen
        navigation={navigation}
        route={{ key: "ForgotPassword", name: "ForgotPassword", params: p } as any}
      />
    </AuthContext.Provider>
  );
  const view = await render(ui(params));
  return { auth, navigation, user: userEvent.setup(), rerender: (p: ForgotParams) => view.rerender(ui(p)) };
};

describe("ForgotPasswordScreen", () => {
  it("demande l'email puis envoie le code de vérification", async () => {
    const { auth, navigation, user } = await setup();

    expect(screen.getByRole("header", { name: "Mot de passe oublié" })).toBeOnTheScreen();
    await user.type(screen.getByLabelText("Email"), "a@b.fr");
    await user.press(screen.getByRole("button", { name: "Envoyer le code" }));

    await waitFor(() => expect(auth.onForgotPassword).toHaveBeenCalledWith("a@b.fr"));
    expect(navigation.navigate).toHaveBeenCalledWith("VerificationCode", {
      email: "a@b.fr",
      destination: "forgotPassword",
    });
  });

  it("revient à l'écran précédent", async () => {
    const { navigation, user } = await setup();

    await user.press(screen.getByRole("button", { name: "Retour" }));

    expect(navigation.goBack).toHaveBeenCalled();
  });

  it("après vérification : nouveau mot de passe, succès puis connexion", async () => {
    const { auth, navigation, user } = await setup(
      { email: "a@b.fr", code: "654321", from: "verificationCode" },
      { onResetPassword: jest.fn(async () => ({ message: "Mot de passe modifié" })) }
    );

    expect(screen.getByRole("header", { name: "Nouveau mot de passe" })).toBeOnTheScreen();
    await user.type(screen.getByLabelText("Mot de passe maître"), "Secret12!");
    expect(screen.getByRole("progressbar", { name: /^Robustesse/ })).toBeOnTheScreen();
    await user.type(screen.getByLabelText("Confirmer le mot de passe"), "Secret12!");
    await user.press(screen.getByRole("button", { name: "Réinitialiser le mot de passe" }));

    expect(await screen.findByText("Mot de passe modifié")).toBeOnTheScreen();
    expect(auth.onResetPassword).toHaveBeenCalledWith("a@b.fr", "654321", "Secret12!");

    await user.press(screen.getByRole("button", { name: "Se connecter" }));
    expect(navigation.navigate).toHaveBeenCalledWith(
      "Login",
      { fromPasswordUpdate: true },
      { pop: true }
    );
  });

  it("passe à l'étape mot de passe quand le paramètre from change", async () => {
    const { rerender } = await setup();

    await rerender({ email: "a@b.fr", from: "verificationCode" });

    expect(await screen.findByRole("header", { name: "Nouveau mot de passe" })).toBeOnTheScreen();
    expect(screen.queryByLabelText("Email")).toBeNull();
  });
});
