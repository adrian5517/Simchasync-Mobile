import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter, Link } from "expo-router";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage, interpolate } from "@/contexts/LanguageContext";
import { classic, spacing, radius, fontFamily, touchTarget } from "@/theme/tokens";
import { ClassicBackground } from "@/components/ClassicBackground";
import { AnimatedCard } from "@/components/AnimatedCard";
import { AuthWordmark } from "@/components/AuthWordmark";

const MIN_PASSWORD_LENGTH = 8;

export default function ResetPasswordScreen() {
  const router = useRouter();
  const { session, isLoading } = useAuth();
  const { t } = useLanguage();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [focusedField, setFocusedField] = useState<"password" | "confirm" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const passwordsMatch = password === confirmPassword;
  const isPasswordTooShort = password.length > 0 && password.length < MIN_PASSWORD_LENGTH;
  const isSubmitDisabled =
    isSubmitting || !password || !confirmPassword || !passwordsMatch || isPasswordTooShort;

  const handleSubmit = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw updateError;
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't update password");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getInputStyle = (field: "password" | "confirm") => ({
    minHeight: touchTarget.minHeight,
    borderWidth: 1.5,
    borderColor: focusedField === field ? classic.gold : classic.borderOnCream,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    fontSize: 16,
    fontFamily: fontFamily.regular,
    color: classic.navy,
    backgroundColor: classic.cream,
  });

  return (
    <ClassicBackground>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={{ flex: 1, justifyContent: "center", paddingHorizontal: spacing.lg }}>
          <AuthWordmark />

          <AnimatedCard backgroundColor={classic.cardBackground}>
            <View style={{ gap: spacing.sm }}>
              <Text
                style={{
                  fontSize: 26,
                  fontFamily: fontFamily.bold,
                  color: classic.navy,
                  marginBottom: spacing.xs,
                }}
              >
                {t.auth.newPasswordTitle}
              </Text>
              <Text
                style={{
                  fontSize: 15,
                  fontFamily: fontFamily.regular,
                  color: classic.mutedOnCream,
                  marginBottom: spacing.md,
                }}
              >
                {t.auth.newPasswordSubtitle}
              </Text>

              {isLoading ? (
                <ActivityIndicator color={classic.gold} />
              ) : !session ? (
                // Recovery link expired/invalid, or opened directly without a link
                <>
                  <Text style={{ fontSize: 14, fontFamily: fontFamily.medium, color: "#B4232A", lineHeight: 21 }}>
                    This reset link is invalid or has expired. Request a new one.
                  </Text>
                  <Link href="/forgot-password" asChild>
                    <Pressable
                      accessibilityRole="button"
                      style={{ marginTop: spacing.md, alignItems: "center", minHeight: 44, justifyContent: "center" }}
                    >
                      <Text style={{ color: classic.gold, fontFamily: fontFamily.semiBold, fontSize: 14 }}>
                        {t.auth.forgotPassword}
                      </Text>
                    </Pressable>
                  </Link>
                </>
              ) : (
                <>
                  <View style={{ gap: spacing.xs }}>
                    <Text style={{ fontSize: 14, fontFamily: fontFamily.medium, color: classic.navy }}>
                      {t.auth.newPassword}
                    </Text>
                    <View style={{ position: "relative", justifyContent: "center" }}>
                      <TextInput
                        value={password}
                        onChangeText={setPassword}
                        onFocus={() => setFocusedField("password")}
                        onBlur={() => setFocusedField(null)}
                        placeholder="At least 8 characters"
                        placeholderTextColor={classic.mutedOnCream}
                        secureTextEntry={!isPasswordVisible}
                        autoComplete="password-new"
                        textContentType="newPassword"
                        accessibilityLabel={t.auth.newPassword}
                        style={[getInputStyle("password"), { paddingRight: 64 }]}
                      />
                      <Pressable
                        onPress={() => setIsPasswordVisible((v) => !v)}
                        hitSlop={12}
                        accessibilityRole="button"
                        accessibilityLabel={isPasswordVisible ? t.auth.hide : t.auth.show}
                        style={{ position: "absolute", right: spacing.md, minHeight: 44, minWidth: 44, alignItems: "center", justifyContent: "center" }}
                      >
                        <Text style={{ color: classic.gold, fontFamily: fontFamily.semiBold, fontSize: 14 }}>
                          {isPasswordVisible ? t.auth.hide : t.auth.show}
                        </Text>
                      </Pressable>
                    </View>
                    {isPasswordTooShort && (
                      <Text style={{ color: "#B4232A", fontFamily: fontFamily.regular, fontSize: 13 }}>
                        {interpolate(t.auth.passwordTooShort, { min: MIN_PASSWORD_LENGTH })}
                      </Text>
                    )}
                  </View>

                  <View style={{ gap: spacing.xs, marginTop: spacing.sm }}>
                    <Text style={{ fontSize: 14, fontFamily: fontFamily.medium, color: classic.navy }}>
                      {t.auth.confirmPassword}
                    </Text>
                    <TextInput
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      onFocus={() => setFocusedField("confirm")}
                      onBlur={() => setFocusedField(null)}
                      placeholder="Re-enter your password"
                      placeholderTextColor={classic.mutedOnCream}
                      secureTextEntry={!isPasswordVisible}
                      autoComplete="password-new"
                      textContentType="newPassword"
                      accessibilityLabel={t.auth.confirmPassword}
                      style={getInputStyle("confirm")}
                    />
                    {!passwordsMatch && confirmPassword.length > 0 && (
                      <Text style={{ color: "#B4232A", fontFamily: fontFamily.regular, fontSize: 13 }}>
                        {t.auth.passwordsDontMatch}
                      </Text>
                    )}
                  </View>

                  {error && (
                    <Text
                      role="alert"
                      style={{ color: "#B4232A", fontFamily: fontFamily.medium, fontSize: 14, marginTop: spacing.xs }}
                    >
                      {error}
                    </Text>
                  )}

                  <Pressable
                    onPress={handleSubmit}
                    disabled={isSubmitDisabled}
                    accessibilityRole="button"
                    accessibilityState={{ disabled: isSubmitDisabled }}
                    style={({ pressed }) => ({
                      backgroundColor: isSubmitDisabled ? classic.borderOnCream : pressed ? classic.goldLight : classic.gold,
                      borderRadius: radius.md,
                      minHeight: touchTarget.minHeight,
                      alignItems: "center",
                      justifyContent: "center",
                      marginTop: spacing.md,
                      transform: [{ scale: pressed && !isSubmitDisabled ? 0.98 : 1 }],
                    })}
                  >
                    {isSubmitting ? (
                      <ActivityIndicator color={classic.onGold} />
                    ) : (
                      <Text style={{ color: classic.onGold, fontFamily: fontFamily.semiBold, fontSize: 16 }}>
                        {t.auth.savePassword}
                      </Text>
                    )}
                  </Pressable>
                </>
              )}
            </View>
          </AnimatedCard>
        </View>
      </KeyboardAvoidingView>
    </ClassicBackground>
  );
}
