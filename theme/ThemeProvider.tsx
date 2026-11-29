import * as SecureStore from "expo-secure-store";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useColorScheme } from "react-native";
import { createTheme, type Theme } from "./tokens";

export type ThemePreference = "system" | "light" | "dark";

const PREFERENCE_KEY = "theme_preference";
const isPreference = (value: unknown): value is ThemePreference =>
  value === "system" || value === "light" || value === "dark";

type ThemeContextValue = Theme & {
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

type ThemeProviderProps = {
  children: ReactNode;
  /** Force une préférence (tests, galerie) sans lire le stockage. */
  initialPreference?: ThemePreference;
};

export function ThemeProvider({ children, initialPreference }: ThemeProviderProps) {
  const systemScheme = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>(
    initialPreference ?? "system"
  );

  useEffect(() => {
    if (initialPreference) return;
    let cancelled = false;
    SecureStore.getItemAsync(PREFERENCE_KEY)
      .then((stored) => {
        if (!cancelled && isPreference(stored)) setPreferenceState(stored);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [initialPreference]);

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next);
    SecureStore.setItemAsync(PREFERENCE_KEY, next).catch(() => undefined);
  }, []);

  const scheme =
    preference === "system" ? (systemScheme === "dark" ? "dark" : "light") : preference;

  const value = useMemo<ThemeContextValue>(
    () => ({ ...createTheme(scheme), preference, setPreference }),
    [scheme, preference, setPreference]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/** Thème courant. Sans provider, renvoie le thème clair (utile pour les tests). */
export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  return context ?? { ...createTheme("light"), preference: "light", setPreference: () => undefined };
}
