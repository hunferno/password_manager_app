import { render, screen } from "@testing-library/react-native";
import { View } from "react-native";
import { COLORS } from "../../assets/COLORS";
import { createTextFromLetter } from "../../lib/services/createTextFromLetter";

const styleOf = async (letter: string) => {
  await render(<View>{createTextFromLetter(0, letter, 18)}</View>);
  const style = [screen.getByText(letter).props.style].flat(Infinity);
  return Object.assign({}, ...style) as { color: string; fontSize: number };
};

describe("createTextFromLetter", () => {
  it.each([
    ["7", COLORS.blue],
    ["*", COLORS.blue],
    ["a", COLORS.success],
    ["Z", COLORS.success],
    ["@", COLORS.failure],
  ])("colore %p avec la bonne couleur", async (letter, color) => {
    expect((await styleOf(letter)).color).toBe(color);
  });

  it("applique la taille demandée", async () => {
    expect((await styleOf("b")).fontSize).toBe(18);
  });
});
