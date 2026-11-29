import { act, renderHook, waitFor } from "@testing-library/react-native";
import * as SecureStore from "expo-secure-store";
import type { ReactNode } from "react";
import * as RN from "react-native";
import { createTheme, darkColors, lightColors, ThemeProvider, useTheme } from "../../theme";

const wrapper = ({ children }: { children: ReactNode }) => <ThemeProvider>{children}</ThemeProvider>;

afterEach(() => jest.restoreAllMocks());

describe("tokens", () => {
  it("expose les mêmes clés de couleur en clair et en sombre", () => {
    expect(Object.keys(darkColors).sort()).toEqual(Object.keys(lightColors).sort());
  });

  it("createTheme choisit la palette selon le mode", () => {
    expect(createTheme("dark").colors).toBe(darkColors);
    expect(createTheme("light").colors).toBe(lightColors);
    expect(createTheme("dark").avatars).toHaveLength(createTheme("light").avatars.length);
  });
});

describe("ThemeProvider", () => {
  it("suit le mode du système par défaut", async () => {
    jest.spyOn(RN, "useColorScheme").mockReturnValue("dark");
    const { result } = await renderHook(() => useTheme(), { wrapper });
    expect(result.current.preference).toBe("system");
    expect(result.current.scheme).toBe("dark");
  });

  it("applique et mémorise une préférence manuelle", async () => {
    jest.spyOn(RN, "useColorScheme").mockReturnValue("dark");
    const { result } = await renderHook(() => useTheme(), { wrapper });

    await act(async () => result.current.setPreference("light"));

    expect(result.current.scheme).toBe("light");
    expect(result.current.colors).toBe(lightColors);
    expect(await SecureStore.getItemAsync("theme_preference")).toBe("light");
  });

  it("restaure la préférence enregistrée", async () => {
    await SecureStore.setItemAsync("theme_preference", "dark");
    jest.spyOn(RN, "useColorScheme").mockReturnValue("light");
    const { result } = await renderHook(() => useTheme(), { wrapper });

    await waitFor(() => expect(result.current.scheme).toBe("dark"));
  });

  it("ignore une valeur stockée invalide", async () => {
    await SecureStore.setItemAsync("theme_preference", "violet");
    jest.spyOn(RN, "useColorScheme").mockReturnValue("light");
    const { result } = await renderHook(() => useTheme(), { wrapper });

    await act(async () => undefined);
    expect(result.current.preference).toBe("system");
  });

  it("renvoie le thème clair sans provider", async () => {
    const { result } = await renderHook(() => useTheme());
    expect(result.current.scheme).toBe("light");
  });
});
