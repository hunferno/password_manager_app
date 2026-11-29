import { DarkTheme, DefaultTheme, NavigationContainer, type Theme as NavTheme } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import { useContext, useMemo } from "react";
import { AppProvider } from "./context/appContext";
import { AuthContext } from "./context/authContext";
import { LockProvider } from "./features/lock/LockContext";
import { LockOverlay } from "./features/lock/LockOverlay";
import { VaultProvider } from "./features/vault/VaultContext";
import AppTabs from "./navigators/AppTabs";
import AuthNavigator from "./navigators/AuthNavigator";
import { fontFamily, useTheme } from "./theme";

/** Thème React Navigation dérivé de nos tokens (fonds, cartes, bordures). */
function useNavigationTheme(): NavTheme {
  const { scheme, colors } = useTheme();
  return useMemo(() => {
    const base = scheme === "dark" ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: colors.primary,
        background: colors.background,
        card: colors.surface,
        text: colors.text,
        border: colors.border,
        notification: colors.danger,
      },
      fonts: {
        regular: { fontFamily: fontFamily.regular, fontWeight: "400" },
        medium: { fontFamily: fontFamily.medium, fontWeight: "500" },
        bold: { fontFamily: fontFamily.semibold, fontWeight: "600" },
        heavy: { fontFamily: fontFamily.bold, fontWeight: "700" },
      },
    };
  }, [scheme, colors]);
}

const Navigation = () => {
  const { authState } = useContext(AuthContext);
  const navigationTheme = useNavigationTheme();
  const { scheme } = useTheme();

  return (
    <NavigationContainer theme={navigationTheme}>
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />
      {authState.authenticated ? (
        <AppProvider>
          <VaultProvider>
            <LockProvider>
              <AppTabs />
              <LockOverlay />
            </LockProvider>
          </VaultProvider>
        </AppProvider>
      ) : (
        <AuthNavigator />
      )}
    </NavigationContainer>
  );
};

export default Navigation;
