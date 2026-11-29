import { render, screen, userEvent } from "@testing-library/react-native";
import type { FormikProps } from "formik";
import AddPasswordGeneratorModal from "../../../components/modals/AddPasswordGeneratorModal";

type Form = FormikProps<{ password: string; [key: string]: unknown }>;

const setup = async () => {
  const setFieldValue = jest.fn();
  const formRef = { current: { setFieldValue } as unknown as Form };
  const setModalVisible = jest.fn();
  await render(
    <AddPasswordGeneratorModal
      modalVisible
      setModalVisible={setModalVisible}
      formRef={formRef}
    />
  );
  return { setFieldValue, setModalVisible, user: userEvent.setup() };
};

describe("AddPasswordGeneratorModal", () => {
  it("génère un mot de passe de 8 caractères à l'ouverture", async () => {
    await setup();
    expect(screen.getByText("Pas mal, mais on peut faire mieux.")).toBeOnTheScreen();
  });

  it("injecte le mot de passe généré dans le formulaire et ferme la modale", async () => {
    const { setFieldValue, setModalVisible, user } = await setup();

    await user.press(screen.getByText("UTILISER"));

    expect(setFieldValue).toHaveBeenCalledWith("password", expect.any(String));
    const generated = setFieldValue.mock.calls[0][1] as string;
    expect(generated).toHaveLength(8);
    expect(setModalVisible).toHaveBeenCalledWith(false);
  });

  it("ferme la modale sans rien modifier sur ANNULER", async () => {
    const { setFieldValue, setModalVisible, user } = await setup();

    await user.press(screen.getByText("ANNULER"));

    expect(setModalVisible).toHaveBeenCalledWith(false);
    expect(setFieldValue).not.toHaveBeenCalled();
  });
});
