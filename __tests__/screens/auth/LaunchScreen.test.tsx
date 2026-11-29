import { render, screen, userEvent } from "@testing-library/react-native";
import { AuthContext } from "../../../context/authContext";
import LaunchScreen from "../../../screens/auth/LaunchScreen";
import { createAuthValue, createNavigation } from "../../test-utils/auth";

const BIO_LABEL = "Déverrouiller avec la biométrie";

const setup = async (overrides = {}) => {
  const auth = createAuthValue(overrides);
  const navigation = createNavigation();
  await render(
    <AuthContext.Provider value={auth}>
      { }
      <LaunchScreen navigation={navigation} route={{ key: "Launch", name: "Launch" } as any} />
    </AuthContext.Provider>
  );
  return { auth, navigation, user: userEvent.setup() };
};

describe("LaunchScreen", () => {
  it("affiche le titre et navigue vers connexion / inscription", async () => {
    const { navigation, user } = await setup();

    expect(screen.getByText("LOCK WORDS")).toBeOnTheScreen();
    await user.press(screen.getByText("CONNEXION"));
    expect(navigation.navigate).toHaveBeenCalledWith("Login", undefined, { pop: true });
    await user.press(screen.getByText("CREER UN COMPTE"));
    expect(navigation.navigate).toHaveBeenCalledWith("Register", undefined, { pop: true });
  });

  it("masque le déverrouillage biométrique sans session enregistrée", async () => {
    await setup({ isBioConnexionActive: true });
    expect(screen.queryByLabelText(BIO_LABEL)).toBeNull();
  });

  it("propose le déverrouillage biométrique quand tout est configuré", async () => {
    const { auth, user } = await setup({
      isBioConnexionActive: true,
      authState: { token: "tok", authenticated: false },
    });

    await user.press(screen.getByLabelText(BIO_LABEL));

    expect(auth.biometricConnexion).toHaveBeenCalled();
  });

  it("masque le déverrouillage si la biométrie n'est pas activée dans l'app", async () => {
    await setup({ authState: { token: "tok", authenticated: false } });
    expect(screen.queryByLabelText(BIO_LABEL)).toBeNull();
  });
});
