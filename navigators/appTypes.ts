import type { NavigatorScreenParams } from "@react-navigation/native";
import type { VaultItem } from "../features/vault/vaultTypes";

type ItemRef = { kind: VaultItem["kind"]; id: string };

export type VaultStackParamList = {
  VaultHome: undefined;
  ItemDetail: ItemRef;
  EditLogin: { id?: string } | undefined;
  EditNote: { id?: string } | undefined;
};

export type SettingsStackParamList = {
  SettingsHome: undefined;
  ChangePassword: undefined;
};

export type AppTabParamList = {
  VaultTab: NavigatorScreenParams<VaultStackParamList> | undefined;
  GeneratorTab: undefined;
  HealthTab: undefined;
  SettingsTab: NavigatorScreenParams<SettingsStackParamList> | undefined;
};
