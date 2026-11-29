import { act, renderHook, waitFor } from "@testing-library/react-native";
import * as Localization from "expo-localization";
import * as SecureStore from "expo-secure-store";
import i18n, { getDeviceLanguage, resolveLanguage, translateMessage } from "../../i18n";
import { LanguageProvider, useLanguage } from "../../i18n/LanguageProvider";
import { formatDateTime } from "../../lib/utils/formatDate";

afterEach(() => jest.restoreAllMocks());

describe("détection de la langue", () => {
  it("prend la première langue prise en charge du téléphone", () => {
    jest.mocked(Localization.getLocales).mockReturnValueOnce([
      { languageCode: "de" },
      { languageCode: "es" },
    ] as never);
    expect(getDeviceLanguage()).toBe("es");
  });

  it("se rabat sur le français si aucune langue n'est prise en charge", () => {
    jest.mocked(Localization.getLocales).mockReturnValueOnce([{ languageCode: "ja" }] as never);
    expect(getDeviceLanguage()).toBe("fr");
    expect(resolveLanguage("en")).toBe("en");
  });
});

describe("LanguageProvider", () => {
  it("change de langue et mémorise le choix", async () => {
    const { result } = await renderHook(() => useLanguage(), { wrapper: LanguageProvider });
    expect(result.current.preference).toBe("system");

    await act(async () => result.current.setPreference("es"));

    expect(result.current.language).toBe("es");
    expect(i18n.language).toBe("es");
    expect(await SecureStore.getItemAsync("language_preference")).toBe("es");
  });

  it("restaure la langue enregistrée", async () => {
    await SecureStore.setItemAsync("language_preference", "en");
    const { result } = await renderHook(() => useLanguage(), { wrapper: LanguageProvider });
    await waitFor(() => expect(result.current.language).toBe("en"));
    expect(i18n.t("common:actions.cancel")).toBe("Cancel");
  });
});

describe("textes localisés", () => {
  const date = new Date(2024, 2, 5, 14, 7);

  it.each([
    ["fr", "05 mars 2024 à 14h07"],
    ["en", "March 05, 2024 at 14:07"],
    ["es", "05 de marzo de 2024 a las 14:07"],
  ])("formate les dates en %s", async (lng, expected) => {
    await act(async () => {
      await i18n.changeLanguage(lng);
    });
    expect(formatDateTime(date)).toBe(expected);
  });

  it("translateMessage traduit une clé et laisse passer un message de l'API", async () => {
    await act(async () => {
      await i18n.changeLanguage("en");
    });
    expect(translateMessage("common:actions.save")).toBe("Save");
    expect(translateMessage("Mot de passe incorrect")).toBe("Mot de passe incorrect");
    expect(translateMessage(undefined)).toBeUndefined();
    expect(translateMessage(false)).toBeUndefined();
  });
});
