import { render, screen, userEvent } from "@testing-library/react-native";
import { AuthContext } from "../../../context/authContext";
import LoginScreen from "../../../screens/auth/LoginScreen";
import { createAuthValue, createNavigation } from "../../test-utils/auth";

type LoginParams = { justVerified?: boolean; fromPasswordUpdate?: boolean } | undefined;

const routeWith = (params: LoginParams) => ({ key: "Login", name: "Login", params }) as any;

const setup = async ({ canGoBack = true, params }: { canGoBack?: boolean; params?: LoginParams } = {}) => {
  const auth = createAuthValue();
  const navigation = { ...createNavigation(), canGoBack: jest.fn(() => canGoBack) };
  const ui = (p: LoginParams) => (
    <AuthContext.Provider value={auth}>
      <LoginScreen navigation={navigation} route={routeWith(p)} />
    </AuthContext.Provider>
  );
  const view = await render(ui(params));
  return { auth, navigation, user: userEvent.setup(), rerender: (p: LoginParams) => view.rerender(ui(p)) };
};

const goToPasswordStep = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(screen.getByLabelText("Email"), "a@b.fr");
  await user.press(screen.getByText("Continuer"));
  await screen.findByLabelText("Mot de passe maître");
};

describe("LoginScreen", () => {
  it("affiche le titre, le sous-titre et le champ email", async () => {
    await setup();

    expect(screen.getByRole("header", { name: "Connexion" })).toBeOnTheScreen();
    expect(screen.getByText("Entrez votre email pour accéder à votre coffre.")).toBeOnTheScreen();
    expect(screen.getByLabelText("Email")).toBeOnTheScreen();
  });

  it("revient à l'écran précédent avec le bouton retour", async () => {
    const { navigation, user } = await setup();

    await user.press(screen.getByRole("button", { name: "Retour" }));

    expect(navigation.goBack).toHaveBeenCalled();
  });

  it("masque le bouton retour s'il n'y a pas d'écran précédent", async () => {
    await setup({ canGoBack: false });
    expect(screen.queryByRole("button", { name: "Retour" })).toBeNull();
  });

  it("change de titre à l'étape mot de passe", async () => {
    const { user } = await setup();

    await goToPasswordStep(user);

    expect(screen.getByRole("header", { name: "Bon retour" })).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Se connecter" })).toBeOnTheScreen();
  });

  it("revient à l'étape email après une vérification de compte", async () => {
    const { user, rerender } = await setup();
    await goToPasswordStep(user);

    await rerender({ justVerified: true });

    expect(await screen.findByRole("header", { name: "Connexion" })).toBeOnTheScreen();
    expect(screen.getByLabelText("Email").props.value).toBe("");
  });

  it("revient à l'étape email après un changement de mot de passe", async () => {
    const { user, rerender } = await setup();
    await goToPasswordStep(user);

    await rerender({ fromPasswordUpdate: true });

    expect(await screen.findByRole("header", { name: "Connexion" })).toBeOnTheScreen();
    expect(screen.queryByLabelText("Mot de passe maître")).toBeNull();
  });
});
