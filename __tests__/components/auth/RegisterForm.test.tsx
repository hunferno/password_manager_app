import { fireEvent, render, screen, userEvent, waitFor } from "@testing-library/react-native";
import { useState } from "react";
import RegisterForm from "../../../components/auth/RegisterForm";
import { AuthContext } from "../../../context/authContext";
import { createAuthValue, createNavigation } from "../../test-utils/auth";

const Harness = ({ navigation }: { navigation: ReturnType<typeof createNavigation> }) => {
  const [step, setStep] = useState(1);
  return <RegisterForm navigation={navigation} registerStep={step} setRegisterStep={setStep} />;
};

const setup = async (overrides = {}) => {
  const auth = createAuthValue({
    isEmailExistsInDB: jest.fn(async () => ({ data: { isExist: false } })),
    ...overrides,
  });
  const navigation = createNavigation();
  const user = userEvent.setup();
  await render(
    <AuthContext.Provider value={auth}>
      <Harness navigation={navigation} />
    </AuthContext.Provider>
  );
  return { auth, navigation, user };
};

/** Remplit les 3 premières étapes (email, mot de passe, confirmation). */
const fillUntilLastStep = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(screen.getByLabelText("Email"), "new@b.fr");
  await user.press(screen.getByText("Continuer"));
  await user.type(await screen.findByLabelText("Mot de passe maître"), "Secret12!");
  await user.press(screen.getByText("Continuer"));
  await user.type(await screen.findByLabelText("Confirmer le mot de passe"), "Secret12!");
  await user.press(screen.getByText("Continuer"));
  await screen.findByText("Créer mon compte");
};

describe("RegisterForm", () => {
  it("refuse un email déjà utilisé", async () => {
    const { user } = await setup({
      isEmailExistsInDB: jest.fn(async () => ({ data: { isExist: true } })),
    });

    await user.type(screen.getByLabelText("Email"), "a@b.fr");
    await user.press(screen.getByText("Continuer"));

    expect(await screen.findByText("Cet email est déjà utilisé")).toBeOnTheScreen();
  });

  it("refuse un mot de passe faible à l'étape 2", async () => {
    const { user } = await setup();

    await user.type(screen.getByLabelText("Email"), "new@b.fr");
    await user.press(screen.getByText("Continuer"));
    await user.type(await screen.findByLabelText("Mot de passe maître"), "Password1");
    await user.press(screen.getByText("Continuer"));

    expect(await screen.findByText(/Au minimum 8 caractères/)).toBeOnTheScreen();
    expect(screen.queryByLabelText("Confirmer le mot de passe")).toBeNull();
  });

  it("inscrit l'utilisateur, active la biométrie et ouvre la vérification", async () => {
    const { auth, navigation, user } = await setup();

    await fillUntilLastStep(user);
    await user.press(screen.getByText("Créer mon compte"));

    await waitFor(() => expect(auth.onRegister).toHaveBeenCalledWith("new@b.fr", "Secret12!"));
    expect(auth.activeBioConnexion).toHaveBeenCalled();
    expect(navigation.navigate).toHaveBeenCalledWith("VerificationCode", {
      email: "new@b.fr",
      destination: "login",
    });
  });

  it("n'active pas la biométrie si l'utilisateur la désactive", async () => {
    const { auth, user } = await setup();

    await fillUntilLastStep(user);
    await fireEvent(screen.getByRole("switch"), "valueChange", false);
    await user.press(screen.getByText("Créer mon compte"));

    await waitFor(() => expect(auth.onRegister).toHaveBeenCalled());
    expect(auth.activeBioConnexion).not.toHaveBeenCalled();
  });

  it("affiche l'erreur de l'API à l'inscription", async () => {
    const { navigation, user } = await setup({
      onRegister: jest.fn(async () => ({ error: true, message: "Utilisateur déjà existant" })),
    });

    await fillUntilLastStep(user);
    await user.press(screen.getByText("Créer mon compte"));

    expect(await screen.findByText("Utilisateur déjà existant")).toBeOnTheScreen();
    expect(navigation.navigate).not.toHaveBeenCalled();
  });

  it("affiche la jauge de robustesse sous le mot de passe", async () => {
    const { user } = await setup();

    await user.type(screen.getByLabelText("Email"), "new@b.fr");
    await user.press(screen.getByText("Continuer"));
    await user.type(await screen.findByLabelText("Mot de passe maître"), "Secret12!");

    expect(screen.getByRole("progressbar", { name: /^Robustesse/ })).toBeOnTheScreen();
  });

  it("ouvre la connexion depuis l'étape email uniquement", async () => {
    const { navigation, user } = await setup();

    await user.press(screen.getByText("Se connecter"));
    expect(navigation.navigate).toHaveBeenCalledWith("Login", undefined, { pop: true });

    await user.type(screen.getByLabelText("Email"), "new@b.fr");
    await user.press(screen.getByText("Continuer"));
    await screen.findByLabelText("Mot de passe maître");
    expect(screen.queryByText("Se connecter")).toBeNull();
  });
});
