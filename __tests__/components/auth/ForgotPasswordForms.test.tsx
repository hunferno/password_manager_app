import { render, screen, userEvent, waitFor } from "@testing-library/react-native";
import ForgotPasswordEmailForm from "../../../components/auth/ForgotPasswordEmailForm";
import ForgotPasswordForm from "../../../components/auth/ForgotPasswordForm";
import { AuthContext } from "../../../context/authContext";
import { createAuthValue, createNavigation } from "../../test-utils/auth";

describe("ForgotPasswordEmailForm", () => {
  const setup = async (overrides = {}) => {
    const auth = createAuthValue(overrides);
    const navigation = createNavigation();
    const user = userEvent.setup();
    await render(
      <AuthContext.Provider value={auth}>
        <ForgotPasswordEmailForm navigation={navigation} />
      </AuthContext.Provider>
    );
    return { auth, navigation, user };
  };

  it("envoie le code puis ouvre l'écran de vérification", async () => {
    const { auth, navigation, user } = await setup();

    await user.type(screen.getByLabelText("Email"), "a@b.fr");
    await user.press(screen.getByText("Envoyer le code"));

    await waitFor(() =>
      expect(navigation.navigate).toHaveBeenCalledWith("VerificationCode", {
        email: "a@b.fr",
        destination: "forgotPassword",
      })
    );
    expect(auth.onForgotPassword).toHaveBeenCalledWith("a@b.fr");
  });

  it("affiche l'erreur de l'API", async () => {
    const { navigation, user } = await setup({
      onForgotPassword: jest.fn(async () => ({ error: true, message: "Email inconnu" })),
    });

    await user.type(screen.getByLabelText("Email"), "a@b.fr");
    await user.press(screen.getByText("Envoyer le code"));

    expect(await screen.findByText("Email inconnu")).toBeOnTheScreen();
    expect(navigation.navigate).not.toHaveBeenCalled();
  });
});

describe("ForgotPasswordForm", () => {
  const setup = async (overrides = {}, email: string | undefined = "a@b.fr") => {
    const auth = createAuthValue(overrides);
    const setStep = jest.fn();
    const setSuccess = jest.fn();
    const navigation = createNavigation();
    const user = userEvent.setup();
    await render(
      <AuthContext.Provider value={auth}>
        <ForgotPasswordForm
          navigation={navigation}
          email={email}
          code="654321"
          setForgetPswStep={setStep}
          setForgotPasswordMsgSuccess={setSuccess}
        />
      </AuthContext.Provider>
    );
    return { auth, setStep, setSuccess, user, navigation };
  };

  const fill = async (user: ReturnType<typeof userEvent.setup>, pwd: string, confirm: string) => {
    await user.type(screen.getByLabelText("Mot de passe maître"), pwd);
    await user.type(screen.getByLabelText("Confirmer le mot de passe"), confirm);
    await user.press(screen.getByText("Réinitialiser le mot de passe"));
  };

  it("réinitialise le mot de passe et passe à l'étape de succès", async () => {
    const { auth, setStep, setSuccess, user } = await setup({
      onResetPassword: jest.fn(async () => ({ message: "Mot de passe modifié" })),
    });

    await fill(user, "Secret12!", "Secret12!");

    await waitFor(() => expect(setStep).toHaveBeenCalledWith(3));
    expect(auth.onResetPassword).toHaveBeenCalledWith("a@b.fr", "654321", "Secret12!");
    expect(setSuccess).toHaveBeenCalledWith("Mot de passe modifié");
  });

  it("refuse des mots de passe différents", async () => {
    const { auth, user } = await setup();

    await fill(user, "Secret12!", "Secret12?");

    expect(await screen.findByText("Les mots de passe doivent être identiques")).toBeOnTheScreen();
    expect(auth.onResetPassword).not.toHaveBeenCalled();
  });

  it("affiche l'erreur de l'API", async () => {
    const { setStep, user } = await setup({
      onResetPassword: jest.fn(async () => ({ error: true, message: "Erreur serveur" })),
    });

    await fill(user, "Secret12!", "Secret12!");

    expect(await screen.findByText("Erreur serveur")).toBeOnTheScreen();
    expect(setStep).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "Saisir un nouveau code" })).toBeNull();
  });

  it("propose de saisir un nouveau code quand le code est refusé", async () => {
    const { user, navigation } = await setup({
      onResetPassword: jest.fn(async () => ({ error: true, code: "OTP_EXPIRED", message: "Ce code a expiré." })),
    });

    await fill(user, "Secret12!", "Secret12!");
    await user.press(await screen.findByRole("button", { name: "Saisir un nouveau code" }));

    expect(navigation.replace).toHaveBeenCalledWith("VerificationCode", { email: "a@b.fr", destination: "forgotPassword" });
  });

  it("ne fait rien sans email", async () => {
    const { auth, user } = await setup({}, "");

    await fill(user, "Secret12!", "Secret12!");

    await waitFor(() => expect(auth.onResetPassword).not.toHaveBeenCalled());
  });
});
