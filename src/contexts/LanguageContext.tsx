import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { I18nManager, Platform, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { en } from "@/i18n/en";
import { he } from "@/i18n/he";
import { yi } from "@/i18n/yi";

export type Lang = "en" | "he" | "yi";
const translations = { en, he, yi };
const RTL_LANGS: Lang[] = ["he", "yi"];
const STORAGE_KEY = "simchasync_language";

interface LanguageContextValue {
  language: Lang;
  t: typeof en;
  setLanguage: (lang: Lang) => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  language: "en",
  t: en,
  setLanguage: () => {},
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLang] = useState<Lang>("en");

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((stored) => {
      if (stored === "en" || stored === "he" || stored === "yi") setLang(stored);
    });
  }, []);

  const setLanguage = async (lang: Lang) => {
    await AsyncStorage.setItem(STORAGE_KEY, lang);
    const wantsRTL = RTL_LANGS.includes(lang);

    if (I18nManager.isRTL !== wantsRTL) {
      I18nManager.forceRTL(wantsRTL);
      // RTL change requires a full app restart on Android to take effect
      if (Platform.OS === "android" && !__DEV__) {
        Alert.alert(
          translations[lang].common.restartRequired,
          translations[lang].common.restartRequiredMessage,
          [
            {
              text: translations[lang].common.restartNow,
              // Lazy-required: only touches the native module on the one
              // production code path that needs it, so dev builds that
              // haven't rebuilt with expo-updates yet don't crash on import.
              onPress: () => (require("expo-updates") as typeof import("expo-updates")).reloadAsync(),
            },
          ]
        );
      }
    }
    setLang(lang);
  };

  return (
    <LanguageContext.Provider value={{ language, t: translations[language], setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);

/** Fills `{placeholders}` in a translation string, e.g. interpolate(t.auth.passwordTooShort, { min: 8 }) */
export function interpolate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key) => String(vars[key] ?? ""));
}
