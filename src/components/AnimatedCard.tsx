import { useEffect, useRef } from "react";
import { Animated } from "react-native";
import type { PropsWithChildren } from "react";
import { colors, radius, spacing } from "@/theme/tokens";

export function AnimatedCard({
  translucent,
  backgroundColor,
  children,
}: PropsWithChildren<{ translucent?: boolean; backgroundColor?: string }>) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacity, translateY]);

  return (
    <Animated.View style={{ opacity, transform: [{ translateY }] }}>
      <Animated.View
        style={{
          backgroundColor: backgroundColor ?? (translucent ? colors.cardTranslucent : colors.background),
          borderRadius: radius.xl,
          padding: spacing.lg,
          shadowColor: "#0F172A",
          shadowOffset: { width: 0, height: 12 },
          shadowOpacity: 0.08,
          shadowRadius: 24,
          elevation: 4,
        }}
      >
        {children}
      </Animated.View>
    </Animated.View>
  );
}
