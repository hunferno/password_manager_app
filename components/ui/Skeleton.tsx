import { useEffect, useState } from "react";
import { Animated, type DimensionValue, type StyleProp, type ViewStyle } from "react-native";
import { useTheme } from "../../theme";

export type SkeletonProps = {
  width?: DimensionValue;
  height?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
};

/** Bloc de chargement pulsé, ignoré par les lecteurs d'écran. */
export function Skeleton({ width = "100%", height = 14, radius, style }: SkeletonProps) {
  const theme = useTheme();
  const [opacity] = useState(() => new Animated.Value(0.5));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.5, duration: 700, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      testID="skeleton"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        {
          width,
          height,
          borderRadius: radius ?? theme.radius.sm,
          backgroundColor: theme.colors.skeleton,
          opacity,
        },
        style,
      ]}
    />
  );
}

/** Ligne de liste fantôme (avatar + 2 lignes de texte). */
export function ListItemSkeleton() {
  const { spacing, radius } = useTheme();
  return (
    <Animated.View
      style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.lg }}
    >
      <Skeleton width={40} height={40} radius={radius.md} />
      <Animated.View style={{ flex: 1, gap: spacing.sm }}>
        <Skeleton width="55%" />
        <Skeleton width="35%" height={12} />
      </Animated.View>
    </Animated.View>
  );
}
