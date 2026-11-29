import { render, screen, userEvent } from "@testing-library/react-native";
import * as Haptics from "expo-haptics";
import { Text } from "react-native";
import {
  Avatar,
  Button,
  Card,
  Chip,
  EmptyState,
  getAvatarIndex,
  getInitial,
  IconButton,
  ListItem,
  ListItemSkeleton,
  StrengthMeter,
  TextField,
} from "../../../components/ui";
import { lightColors } from "../../../theme";

const flatStyle = (style: unknown) => Object.assign({}, ...[style].flat(Infinity).filter(Boolean));

afterEach(() => jest.clearAllMocks());

describe("Button", () => {
  it("déclenche l'action avec un retour haptique pour le bouton principal", async () => {
    const onPress = jest.fn();
    await render(<Button title="Enregistrer" onPress={onPress} />);

    await userEvent.press(screen.getByRole("button", { name: "Enregistrer" }));

    expect(onPress).toHaveBeenCalledTimes(1);
    expect(Haptics.impactAsync).toHaveBeenCalled();
  });

  it("n'a pas de retour haptique en variante secondaire", async () => {
    await render(<Button title="Annuler" variant="secondary" onPress={jest.fn()} />);
    await userEvent.press(screen.getByRole("button", { name: "Annuler" }));
    expect(Haptics.impactAsync).not.toHaveBeenCalled();
  });

  it("est inactif et annoncé occupé pendant le chargement", async () => {
    const onPress = jest.fn();
    await render(<Button title="Connexion" loading onPress={onPress} />);

    const button = screen.getByRole("button", { name: "Connexion" });
    await userEvent.press(button);

    expect(onPress).not.toHaveBeenCalled();
    expect(button).toBeBusy();
    expect(button).toBeDisabled();
    expect(screen.queryByText("Connexion")).toBeNull();
  });

  it("ne réagit pas quand il est désactivé", async () => {
    const onPress = jest.fn();
    await render(<Button title="Envoyer" disabled onPress={onPress} />);
    await userEvent.press(screen.getByRole("button", { name: "Envoyer" }));
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe("IconButton", () => {
  it("est accessible par son label et déclenche l'action", async () => {
    const onPress = jest.fn();
    await render(<IconButton icon="copy-outline" accessibilityLabel="Copier" onPress={onPress} haptic />);

    await userEvent.press(screen.getByRole("button", { name: "Copier" }));

    expect(onPress).toHaveBeenCalled();
    expect(Haptics.selectionAsync).toHaveBeenCalled();
  });
});

describe("TextField", () => {
  it("associe le label au champ et transmet la saisie", async () => {
    const onChangeText = jest.fn();
    await render(<TextField label="Email" onChangeText={onChangeText} />);

    await userEvent.type(screen.getByLabelText("Email"), "a@b.fr");

    expect(onChangeText).toHaveBeenLastCalledWith("a@b.fr");
  });

  it("affiche l'erreur à la place de l'aide", async () => {
    await render(<TextField label="Site" helper="Ex. github.com" error="Url invalide" />);
    expect(screen.getByText("Url invalide")).toBeOnTheScreen();
    expect(screen.queryByText("Ex. github.com")).toBeNull();
  });

  it("affiche l'aide sans erreur", async () => {
    await render(<TextField label="Site" helper="Ex. github.com" />);
    expect(screen.getByText("Ex. github.com")).toBeOnTheScreen();
  });

  it("masque puis révèle un mot de passe", async () => {
    await render(<TextField label="Mot de passe" value="secret" secureToggle />);
    const input = screen.getByLabelText("Mot de passe");
    expect(input).toHaveProp("secureTextEntry", true);

    await userEvent.press(screen.getByRole("button", { name: "Afficher le mot de passe" }));
    expect(screen.getByLabelText("Mot de passe")).toHaveProp("secureTextEntry", false);

    await userEvent.press(screen.getByRole("button", { name: "Masquer le mot de passe" }));
    expect(screen.getByLabelText("Mot de passe")).toHaveProp("secureTextEntry", true);
  });
});

describe("Avatar", () => {
  it.each([
    ["github", "G"],
    ["  netflix", "N"],
    ["élan", "É"],
    ["123 site", "1"],
    ["!!!", "?"],
    ["", "?"],
  ])("getInitial(%p) = %p", (name, initial) => {
    expect(getInitial(name)).toBe(initial);
  });

  it("donne toujours la même couleur au même site, quelle que soit la casse", () => {
    expect(getAvatarIndex("Github", 7)).toBe(getAvatarIndex(" github ", 7));
    for (const name of ["a", "Amazon", "Wifi maison", "zzzz"]) {
      const index = getAvatarIndex(name, 7);
      expect(index).toBeGreaterThanOrEqual(0);
      expect(index).toBeLessThan(7);
    }
  });

  it("affiche l'initiale", async () => {
    await render(<Avatar name="Github" />);
    expect(screen.getByText("G", { includeHiddenElements: true })).toBeTruthy();
  });
});

describe("ListItem et Card", () => {
  it("rend titre, sous-titre et éléments latéraux, et réagit au tap", async () => {
    const onPress = jest.fn();
    await render(
      <ListItem
        title="Github"
        subtitle="r.kone"
        leading={<Text>L</Text>}
        trailing={<Text>T</Text>}
        onPress={onPress}
      />
    );

    await userEvent.press(screen.getByRole("button", { name: "Github, r.kone" }));
    expect(onPress).toHaveBeenCalled();
    expect(screen.getByText("L")).toBeOnTheScreen();
    expect(screen.getByText("T")).toBeOnTheScreen();
  });

  it("une carte n'est cliquable que si onPress est fourni", async () => {
    const onPress = jest.fn();
    await render(
      <>
        <Card>
          <Text>Statique</Text>
        </Card>
        <Card onPress={onPress} accessibilityLabel="Ouvrir">
          <Text>Cliquable</Text>
        </Card>
      </>
    );
    expect(screen.getAllByRole("button")).toHaveLength(1);
    await userEvent.press(screen.getByRole("button", { name: "Ouvrir" }));
    expect(onPress).toHaveBeenCalled();
  });
});

describe("Chip", () => {
  it("affiche le compteur et l'état sélectionné", async () => {
    const onPress = jest.fn();
    await render(<Chip label="Tout" count={24} selected onPress={onPress} />);

    const chip = screen.getByRole("button", { name: "Tout · 24" });
    expect(chip).toBeSelected();
    await userEvent.press(chip);
    expect(onPress).toHaveBeenCalled();
  });
});

describe("EmptyState", () => {
  it("propose une action", async () => {
    const onPress = jest.fn();
    await render(
      <EmptyState
        icon="key-outline"
        title="Ajoutez votre premier identifiant"
        description="Tout est chiffré."
        action={{ label: "Ajouter", onPress }}
      />
    );
    expect(screen.getByText("Tout est chiffré.")).toBeOnTheScreen();
    await userEvent.press(screen.getByRole("button", { name: "Ajouter" }));
    expect(onPress).toHaveBeenCalled();
  });
});

describe("Skeleton", () => {
  it("est masqué pour les lecteurs d'écran", async () => {
    await render(<ListItemSkeleton />);
    expect(screen.queryAllByTestId("skeleton")).toHaveLength(0);
    expect(screen.getAllByTestId("skeleton", { includeHiddenElements: true })).toHaveLength(3);
  });
});

describe("StrengthMeter", () => {
  const filledSegments = () =>
    [1, 2, 3, 4].filter(
      (i) =>
        flatStyle(screen.getByTestId(`strength-segment-${i}`).props.style).backgroundColor !==
        lightColors.border
    ).length;

  it("n'affiche rien de rempli sans mot de passe", async () => {
    await render(<StrengthMeter password="" />);
    expect(filledSegments()).toBe(0);
    expect(screen.getByRole("progressbar")).toHaveAccessibilityValue({ now: 0 });
  });

  it("remplit 4 segments pour un mot de passe très robuste", async () => {
    await render(<StrengthMeter password="kT7#pQ2x@Lm9vR&4z" />);
    expect(filledSegments()).toBe(4);
    expect(screen.getByText("Très robuste")).toBeOnTheScreen();
  });

  it("remplit au moins un segment pour un mot de passe faible", async () => {
    await render(<StrengthMeter password="123456" />);
    expect(filledSegments()).toBe(1);
    expect(screen.getByText("Très faible")).toBeOnTheScreen();
  });
});
