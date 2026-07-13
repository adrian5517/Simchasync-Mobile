import { Pressable, Text, Image } from "react-native";
import { classic, radius, spacing, fontFamily, touchTarget } from "@/theme/tokens";

/**
 * Google sign-in button (official G logo, outlined style per Google's
 * branding guidelines). Visual + tap-ready, but the actual OAuth flow isn't
 * wired yet — it needs Google Cloud credentials and the native
 * @react-native-google-signin module (EAS rebuild), tracked as its own task.
 */
export function GoogleButton({ label, onPress }: { label: string; onPress?: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: spacing.sm,
        minHeight: touchTarget.minHeight,
        borderRadius: radius.md,
        borderWidth: 1.5,
        borderColor: classic.borderOnCream,
        backgroundColor: pressed ? classic.cream : "#FFFFFF",
      })}
    >
      <Image
        source={require("../../assets/google-g-logo.png")}
        style={{ width: 20, height: 20 }}
        accessibilityIgnoresInvertColors
      />
      <Text style={{ color: classic.navy, fontFamily: fontFamily.semiBold, fontSize: 15 }}>{label}</Text>
    </Pressable>
  );
}
