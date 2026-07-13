import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { Link, useRouter } from "expo-router";
import { supabase } from "@/lib/supabase";
import { useLanguage, interpolate } from "@/contexts/LanguageContext";
import { classic, spacing, radius, fontFamily, touchTarget } from "@/theme/tokens";
import { ClassicBackground } from "@/components/ClassicBackground";
import { AnimatedCard } from "@/components/AnimatedCard";
import { AuthWordmark } from "@/components/AuthWordmark";
import { OtpInput } from "@/components/OtpInput";

const MIN_PASSWORD_LENGTH = 8;
const CODE_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 60;

// Keeps the emailed link path working too, alongside the in-app code.
const RESET_REDIRECT_URL = "simchasync://reset-password";

type Step = "request" | "code" | "password";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { t } = useLanguage();
  const [step, setStep] = useState<Step>("request");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => setResendCooldown((s) => s - 1), 1000);
    return () => clearInterval(timer);
  }, [resendCooldown > 0]);

  // Translate raw Supabase/auth errors into friendly, actionable messages.
  const friendlyError = (err: unknown): string => {
    const msg = err instanceof Error ? err.message : String(err);
    const lower = msg.toLowerCase();
    if (lower.includes("expired") || lower.includes("invalid")) return t.auth.invalidOrExpiredCode;
    if (lower.includes("security purposes") || lower.includes("rate limit") || lower.includes("too many"))
      return t.auth.tooManyRequests;
    if (lower.includes("network") || lower.includes("fetch") || lower.includes("connection"))
      return t.auth.networkError;
    return msg;
  };

  const inputStyle = (field: string) => ({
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

  const goldButton = (disabled: boolean) => ({ pressed }: { pressed: boolean }) => ({
    backgroundColor: disabled ? classic.borderOnCream : pressed ? classic.goldLight : classic.gold,
    borderRadius: radius.md,
    minHeight: touchTarget.minHeight,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    marginTop: spacing.md,
  });

  const sendCode = async () => {
    setError(null);
    setNotice(null);
    setIsSubmitting(true);
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: RESET_REDIRECT_URL,
      });
      if (resetError) throw resetError;
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
      if (step === "code") {
        setNotice(t.auth.codeResent);
        setCode("");
      } else {
        setStep("code");
      }
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const verifyCode = async () => {
    setError(null);
    setNotice(null);
    setIsSubmitting(true);
    try {
      const { error: otpError } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token: code.trim(),
        type: "recovery",
      });
      if (otpError) throw otpError;
      setStep("password");
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const passwordsMatch = password === confirmPassword;
  const isPasswordTooShort = password.length > 0 && password.length < MIN_PASSWORD_LENGTH;
  const isSaveDisabled =
    isSubmitting || !password || !confirmPassword || !passwordsMatch || isPasswordTooShort;

  const savePassword = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw updateError;
      router.replace("/");
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const subtitle =
    step === "request"
      ? t.auth.resetPasswordSubtitle
      : step === "code"
        ? interpolate(t.auth.codeSentTo, { email: email.trim() })
        : t.auth.newPasswordSubtitle;

  return (
    <ClassicBackground>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", paddingHorizontal: spacing.lg, paddingVertical: spacing.xl }}>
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
                {step === "password" ? t.auth.newPasswordTitle : t.auth.resetPasswordTitle}
              </Text>
              <Text
                style={{
                  fontSize: 15,
                  fontFamily: fontFamily.regular,
                  color: classic.mutedOnCream,
                  marginBottom: spacing.md,
                }}
              >
                {subtitle}
              </Text>

              {step === "request" && (
                <>
                  <View style={{ gap: spacing.xs }}>
                    <Text style={{ fontSize: 14, fontFamily: fontFamily.medium, color: classic.navy }}>
                      {t.auth.email}
                    </Text>
                    <TextInput
                      value={email}
                      onChangeText={setEmail}
                      onFocus={() => setFocusedField("email")}
                      onBlur={() => setFocusedField(null)}
                      placeholder="you@example.com"
                      placeholderTextColor={classic.mutedOnCream}
                      autoCapitalize="none"
                      autoComplete="email"
                      textContentType="emailAddress"
                      keyboardType="email-address"
                      accessibilityLabel={t.auth.email}
                      style={inputStyle("email")}
                    />
                  </View>

                  {error && (
                    <Text role="alert" style={{ color: "#B4232A", fontFamily: fontFamily.medium, fontSize: 14, marginTop: spacing.xs }}>
                      {error}
                    </Text>
                  )}

                  <Pressable
                    onPress={sendCode}
                    disabled={isSubmitting || !email}
                    accessibilityRole="button"
                    accessibilityState={{ disabled: isSubmitting || !email }}
                    style={goldButton(isSubmitting || !email)}
                  >
                    {isSubmitting ? (
                      <ActivityIndicator color={classic.onGold} />
                    ) : (
                      <Text style={{ color: classic.onGold, fontFamily: fontFamily.semiBold, fontSize: 16 }}>
                        {t.auth.sendResetLink}
                      </Text>
                    )}
                  </Pressable>
                </>
              )}

              {step === "code" && (
                <>
                  <OtpInput value={code} onChange={setCode} length={CODE_LENGTH} accessibilityLabel={t.auth.resetCode} />

                  {notice && (
                    <Text style={{ color: classic.navy, fontFamily: fontFamily.medium, fontSize: 13, textAlign: "center", marginTop: spacing.sm }}>
                      {notice}
                    </Text>
                  )}
                  {error && (
                    <Text role="alert" style={{ color: "#B4232A", fontFamily: fontFamily.medium, fontSize: 14, textAlign: "center", marginTop: spacing.sm }}>
                      {error}
                    </Text>
                  )}

                  <Pressable
                    onPress={verifyCode}
                    disabled={isSubmitting || code.length !== CODE_LENGTH}
                    accessibilityRole="button"
                    accessibilityState={{ disabled: isSubmitting || code.length !== CODE_LENGTH }}
                    style={goldButton(isSubmitting || code.length !== CODE_LENGTH)}
                  >
                    {isSubmitting ? (
                      <ActivityIndicator color={classic.onGold} />
                    ) : (
                      <Text style={{ color: classic.onGold, fontFamily: fontFamily.semiBold, fontSize: 16 }}>
                        {t.auth.verifyCode}
                      </Text>
                    )}
                  </Pressable>

                  <Pressable
                    onPress={sendCode}
                    disabled={isSubmitting || resendCooldown > 0}
                    accessibilityRole="button"
                    accessibilityState={{ disabled: isSubmitting || resendCooldown > 0 }}
                    style={{ marginTop: spacing.sm, alignItems: "center", minHeight: 44, justifyContent: "center" }}
                  >
                    <Text
                      style={{
                        color: resendCooldown > 0 ? classic.mutedOnCream : classic.gold,
                        fontFamily: fontFamily.semiBold,
                        fontSize: 14,
                      }}
                    >
                      {resendCooldown > 0
                        ? interpolate(t.auth.resendIn, { seconds: resendCooldown })
                        : t.auth.resendCode}
                    </Text>
                  </Pressable>
                </>
              )}

              {step === "password" && (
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
                        style={[inputStyle("password"), { paddingRight: 64 }]}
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
                      style={inputStyle("confirm")}
                    />
                    {!passwordsMatch && confirmPassword.length > 0 && (
                      <Text style={{ color: "#B4232A", fontFamily: fontFamily.regular, fontSize: 13 }}>
                        {t.auth.passwordsDontMatch}
                      </Text>
                    )}
                  </View>

                  {error && (
                    <Text role="alert" style={{ color: "#B4232A", fontFamily: fontFamily.medium, fontSize: 14, marginTop: spacing.xs }}>
                      {error}
                    </Text>
                  )}

                  <Pressable
                    onPress={savePassword}
                    disabled={isSaveDisabled}
                    accessibilityRole="button"
                    accessibilityState={{ disabled: isSaveDisabled }}
                    style={goldButton(isSaveDisabled)}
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

              {step !== "password" && (
                <Link href="/login" asChild>
                  <Pressable
                    accessibilityRole="button"
                    style={{ marginTop: spacing.md, alignItems: "center", minHeight: 44, justifyContent: "center" }}
                  >
                    <Text style={{ color: classic.gold, fontFamily: fontFamily.semiBold, fontSize: 14 }}>
                      {t.auth.backToSignIn}
                    </Text>
                  </Pressable>
                </Link>
              )}
            </View>
          </AnimatedCard>
        </ScrollView>
      </KeyboardAvoidingView>
    </ClassicBackground>
  );
}
