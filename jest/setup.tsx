/* Mocks globaux des modules natifs utilisés par l'app. */

// eslint-disable-next-line @typescript-eslint/no-require-imports
require("react-native-gesture-handler/jestSetup");

// Ligne « glissable » : rend le contenu et ses actions directement (pas d'animation en test).
jest.mock("react-native-gesture-handler/ReanimatedSwipeable", () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { View } = require("react-native");
  const methods = { close: jest.fn(), openLeft: jest.fn(), openRight: jest.fn(), reset: jest.fn() };
  const Swipeable = ({
    children,
    renderRightActions,
  }: {
    children: React.ReactNode;
    renderRightActions?: (p: unknown, t: unknown, m: typeof methods) => React.ReactNode;
  }) => (
    <View>
      {children}
      {renderRightActions?.({ value: 0 }, { value: 0 }, methods)}
    </View>
  );
  return { __esModule: true, default: Swipeable };
});

process.env.EXPO_PUBLIC_API_URL = "https://api.test.local/api";

// Langue du téléphone simulée en français ; les tests vérifient les textes français.
jest.mock("expo-localization", () => ({
  getLocales: jest.fn(() => [{ languageCode: "fr", languageTag: "fr-FR" }]),
}));
// eslint-disable-next-line @typescript-eslint/no-require-imports
const testI18n = require("../i18n").default;

// Stockage sécurisé en mémoire, remis à zéro entre les tests via __reset().
jest.mock("expo-secure-store", () => {
  let store: Record<string, string> = {};
  return {
    getItemAsync: jest.fn(async (key: string) => store[key] ?? null),
    setItemAsync: jest.fn(async (key: string, value: string) => {
      store[key] = value;
    }),
    deleteItemAsync: jest.fn(async (key: string) => {
      delete store[key];
    }),
    __reset: () => {
      store = {};
    },
  };
});

jest.mock("react-native-safe-area-context", () =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require("react-native-safe-area-context/jest/mock").default
);

jest.mock("expo-haptics", () => ({
  impactAsync: jest.fn(async () => undefined),
  selectionAsync: jest.fn(async () => undefined),
  notificationAsync: jest.fn(async () => undefined),
  ImpactFeedbackStyle: { Light: "light" },
  NotificationFeedbackType: { Success: "success", Warning: "warning" },
}));

jest.mock("expo-local-authentication", () => ({
  hasHardwareAsync: jest.fn(async () => true),
  isEnrolledAsync: jest.fn(async () => true),
  authenticateAsync: jest.fn(async () => ({ success: true })),
}));

jest.mock("react-native-toast-message", () => {
  const Toast = () => null;
  Toast.show = jest.fn();
  Toast.hide = jest.fn();
  return { __esModule: true, default: Toast };
});

// Aléa cryptographique (expo-crypto) fourni par le module crypto de Node.
jest.mock("expo-crypto", () => ({
  getRandomBytes: jest.fn((byteCount: number) =>
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    Uint8Array.from(require("crypto").randomBytes(byteCount))
  ),
}));

beforeEach(() => {
  if (testI18n.language !== "fr") void testI18n.changeLanguage("fr");
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require("expo-secure-store").__reset();
});
