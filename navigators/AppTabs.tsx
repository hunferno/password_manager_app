import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import type { ComponentProps } from "react";
import { useTranslation } from "react-i18next";
import GeneratorScreen from "../screens/generator/GeneratorScreen";
import HealthScreen from "../screens/health/HealthScreen";
import ChangePasswordScreen from "../screens/settings/ChangePasswordScreen";
import SettingsScreen from "../screens/settings/SettingsScreen";
import EditLoginScreen from "../screens/vault/EditLoginScreen";
import EditNoteScreen from "../screens/vault/EditNoteScreen";
import ItemDetailScreen from "../screens/vault/ItemDetailScreen";
import VaultScreen from "../screens/vault/VaultScreen";
import { fontFamily, useTheme } from "../theme";
import type { AppTabParamList, SettingsStackParamList, VaultStackParamList } from "./appTypes";

const Tab = createBottomTabNavigator<AppTabParamList>();
const VaultStack = createNativeStackNavigator<VaultStackParamList>();
const SettingsStack = createNativeStackNavigator<SettingsStackParamList>();

function VaultNavigator() {
  return (
    <VaultStack.Navigator screenOptions={{ headerShown: false }}>
      <VaultStack.Screen name="VaultHome" component={VaultScreen} />
      <VaultStack.Screen name="ItemDetail" component={ItemDetailScreen} />
      <VaultStack.Screen name="EditLogin" component={EditLoginScreen} options={{ presentation: "modal" }} />
      <VaultStack.Screen name="EditNote" component={EditNoteScreen} options={{ presentation: "modal" }} />
    </VaultStack.Navigator>
  );
}

function SettingsNavigator() {
  return (
    <SettingsStack.Navigator screenOptions={{ headerShown: false }}>
      <SettingsStack.Screen name="SettingsHome" component={SettingsScreen} />
      <SettingsStack.Screen name="ChangePassword" component={ChangePasswordScreen} />
    </SettingsStack.Navigator>
  );
}

type IconName = ComponentProps<typeof Ionicons>["name"];
const ICONS: Record<keyof AppTabParamList, [IconName, IconName]> = {
  VaultTab: ["lock-closed", "lock-closed-outline"],
  GeneratorTab: ["sparkles", "sparkles-outline"],
  HealthTab: ["pulse", "pulse-outline"],
  SettingsTab: ["settings", "settings-outline"],
};

export default function AppTabs() {
  const { colors } = useTheme();
  const { t } = useTranslation("ui");
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarLabelStyle: { fontFamily: fontFamily.medium, fontSize: 11 },
        tabBarIcon: ({ focused, color, size }) => (
          <Ionicons name={ICONS[route.name][focused ? 0 : 1]} size={size} color={color} />
        ),
      })}
    >
      <Tab.Screen name="VaultTab" component={VaultNavigator} options={{ title: t("tabs.vault") }} />
      <Tab.Screen name="GeneratorTab" component={GeneratorScreen} options={{ title: t("tabs.generator") }} />
      <Tab.Screen name="HealthTab" component={HealthScreen} options={{ title: t("tabs.health") }} />
      <Tab.Screen name="SettingsTab" component={SettingsNavigator} options={{ title: t("tabs.settings") }} />
    </Tab.Navigator>
  );
}
