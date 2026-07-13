import { useEffect, useCallback } from "react";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import * as Linking from "expo-linking";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { QueryClientProvider } from "@tanstack/react-query";
import {
    useFonts,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
} from "@expo-google-fonts/plus-jakarta-sans";
import { AuthProvider } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { SubscriptionProvider } from "@/contexts/SubscriptionContext";
import { queryClient } from "@/lib/queryClient";
import { supabase } from "@/lib/supabase";

SplashScreen.preventAutoHideAsync();

// Deep-link auth handler — password-reset (and future magic-link) URLs carry
// tokens in the fragment; establish the Supabase session from them. Routing to
// the matching screen (e.g. /reset-password) is handled by expo-router itself.
function handleAuthUrl(url: string) {
    const fragment = url.split("#")[1] ?? "";
    const params = Object.fromEntries(new URLSearchParams(fragment));
    if (params.access_token && params.refresh_token) {
        supabase.auth.setSession({
            access_token: params.access_token,
            refresh_token: params.refresh_token,
        });
    }
}

export default function RootLayout() {
    const [fontsLoaded] = useFonts({
        PlusJakartaSans_400Regular,
        PlusJakartaSans_500Medium,
        PlusJakartaSans_600SemiBold,
        PlusJakartaSans_700Bold,
    });

    const onLayoutRootView = useCallback(async () => {
        if (fontsLoaded) {
            await SplashScreen.hideAsync();
        }
    }, [fontsLoaded]);

    useEffect(() => {
        onLayoutRootView();
    }, [onLayoutRootView]);

    useEffect(() => {
        Linking.getInitialURL().then((url) => url && handleAuthUrl(url));
        const sub = Linking.addEventListener("url", ({ url }) => handleAuthUrl(url));
        return () => sub.remove();
    }, []);

    if (!fontsLoaded) {
        return null;
    }

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <QueryClientProvider client={queryClient}>
                <LanguageProvider>
                    <AuthProvider>
                        <SubscriptionProvider>
                            <Stack screenOptions={{ headerShown: false }} />
                        </SubscriptionProvider>
                    </AuthProvider>
                </LanguageProvider>
            </QueryClientProvider>
        </GestureHandlerRootView>
    );
}
