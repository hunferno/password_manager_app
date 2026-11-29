import { useContext, useEffect } from "react";
import { LogBox, Platform } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { configureReanimatedLogger } from "react-native-reanimated";
import { SafeAreaProvider } from "react-native-safe-area-context";
import * as NavigationBar from "expo-navigation-bar";
import * as SplashScreen from "expo-splash-screen";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { AuthContext, AuthProvider } from "./context/authContext";
import Navigation from "./Navigation";
import { ThemedToast } from "./components/ui";
import DesignSystemGallery from "./screens/dev/DesignSystemGallery";
import { ThemeProvider, useAppFonts } from "./theme";

// Désactive le warning "Reading from value during component render" émis par
// @gorhom/bottom-sheet (lecture de shared values pendant le rendu).
configureReanimatedLogger({ strict: false });

// Masque le warning de dépréciation InteractionManager (provenant d'une dépendance).
LogBox.ignoreLogs(["InteractionManager has been deprecated"]);

// Garde le splash affiché tant que les polices ne sont pas chargées.
SplashScreen.preventAutoHideAsync().catch(() => undefined);

/** Galerie des composants, en dev uniquement : EXPO_PUBLIC_DESIGN_GALLERY=1. */
const SHOW_DESIGN_GALLERY =
  __DEV__ && process.env.EXPO_PUBLIC_DESIGN_GALLERY === "1";

/** Réapplique la barre de navigation masquée à chaque changement d'état (connexion, déconnexion, redirection). */
function KeepNavBarHidden() {
  const { authState } = useContext(AuthContext);

  useEffect(() => {
    if (Platform.OS === "android") {
      NavigationBar.setVisibilityAsync("hidden");
    }
  }, [authState.authenticated]);

  return null;
}

export default function App() {
  const fontsReady = useAppFonts();

  useEffect(() => {
    if (fontsReady) SplashScreen.hideAsync().catch(() => undefined);
  }, [fontsReady]);

  if (!fontsReady) return null;

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <GestureHandlerRootView style={{ flex: 1 }}>
          {SHOW_DESIGN_GALLERY ? (
            <DesignSystemGallery />
          ) : (
            <BottomSheetModalProvider>
              <AuthProvider>
                <KeepNavBarHidden />
                <Navigation />
              </AuthProvider>
            </BottomSheetModalProvider>
          )}
          <ThemedToast />
        </GestureHandlerRootView>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
