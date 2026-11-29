import * as LocalAuthentication from "expo-local-authentication";
import * as ScreenCapture from "expo-screen-capture";
import * as SecureStore from "expo-secure-store";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AppState, type AppStateStatus, View } from "react-native";
import { AuthContext } from "../../context/authContext";
import i18n from "../../i18n";

export const AUTO_LOCK_OPTIONS = [0, 1, 5, 15] as const;
export type AutoLockMinutes = (typeof AUTO_LOCK_OPTIONS)[number];

const AUTO_LOCK_KEY = "auto_lock_minutes";
const DEFAULT_AUTO_LOCK: AutoLockMinutes = 5;
/** En premier plan, on verrouille après au moins 1 minute sans interaction. */
const MIN_INACTIVITY_MS = 60_000;

const isAutoLock = (value: number): value is AutoLockMinutes =>
  (AUTO_LOCK_OPTIONS as readonly number[]).includes(value);

type LockContextValue = {
  locked: boolean;
  /** Vrai quand l'app n'est pas au premier plan (aperçu du multitâche). */
  obscured: boolean;
  autoLockMinutes: AutoLockMinutes;
  setAutoLockMinutes: (minutes: AutoLockMinutes) => void;
  lock: () => void;
  unlock: () => Promise<boolean>;
};

const LockContext = createContext<LockContextValue | null>(null);

type LockProviderProps = {
  children: ReactNode;
  /** Horloge injectable pour les tests. */
  now?: () => number;
};

export function LockProvider({ children, now = Date.now }: LockProviderProps) {
  const { isBioConnexionActive, isBiometricSupported, isBiometricSet, onLogout } =
    useContext(AuthContext);
  const canUseBiometrics = isBioConnexionActive && isBiometricSupported && isBiometricSet;

  const [locked, setLocked] = useState(false);
  const [obscured, setObscured] = useState(false);
  const [autoLockMinutes, setAutoLockState] = useState<AutoLockMinutes>(DEFAULT_AUTO_LOCK);
  const backgroundAt = useRef<number | null>(null);
  const inactivityTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sans biométrie, il n'y a pas de déverrouillage possible : on déconnecte.
  const lock = useCallback(() => {
    if (canUseBiometrics) setLocked(true);
    else void onLogout();
  }, [canUseBiometrics, onLogout]);

  const lockRef = useRef(lock);
  useEffect(() => {
    lockRef.current = lock;
  }, [lock]);

  useEffect(() => {
    SecureStore.getItemAsync(AUTO_LOCK_KEY)
      .then((stored) => {
        const minutes = Number(stored);
        if (stored !== null && isAutoLock(minutes)) setAutoLockState(minutes);
      })
      .catch(() => undefined);
  }, []);

  const setAutoLockMinutes = useCallback((minutes: AutoLockMinutes) => {
    setAutoLockState(minutes);
    SecureStore.setItemAsync(AUTO_LOCK_KEY, String(minutes)).catch(() => undefined);
  }, []);

  const resetInactivityTimer = useCallback(() => {
    if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    inactivityTimer.current = setTimeout(
      () => lockRef.current(),
      Math.max(autoLockMinutes * 60_000, MIN_INACTIVITY_MS)
    );
  }, [autoLockMinutes]);

  useEffect(() => {
    if (locked) return;
    resetInactivityTimer();
    return () => {
      if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    };
  }, [locked, resetInactivityTimer]);

  useEffect(() => {
    const onChange = (state: AppStateStatus) => {
      if (state === "active") {
        setObscured(false);
        const since = backgroundAt.current;
        backgroundAt.current = null;
        if (since !== null && now() - since >= autoLockMinutes * 60_000) {
          lockRef.current();
        }
      } else {
        setObscured(true);
        if (backgroundAt.current === null) backgroundAt.current = now();
      }
    };
    const subscription = AppState.addEventListener("change", onChange);
    return () => subscription.remove();
  }, [autoLockMinutes, now]);

  // Masque l'app dans le multitâche et bloque les captures (builds de prod uniquement,
  // pour garder les captures d'écran possibles en développement).
  useEffect(() => {
    if (__DEV__) return;
    ScreenCapture.preventScreenCaptureAsync().catch(() => undefined);
    return () => {
      ScreenCapture.allowScreenCaptureAsync().catch(() => undefined);
    };
  }, []);

  const unlock = useCallback(async () => {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: i18n.t("lock:prompt"),
      cancelLabel: i18n.t("common:actions.cancel"),
      disableDeviceFallback: true,
    });
    if (result.success) {
      setLocked(false);
      return true;
    }
    return false;
  }, []);

  const value = useMemo(
    () => ({ locked, obscured, autoLockMinutes, setAutoLockMinutes, lock, unlock }),
    [locked, obscured, autoLockMinutes, setAutoLockMinutes, lock, unlock]
  );

  return (
    <LockContext.Provider value={value}>
      <View
        style={{ flex: 1 }}
        // Toute interaction relance le minuteur d'inactivité (sans capturer le geste).
        onStartShouldSetResponderCapture={() => {
          resetInactivityTimer();
          return false;
        }}
      >
        {children}
      </View>
    </LockContext.Provider>
  );
}

export function useLock(): LockContextValue {
  const context = useContext(LockContext);
  if (!context) throw new Error("useLock doit être utilisé dans un LockProvider.");
  return context;
}
