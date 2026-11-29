import { StyleSheet, View } from "react-native";
import { useTheme } from "../../theme";
import { AppText } from "./AppText";

/** Première lettre ou chiffre du nom, en majuscule ("?" si aucun). */
export function getInitial(name: string): string {
  const match = name.trim().match(/[\p{L}\p{N}]/u);
  return match ? match[0].toLocaleUpperCase("fr-FR") : "?";
}

/** Index de couleur stable pour un nom donné (même site = même couleur). */
export function getAvatarIndex(name: string, paletteSize: number): number {
  // Hachage FNV-1a 32 bits : bonne répartition même pour des noms courts.
  const key = name.trim().toLowerCase();
  let hash = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0) % paletteSize;
}

export type AvatarProps = { name: string; size?: number };

export function Avatar({ name, size = 40 }: AvatarProps) {
  const { avatars } = useTheme();
  const { bg, fg } = avatars[getAvatarIndex(name, avatars.length)];
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: size * 0.3, backgroundColor: bg },
      ]}
    >
      <AppText variant="headline" style={{ color: fg, fontSize: size * 0.42, lineHeight: size * 0.5 }}>
        {getInitial(name)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: { alignItems: "center", justifyContent: "center" },
});
