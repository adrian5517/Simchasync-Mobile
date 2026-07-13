import { useEffect, useRef } from "react";
import { Animated, View, Text } from "react-native";
import { classic, fontFamily, spacing } from "@/theme/tokens";

/**
 * "SimchaSync" wordmark with flanking gold rules. Fades/slides in on mount,
 * then the rules breathe with a slow opacity pulse — subtle, ambient motion
 * (RN Animated only; no Reanimated worklets involved).
 */
export function AuthWordmark() {
  const entrance = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    Animated.timing(entrance, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1800, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.5, duration: 1800, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [entrance, pulse]);

  return (
    <Animated.View
      style={{
        opacity: entrance,
        transform: [
          {
            translateY: entrance.interpolate({ inputRange: [0, 1], outputRange: [-12, 0] }),
          },
        ],
        alignItems: "center",
        marginBottom: spacing.xl,
      }}
    >
      <Text
        style={{
          fontSize: 30,
          fontFamily: fontFamily.bold,
          color: classic.gold,
          letterSpacing: 1.5,
        }}
      >
        SimchaSync
      </Text>
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm, marginTop: spacing.sm }}>
        <Animated.View style={{ width: 56, height: 1, backgroundColor: classic.goldLight, opacity: pulse }} />
        <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: classic.gold, transform: [{ rotate: "45deg" }] }} />
        <Animated.View style={{ width: 56, height: 1, backgroundColor: classic.goldLight, opacity: pulse }} />
      </View>
    </Animated.View>
  );
}
