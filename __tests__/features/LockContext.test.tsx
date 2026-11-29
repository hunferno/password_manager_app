import { act, render, renderHook, screen, userEvent } from "@testing-library/react-native";
import * as LocalAuthentication from "expo-local-authentication";
import * as SecureStore from "expo-secure-store";
import type { ReactNode } from "react";
import { AppState, type AppStateStatus } from "react-native";
import { AuthContext } from "../../context/authContext";
import { LockProvider, useLock } from "../../features/lock/LockContext";
import { LockOverlay } from "../../features/lock/LockOverlay";
import { createAuthValue } from "../test-utils/auth";

let appStateListener: ((state: AppStateStatus) => void) | undefined;

beforeEach(() => {
  jest.useFakeTimers();
  jest.spyOn(AppState, "addEventListener").mockImplementation((_type, listener) => {
    appStateListener = listener as (state: AppStateStatus) => void;
    return { remove: jest.fn() } as never;
  });
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

const setup = async (authOverrides = {}) => {
  let clock = 0;
  const auth = createAuthValue({ isBioConnexionActive: true, ...authOverrides });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <AuthContext.Provider value={auth}>
      <LockProvider now={() => clock}>{children}</LockProvider>
    </AuthContext.Provider>
  );
  const utils = await renderHook(() => useLock(), { wrapper });
  return { ...utils, auth, advanceClock: (ms: number) => (clock += ms) };
};

const goBackground = async () => act(async () => appStateListener?.("background"));
const goActive = async () => act(async () => appStateListener?.("active"));

describe("LockProvider", () => {
  it("masque l'app hors premier plan", async () => {
    const { result } = await setup();
    await goBackground();
    expect(result.current.obscured).toBe(true);
    await goActive();
    expect(result.current.obscured).toBe(false);
  });

  it("verrouille au retour si le délai est dépassé", async () => {
    const { result, advanceClock } = await setup();
    expect(result.current.autoLockMinutes).toBe(5);

    await goBackground();
    advanceClock(4 * 60_000);
    await goActive();
    expect(result.current.locked).toBe(false);

    await goBackground();
    advanceClock(5 * 60_000);
    await goActive();
    expect(result.current.locked).toBe(true);
  });

  it("déconnecte au lieu de verrouiller sans biométrie", async () => {
    const { result, auth, advanceClock } = await setup({ isBioConnexionActive: false });
    await act(async () => result.current.setAutoLockMinutes(0));
    await goBackground();
    advanceClock(1);
    await goActive();
    expect(result.current.locked).toBe(false);
    expect(auth.onLogout).toHaveBeenCalled();
  });

  it("verrouille après une période d'inactivité au premier plan", async () => {
    const { result } = await setup();
    await act(async () => {
      jest.advanceTimersByTime(5 * 60_000);
    });
    expect(result.current.locked).toBe(true);
  });

  it("mémorise le délai choisi", async () => {
    const { result } = await setup();
    await act(async () => result.current.setAutoLockMinutes(15));
    expect(result.current.autoLockMinutes).toBe(15);
    expect(await SecureStore.getItemAsync("auto_lock_minutes")).toBe("15");
  });

  it("déverrouille après une authentification biométrique réussie", async () => {
    const { result } = await setup();
    await act(async () => result.current.lock());
    expect(result.current.locked).toBe(true);

    jest.mocked(LocalAuthentication.authenticateAsync).mockResolvedValueOnce({ success: false, error: "user_cancel" });
    await act(async () => {
      expect(await result.current.unlock()).toBe(false);
    });
    expect(result.current.locked).toBe(true);

    await act(async () => {
      expect(await result.current.unlock()).toBe(true);
    });
    expect(result.current.locked).toBe(false);
  });
});

describe("LockOverlay", () => {
  it("affiche l'écran de verrouillage et propose de déverrouiller", async () => {
    jest.useRealTimers();
    const auth = createAuthValue({ isBioConnexionActive: true });
    let lockFn: () => void = () => undefined;
    const Capture = () => {
      lockFn = useLock().lock;
      return null;
    };
    await render(
      <AuthContext.Provider value={auth}>
        <LockProvider>
          <Capture />
          <LockOverlay />
        </LockProvider>
      </AuthContext.Provider>
    );
    expect(screen.queryByText("Votre coffre est verrouillé.")).toBeNull();

    jest.mocked(LocalAuthentication.authenticateAsync).mockResolvedValueOnce({ success: false, error: "user_cancel" });
    await act(async () => lockFn());
    expect(screen.getByText("Votre coffre est verrouillé.")).toBeOnTheScreen();

    await userEvent.setup().press(screen.getByRole("button", { name: "Déverrouiller" }));
    expect(screen.queryByText("Votre coffre est verrouillé.")).toBeNull();
  });
});
