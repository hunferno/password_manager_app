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
import { AppState } from "react-native";
import i18n, {
  isLanguage,
  type Language,
  type LanguagePreference,
  resolveLanguage,
} from "./index";

const STORAGE_KEY = "language_preference";

type LanguageContextValue = {
  preference: LanguagePreference;
  language: Language;
  setPreference: (preference: LanguagePreference) => void;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] =
    useState<LanguagePreference>("system");
  const [language, setLanguage] = useState<Language>(() =>
    resolveLanguage("system")
  );

  const apply = useCallback((next: LanguagePreference) => {
    const resolved = resolveLanguage(next);
    setLanguage(resolved);
    if (i18n.language !== resolved) void i18n.changeLanguage(resolved);
  }, []);

  useEffect(() => {
    SecureStore.getItemAsync(STORAGE_KEY)
      .then((stored) => {
        if (stored && (stored === "system" || isLanguage(stored))) {
          setPreferenceState(stored);
          apply(stored);
        }
      })
      .catch(() => undefined);
  }, [apply]);

  // En mode « Auto », on suit un changement de langue du téléphone au retour dans l'app.
  useEffect(() => {
    if (preference !== "system") return;
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") apply("system");
    });
    return () => subscription.remove();
  }, [preference, apply]);

  const setPreference = useCallback(
    (next: LanguagePreference) => {
      setPreferenceState(next);
      apply(next);
      SecureStore.setItemAsync(STORAGE_KEY, next).catch(() => undefined);
    },
    [apply]
  );

  const value = useMemo(
    () => ({ preference, language, setPreference }),
    [preference, language, setPreference]
  );
  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (context) return context;
  // Sans provider (tests de composants isolés) : langue courante, sans persistance.
  const current = isLanguage(i18n.language) ? i18n.language : "fr";
  return {
    preference: current,
    language: current,
    setPreference: (p) => void i18n.changeLanguage(resolveLanguage(p)),
  };
}
