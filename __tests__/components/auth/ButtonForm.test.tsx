import { render, screen, userEvent } from "@testing-library/react-native";
import { COLORS } from "../../../assets/COLORS";
import ButtonForm from "../../../components/auth/ButtonForm";

const backgroundOf = () => {
  const style = [screen.getByRole("button").props.style].flat(Infinity);
  return Object.assign({}, ...style).backgroundColor;
};

describe("ButtonForm", () => {
  it("affiche le titre et déclenche l'action", async () => {
    const action = jest.fn();
    await render(<ButtonForm title="ENVOYER" action={action} color="#fff" bgColor="#000" />);

    await userEvent.press(screen.getByText("ENVOYER"));

    expect(action).toHaveBeenCalledTimes(1);
    expect(backgroundOf()).toBe("#000");
  });

  it("est grisé et inactif quand disableButton est vrai", async () => {
    const action = jest.fn();
    await render(
      <ButtonForm title="ENVOYER" action={action} color="#fff" bgColor="#000" disableButton />
    );

    await userEvent.press(screen.getByText("ENVOYER"));

    expect(action).not.toHaveBeenCalled();
    expect(backgroundOf()).toBe(COLORS.grey);
  });
});
