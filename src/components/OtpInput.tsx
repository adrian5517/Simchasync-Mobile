import { useRef, useState } from "react";
import { Pressable, TextInput, Text, View } from "react-native";
import { classic, fontFamily, radius, spacing } from "@/theme/tokens";

/**
 * One-box-per-digit OTP field: a single hidden TextInput holds the real value
 * (so paste and the system's one-time-code autofill still work), while six
 * styled boxes render the digits. The active box gets the gold focus ring.
 */
export function OtpInput({
  value,
  onChange,
  length = 6,
  accessibilityLabel,
}: {
  value: string;
  onChange: (code: string) => void;
  length?: number;
  accessibilityLabel: string;
}) {
  const inputRef = useRef<TextInput>(null);
  const [isFocused, setIsFocused] = useState(false);
  const activeIndex = Math.min(value.length, length - 1);

  return (
    <Pressable
      onPress={() => inputRef.current?.focus()}
      accessibilityRole="none"
      accessibilityLabel={accessibilityLabel}
    >
      <View style={{ flexDirection: "row", justifyContent: "center", gap: spacing.sm }}>
        {Array.from({ length }).map((_, i) => {
          const isActive = isFocused && i === activeIndex && value.length < length;
          const filled = i < value.length;
          return (
            <View
              key={i}
              style={{
                width: 46,
                height: 56,
                borderRadius: radius.md,
                borderWidth: isActive ? 2 : 1.5,
                borderColor: isActive ? classic.gold : filled ? classic.navy : classic.borderOnCream,
                backgroundColor: classic.cream,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 24, fontFamily: fontFamily.bold, color: classic.navy }}>
                {value[i] ?? ""}
              </Text>
            </View>
          );
        })}
      </View>
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={(v) => onChange(v.replace(/\D/g, "").slice(0, length))}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={length}
        caretHidden
        // Kept invisible but focusable — renders behind the boxes.
        style={{ position: "absolute", opacity: 0.01, top: 0, left: 0, right: 0, height: 56 }}
        accessibilityLabel={accessibilityLabel}
      />
    </Pressable>
  );
}
