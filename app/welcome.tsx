import { View, Text, Pressable, ScrollView, ActivityIndicator } from "react-native";
import { Redirect, Link } from "expo-router";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage, interpolate } from "@/contexts/LanguageContext";
import { classic, spacing, radius, fontFamily, touchTarget } from "@/theme/tokens";
import { ClassicBackground } from "@/components/ClassicBackground";
import { AuthWordmark } from "@/components/AuthWordmark";
import { PLANS, TRIAL_DAYS, type PlanDisplay } from "@/constants/plans";

function PricingCard({ plan, mostPopularLabel, perMonthLabel }: { plan: PlanDisplay; mostPopularLabel: string; perMonthLabel: string }) {
  return (
    <View
      style={{
        backgroundColor: classic.cardBackground,
        borderRadius: radius.xl,
        borderWidth: plan.popular ? 2 : 1.5,
        borderColor: plan.popular ? classic.gold : classic.borderOnCream,
        padding: spacing.lg,
        marginBottom: spacing.md,
      }}
    >
      {plan.popular && (
        <View
          style={{
            alignSelf: "flex-start",
            backgroundColor: classic.gold,
            borderRadius: 999,
            paddingHorizontal: spacing.sm,
            paddingVertical: 4,
            marginBottom: spacing.sm,
          }}
        >
          <Text style={{ color: classic.onGold, fontFamily: fontFamily.semiBold, fontSize: 12 }}>
            {mostPopularLabel}
          </Text>
        </View>
      )}
      <Text style={{ fontSize: 20, fontFamily: fontFamily.bold, color: classic.navy }}>{plan.name}</Text>
      <View style={{ flexDirection: "row", alignItems: "baseline", marginTop: spacing.xs }}>
        <Text style={{ fontSize: 30, fontFamily: fontFamily.bold, color: classic.navy }}>{plan.price}</Text>
        <Text style={{ fontSize: 14, fontFamily: fontFamily.regular, color: classic.mutedOnCream }}>{perMonthLabel}</Text>
      </View>
      <Text style={{ fontSize: 13, fontFamily: fontFamily.regular, color: classic.mutedOnCream, marginTop: spacing.xs, marginBottom: spacing.sm }}>
        {plan.tagline}
      </Text>
      {plan.features.map((feature) => (
        <View key={feature} style={{ flexDirection: "row", gap: spacing.sm, marginTop: 6 }}>
          <Text style={{ color: classic.gold, fontFamily: fontFamily.bold, fontSize: 13 }}>✓</Text>
          <Text style={{ color: classic.navy, fontFamily: fontFamily.regular, fontSize: 13, flex: 1 }}>{feature}</Text>
        </View>
      ))}
    </View>
  );
}

export default function WelcomeScreen() {
  const { session, isLoading } = useAuth();
  const { t } = useLanguage();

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

  return (
    <ClassicBackground>
      <ScrollView contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.xl * 2 }}>
        <AuthWordmark />

        <Text
          style={{
            fontSize: 17,
            lineHeight: 26,
            fontFamily: fontFamily.medium,
            color: classic.cream,
            textAlign: "center",
            marginBottom: spacing.xl,
          }}
        >
          {t.welcome.heroTagline}
        </Text>

        {/* ponytail: object styles, not style-functions — Link asChild drops
            function styles here, and press feedback isn't worth a workaround */}
        <Link href="/signup" asChild>
          <Pressable
            accessibilityRole="button"
            style={{
              backgroundColor: classic.gold,
              borderRadius: radius.md,
              minHeight: touchTarget.minHeight,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ color: classic.onGold, fontFamily: fontFamily.semiBold, fontSize: 16 }}>
              {t.welcome.getStarted}
            </Text>
          </Pressable>
        </Link>

        <Link href="/login" asChild>
          <Pressable
            accessibilityRole="button"
            style={{
              borderWidth: 1.5,
              borderColor: classic.goldLight,
              borderRadius: radius.md,
              minHeight: touchTarget.minHeight,
              alignItems: "center",
              justifyContent: "center",
              marginTop: spacing.sm,
            }}
          >
            <Text style={{ color: classic.goldLight, fontFamily: fontFamily.semiBold, fontSize: 16 }}>
              {t.auth.signIn}
            </Text>
          </Pressable>
        </Link>

        <Text
          style={{
            fontSize: 22,
            fontFamily: fontFamily.bold,
            color: classic.cream,
            textAlign: "center",
            marginTop: spacing.xl * 1.5,
          }}
        >
          {t.welcome.pricingTitle}
        </Text>
        <Text
          style={{
            fontSize: 14,
            fontFamily: fontFamily.regular,
            color: classic.goldLight,
            textAlign: "center",
            marginTop: spacing.xs,
            marginBottom: spacing.lg,
          }}
        >
          {interpolate(t.welcome.pricingSubtitle, { days: TRIAL_DAYS })}
        </Text>

        {PLANS.map((plan) => (
          <PricingCard
            key={plan.id}
            plan={plan}
            mostPopularLabel={t.welcome.mostPopular}
            perMonthLabel={t.welcome.perMonth}
          />
        ))}
      </ScrollView>
    </ClassicBackground>
  );
}
