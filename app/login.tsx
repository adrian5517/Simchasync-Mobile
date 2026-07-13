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
import { Redirect, Link } from "expo-router";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { classic, spacing, radius, fontFamily, touchTarget } from "@/theme/tokens";
import { ClassicBackground } from "@/components/ClassicBackground";
import { AnimatedCard } from "@/components/AnimatedCard";
import { AuthWordmark } from "@/components/AuthWordmark";
import { GoogleButton } from "@/components/GoogleButton";

export default function LoginScreen() {
  const { session, isLoading, signInWithPassword, signInWithGoogle } = useAuth();
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [focusedField, setFocusedField] = useState<"email" | "password" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isLoading) {
    return (
      <ClassicBackground>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <ActivityIndicator color={classic.gold} />
        </View>
      </ClassicBackground>
    );
  }

  if (session) {
    return <Redirect href="/" />;
  }

  const isSubmitDisabled = isSubmitting || !email || !password;

  const handleSubmit = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      await signInWithPassword(email.trim(), password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getInputStyle = (field: "email" | "password") => ({
    minHeight: touchTarget.minHeight,
    borderWidth: 2,
    borderColor: focusedField === field ? classic.gold : classic.borderOnCream,
    borderRadius: radius.lg,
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
                  fontSize: 30,
                  fontFamily: fontFamily.bold,
                  color: classic.navy,
                  marginBottom: spacing.xs,
                  textAlign: "center",
                }}
              >
                {t.auth.welcomeBack}
              </Text>
              <Text
                style={{
                  fontSize: 15,
                  fontFamily: fontFamily.regular,
                  color: classic.mutedOnCream,
                  marginBottom: spacing.md,
                }}
              >
                {t.auth.signInSubtitle}
              </Text>

              <View style={{ gap: spacing.xs }}>
                <Text style={{ fontSize: 14, fontFamily: fontFamily.medium, color: classic.navy }}>
                  {t.auth.email}
                </Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  onFocus={() => setFocusedField("email")}
                  onBlur={() => setFocusedField(null)}
                  placeholder="email@example.com"
                  placeholderTextColor={classic.mutedOnCream}
                  autoCapitalize="none"
                  autoComplete="email"
                  textContentType="emailAddress"
                  keyboardType="email-address"
                  accessibilityLabel={t.auth.email}
                  style={getInputStyle("email")}
                />
              </View>

              <View style={{ gap: spacing.xs, marginTop: spacing.sm }}>
                <Text style={{ fontSize: 14, fontFamily: fontFamily.medium, color: classic.navy }}>
                  {t.auth.password}
                </Text>
                <View style={{ position: "relative", justifyContent: "center" }}>
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    onFocus={() => setFocusedField("password")}
                    onBlur={() => setFocusedField(null)}
                    placeholder="••••••••"
                    placeholderTextColor={classic.mutedOnCream}
                    secureTextEntry={!isPasswordVisible}
                    autoComplete="password"
                    textContentType="password"
                    accessibilityLabel={t.auth.password}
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
              </View>

              <Link href="/forgot-password" asChild>
                <Pressable
                  accessibilityRole="button"
                  hitSlop={8}
                  style={{ alignSelf: "flex-end", minHeight: 32, justifyContent: "center" }}
                >
                  <Text style={{ color: classic.gold, fontFamily: fontFamily.semiBold, fontSize: 13 }}>
                    {t.auth.forgotPassword}
                  </Text>
                </Pressable>
              </Link>

              {error && (
                <Text
                  role="alert"
                  style={{
                    color: "#B4232A",
                    fontFamily: fontFamily.medium,
                    fontSize: 14,
                    marginTop: spacing.xs,
                  }}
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
                  <Text style={{ color: classic.onGold, fontFamily: fontFamily.semiBold, fontSize: 16, letterSpacing: 0.3 }}>
                    {t.auth.signIn}
                  </Text>
                )}
              </Pressable>

              <View style={{ flexDirection: "row", alignItems: "center", marginVertical: spacing.md, gap: spacing.sm }}>
                <View style={{ flex: 1, height: 1, backgroundColor: classic.borderOnCream }} />
                <Text style={{ color: classic.mutedOnCream, fontFamily: fontFamily.regular, fontSize: 12 }}>
                  {t.auth.orContinueWith}
                </Text>
                <View style={{ flex: 1, height: 1, backgroundColor: classic.borderOnCream }} />
              </View>

              <GoogleButton
                label={t.auth.continueWithGoogle}
                onPress={async () => {
                  setError(null);
                  try {
                    await signInWithGoogle();
                  } catch (err) {
                    setError(err instanceof Error ? err.message : "Google sign-in failed");
                  }
                }}
              />

              <Link href="/signup" asChild>
                <Pressable
                  accessibilityRole="button"
                  style={{ marginTop: spacing.md, alignItems: "center", minHeight: 44, justifyContent: "center" }}
                >
                  <Text style={{ color: classic.mutedOnCream, fontFamily: fontFamily.regular, fontSize: 14 }}>
                    {t.auth.noAccount}{" "}
                    <Text style={{ color: classic.gold, fontFamily: fontFamily.semiBold }}>{t.auth.signUp}</Text>
                  </Text>
                </Pressable>
              </Link>
            </View>
          </AnimatedCard>
        </View>
      </KeyboardAvoidingView>
    </ClassicBackground>
  );
}
