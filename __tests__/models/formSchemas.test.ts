import type { AnyObject, ObjectSchema } from "yup";
import { forgotPasswordEmailFormStruct } from "../../models/forgotPasswordEmailFormStruct";
import { forgotPasswordFormStruct } from "../../models/forgotPasswordFormStruct";
import { identificationFormStruct } from "../../models/identificationFormStruct";
import { loginFormStruct, loginStep1Schema } from "../../models/loginFormStruct";
import {
  registerFormStruct,
  registerStep1Schema,
  registerStep2Schema,
  registerStep3Schema,
} from "../../models/registerFormStruct";
import { secureTextForm } from "../../models/secureTextFormStruct";
import { updateUserFormStruct } from "../../models/updateUserFormStruct";

/** Renvoie les erreurs de validation, indexées par champ ({} si valide). */
const errorsOf = async (
  schema: ObjectSchema<AnyObject>,
  values: Record<string, unknown>
): Promise<Record<string, string>> => {
  try {
    await schema.validate(values, { abortEarly: false });
    return {};
  } catch (error) {
    const { inner } = error as { inner: { path: string; message: string }[] };
    return Object.fromEntries(inner.map((e) => [e.path, e.message]));
  }
};

const STRONG = "Secret12!";

describe("loginFormStruct", () => {
  it("accepte un email valide et un mot de passe renseigné", async () => {
    expect(await errorsOf(loginFormStruct, { email: "a@b.fr", password: "x" })).toEqual({});
  });

  it("n'impose pas la règle de robustesse à la connexion (anciens comptes)", async () => {
    expect(
      await errorsOf(loginFormStruct, { email: "a@b.fr", password: "Password1" })
    ).toEqual({});
  });

  it("signale un email invalide et un mot de passe manquant", async () => {
    expect(await errorsOf(loginFormStruct, { email: "pas-un-email", password: "" })).toEqual({
      email: "Veuillez renseigner un email valide !",
      password: "Veuillez renseigner votre mot de passe !",
    });
  });

  it("l'étape 1 ne valide que l'email", async () => {
    expect(await errorsOf(loginStep1Schema, { email: "a@b.fr" })).toEqual({});
    expect(await errorsOf(loginStep1Schema, {})).toHaveProperty("email");
  });
});

describe("registerFormStruct et ses étapes", () => {
  it("accepte une inscription complète", async () => {
    expect(
      await errorsOf(registerFormStruct, {
        email: "a@b.fr",
        password: STRONG,
        confirmPassword: STRONG,
      })
    ).toEqual({});
  });

  it("refuse un mot de passe faible et une confirmation différente", async () => {
    const errors = await errorsOf(registerFormStruct, {
      email: "a@b.fr",
      password: "Password1",
      confirmPassword: "autre",
    });
    expect(errors.password).toMatch(/8 caractères/);
    expect(errors.confirmPassword).toBe("Les mots de passe doivent être identiques");
  });

  it("valide progressivement chaque étape", async () => {
    expect(await errorsOf(registerStep1Schema, { email: "a@b.fr" })).toEqual({});
    expect(await errorsOf(registerStep2Schema, { email: "a@b.fr" })).toHaveProperty("password");
    expect(
      await errorsOf(registerStep2Schema, { email: "a@b.fr", password: STRONG })
    ).toEqual({});
    expect(
      await errorsOf(registerStep3Schema, { email: "a@b.fr", password: STRONG })
    ).toHaveProperty("confirmPassword");
  });
});

describe("forgotPassword", () => {
  it("valide l'email", async () => {
    expect(await errorsOf(forgotPasswordEmailFormStruct, { email: "a@b.fr" })).toEqual({});
    expect(await errorsOf(forgotPasswordEmailFormStruct, { email: "x" })).toEqual({
      email: "Vérifiez le format de votre email",
    });
  });

  it("exige un nouveau mot de passe robuste et confirmé", async () => {
    expect(
      await errorsOf(forgotPasswordFormStruct, { password: STRONG, confirmPassword: STRONG })
    ).toEqual({});
    const errors = await errorsOf(forgotPasswordFormStruct, {
      password: "faible",
      confirmPassword: "",
    });
    expect(Object.keys(errors).sort()).toEqual(["confirmPassword", "password"]);
  });
});

describe("updateUserFormStruct", () => {
  it("accepte un changement valide", async () => {
    expect(
      await errorsOf(updateUserFormStruct, {
        oldPassword: "ancien",
        newPassword: STRONG,
        confirmNewPassword: STRONG,
      })
    ).toEqual({});
  });

  it("refuse une confirmation différente", async () => {
    expect(
      await errorsOf(updateUserFormStruct, {
        oldPassword: "ancien",
        newPassword: STRONG,
        confirmNewPassword: "Secret12?",
      })
    ).toEqual({ confirmNewPassword: "Les mots de passe doivent être identiques" });
  });
});

describe("identificationFormStruct", () => {
  const valid = {
    name: "Github",
    url: "https://github.com",
    username: "moi",
    password: "1234",
  };

  it("accepte un identifiant valide", async () => {
    expect(await errorsOf(identificationFormStruct, valid)).toEqual({});
  });

  it.each(["github.com", "www.github.com", "http://localhost.fr:8080/login"])(
    "accepte l'url %p",
    async (url) => {
      expect(await errorsOf(identificationFormStruct, { ...valid, url })).toEqual({});
    }
  );

  it("signale les champs invalides", async () => {
    expect(
      await errorsOf(identificationFormStruct, {
        name: "Git",
        url: "pas une url",
        username: "",
        password: "123",
      })
    ).toEqual({
      name: "Au minimum 4 caractères.",
      url: "Veuillez renseigner un url valide.",
      username: "Veuillez renseigner le nom d'utilisateur.",
      password: "Au minimum 4 caractères.",
    });
  });
});

describe("secureTextForm", () => {
  it("exige un titre d'au moins 4 caractères, le texte est facultatif", async () => {
    expect(await errorsOf(secureTextForm, { title: "Wifi" })).toEqual({});
    expect(await errorsOf(secureTextForm, { title: "abc" })).toEqual({
      title: "Au minimum 4 caractères.",
    });
  });
});
