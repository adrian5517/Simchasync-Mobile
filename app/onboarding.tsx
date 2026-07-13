import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  ActivityIndicator,
  useWindowDimensions,
  type NativeSyntheticEvent,
  type NativeScrollEvent,
} from "react-native";
import { Redirect, useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLanguage } from "@/contexts/LanguageContext";
import { classic, spacing, radius, fontFamily, touchTarget } from "@/theme/tokens";
import { ClassicBackground } from "@/components/ClassicBackground";
import { AuthWordmark } from "@/components/AuthWordmark";
import JazzIllustration from "../assets/playing-jazz-animate.svg";

const SEEN_KEY = "simchasync_seen_intro";

// Source viewBox is 750x500 (3:2) — used to derive height from the
// screen-driven width so the illustration never distorts.
const JAZZ_ILLUSTRATION_ASPECT_RATIO = 500 / 750;

export default function OnboardingScreen() {
  const router = useRouter();
  const { t } = useLanguage();
  const { width } = useWindowDimensions();
  const listRef = useRef<FlatList>(null);
  const [seen, setSeen] = useState<boolean | null>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    AsyncStorage.getItem(SEEN_KEY).then((v) => setSeen(v === "1"));
  }, []);

  const slides = [
    { title: t.intro.slide1Title, body: t.intro.slide1Body },
    { title: t.intro.slide2Title, body: t.intro.slide2Body },
    { title: t.intro.slide3Title, body: t.intro.slide3Body },
  ];
  const isLast = index === slides.length - 1;

  const finish = () => {
    AsyncStorage.setItem(SEEN_KEY, "1");
    router.replace("/welcome");
  };

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  if (seen === null) {
    return (
      <ClassicBackground>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <ActivityIndicator color={classic.gold} />
        </View>
      </ClassicBackground>
    );
  }

  if (seen) {
    return <Redirect href="/welcome" />;
  }

  return (
    <ClassicBackground>
      <View style={{ flex: 1, paddingVertical: spacing.xl * 2 }}>
        <Pressable
          onPress={finish}
          accessibilityRole="button"
          hitSlop={12}
          style={{ alignSelf: "flex-end", paddingHorizontal: spacing.lg, minHeight: 44, justifyContent: "center" }}
        >
          <Text style={{ color: classic.goldLight, fontFamily: fontFamily.semiBold, fontSize: 14 }}>
            {t.intro.skip}
          </Text>
        </Pressable>

        <AuthWordmark />

        <FlatList
          ref={listRef}
          data={slides}
          keyExtractor={(s) => s.title}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={onScrollEnd}
          renderItem={({ item, index }) => (
            <View style={{ width, paddingHorizontal: spacing.xl, justifyContent: "center" }}>
              {index === 0 && (
                <JazzIllustration
                  width={width - spacing.xl * 2}
                  height={(width - spacing.xl * 2) * JAZZ_ILLUSTRATION_ASPECT_RATIO}
                  accessible={false}
                  style={{ alignSelf: "center", marginBottom: spacing.xl }}
                />
              )}
              <Text
                style={{
                  fontSize: 26,
                  fontFamily: fontFamily.bold,
                  color: classic.cream,
                  textAlign: "center",
                }}
              >
                {item.title}
              </Text>
              <Text
                style={{
                  fontSize: 15,
                  lineHeight: 24,
                  fontFamily: fontFamily.regular,
                  color: classic.goldLight,
                  textAlign: "center",
                  marginTop: spacing.md,
                }}
              >
                {item.body}
              </Text>
            </View>
          )}
        />

        <View style={{ flexDirection: "row", justifyContent: "center", gap: spacing.sm, marginBottom: spacing.lg }}>
          {slides.map((s, i) => (
            <View
              key={s.title}
              style={{
                width: i === index ? 22 : 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: i === index ? classic.gold : classic.borderOnCream,
              }}
            />
          ))}
        </View>

        <View style={{ paddingHorizontal: spacing.lg }}>
          <Pressable
            onPress={() => {
              if (isLast) {
                finish();
              } else {
                listRef.current?.scrollToIndex({ index: index + 1 });
              }
            }}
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
              {isLast ? t.intro.getStarted : t.intro.next}
            </Text>
          </Pressable>
        </View>
      </View>
    </ClassicBackground>
  );
}
