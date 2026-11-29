import { render, screen, userEvent, waitFor } from "@testing-library/react-native";
import { useState } from "react";
import LoginForm from "../../../components/auth/LoginForm";
import { AuthContext } from "../../../context/authContext";
import { createAuthValue, createNavigation } from "../../test-utils/auth";

/** Reproduit l'écran parent qui pilote l'étape du formulaire. */
const Harness = ({
  navigation,
  initialStep = 1,
}: {
  navigation: ReturnType<typeof createNavigation>;
  initialStep?: number;
}) => {
  const [step, setStep] = useState(initialStep);
  return <LoginForm navigation={navigation} loginStep={step} setLoginStep={setStep} />;
};

const setup = async (overrides = {}, initialStep = 1) => {
  const auth = createAuthValue(overrides);
  const navigation = createNavigation();
  const user = userEvent.setup();
  await render(
    <AuthContext.Provider value={auth}>
      <Harness navigation={navigation} initialStep={initialStep} />
    </AuthContext.Provider>
  );
  return { auth, navigation, user };
};

describe("LoginForm - étape 1 (email)", () => {
  it("affiche une erreur pour un email invalide sans appeler l'API", async () => {
    const { auth, user } = await setup();

    await user.type(screen.getByPlaceholderText("Email"), "pas-un-email");
    await user.press(screen.getByText("CONTINUER"));

    expect(await screen.findByText("Veuillez renseigner un email valide !")).toBeOnTheScreen();
    expect(auth.isEmailExistsInDB).not.toHaveBeenCalled();
  });

  it("signale un email inconnu", async () => {
    const { user } = await setup({
      isEmailExistsInDB: jest.fn(async () => ({ data: { isExist: false } })),
    });

    await user.type(screen.getByPlaceholderText("Email"), "inconnu@b.fr");
    await user.press(screen.getByText("CONTINUER"));

    expect(await screen.findByText("Email non reconnu")).toBeOnTheScreen();
  });

  it("passe à l'étape mot de passe pour un email connu", async () => {
    const { auth, user } = await setup();

    await user.type(screen.getByPlaceholderText("Email"), "a@b.fr");
    await user.press(screen.getByText("CONTINUER"));

    expect(await screen.findByPlaceholderText("Mot de passe Maitre")).toBeOnTheScreen();
    expect(auth.isEmailExistsInDB).toHaveBeenCalledWith("a@b.fr");
    expect(screen.getByText("CONNEXION")).toBeOnTheScreen();
  });

  it("propose de renvoyer le code pour un compte non vérifié", async () => {
    const { auth, user } = await setup({
      isEmailExistsInDB: jest.fn(async () => ({ data: { isExist: true, isVerified: false } })),
    });

    await user.type(screen.getByPlaceholderText("Email"), "a@b.fr");
    await user.press(screen.getByText("CONTINUER"));
    await user.press(await screen.findByText("Renvoyer le code par email"));

    expect(auth.onResendVerificationCode).toHaveBeenCalledWith("a@b.fr");
  });
});

describe("LoginForm - étape 2 (mot de passe)", () => {
  const goToStep2 = async (overrides = {}) => {
    const ctx = await setup(overrides);
    await ctx.user.type(screen.getByPlaceholderText("Email"), "a@b.fr");
    await ctx.user.press(screen.getByText("CONTINUER"));
    await screen.findByPlaceholderText("Mot de passe Maitre");
    return ctx;
  };

  it("connecte avec l'email et le mot de passe saisis", async () => {
    const { auth, user } = await goToStep2();

    await user.type(screen.getByPlaceholderText("Mot de passe Maitre"), "Secret12!");
    await user.press(screen.getByText("CONNEXION"));

    await waitFor(() => expect(auth.onLogin).toHaveBeenCalledWith("a@b.fr", "Secret12!"));
  });

  it("exige un mot de passe", async () => {
    const { auth, user } = await goToStep2();

    await user.press(screen.getByText("CONNEXION"));

    expect(await screen.findByText("Veuillez renseigner votre mot de passe !")).toBeOnTheScreen();
    expect(auth.onLogin).not.toHaveBeenCalled();
  });

  it("affiche l'erreur renvoyée par l'API", async () => {
    const { user } = await goToStep2({
      onLogin: jest.fn(async () => ({ error: true, message: "Mot de passe incorrect" })),
    });

    await user.type(screen.getByPlaceholderText("Mot de passe Maitre"), "mauvais");
    await user.press(screen.getByText("CONNEXION"));

    expect(await screen.findByText("Mot de passe incorrect")).toBeOnTheScreen();
  });

  it("affiche le bloc de vérification si le compte n'est pas vérifié", async () => {
    const { user } = await goToStep2({
      onLogin: jest.fn(async () => ({
        error: true,
        code: "ACCOUNT_NOT_VERIFIED",
        message: "Vous n'avez pas confirmé votre email.",
      })),
    });

    await user.type(screen.getByPlaceholderText("Mot de passe Maitre"), "Secret12!");
    await user.press(screen.getByText("CONNEXION"));

    expect(await screen.findByText("Compte en attente de vérification")).toBeOnTheScreen();
  });
});

describe("LoginForm - navigation", () => {
  it("ouvre la création de compte et le mot de passe oublié", async () => {
    const { navigation, user } = await setup();

    await user.press(screen.getByText("CREER UN COMPTE"));
    expect(navigation.navigate).toHaveBeenCalledWith("Register", undefined, { pop: true });

    await user.press(screen.getByText("Mot de passe oublié ?"));
    expect(navigation.navigate).toHaveBeenCalledWith({ name: "ForgotPassword", params: {} });
  });
});
