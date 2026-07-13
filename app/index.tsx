import { useCallback, useState } from "react";
import { Text, View, Pressable, ActivityIndicator, FlatList, RefreshControl } from "react-native";
import { Redirect, Link } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTenantId } from "@/hooks/useTenantId";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { useUpcomingBookings, type UpcomingBooking } from "@/hooks/useUpcomingBookings";
import { useRealtimeInvalidate } from "@/hooks/useRealtimeInvalidate";
import { colors, spacing, radius, fontFamily, touchTarget } from "@/theme/tokens";

function BookingRow({ booking }: { booking: UpcomingBooking }) {
    return (
        <View
            style={{
                backgroundColor: colors.mutedBackground,
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: radius.lg,
                padding: spacing.md,
                marginBottom: spacing.sm,
            }}
        >
            <Text style={{ fontFamily: fontFamily.semiBold, fontSize: 15, color: colors.foreground }}>
                {booking.client_name ?? "Unnamed client"}
            </Text>
            <Text style={{ fontFamily: fontFamily.regular, fontSize: 13, color: colors.muted, marginTop: 2 }}>
                {booking.event_type} · {booking.event_date}
            </Text>
            <Text style={{ fontFamily: fontFamily.medium, fontSize: 13, color: colors.foreground, marginTop: 4 }}>
                Balance due: ${booking.balance_due ?? "0"} ({booking.payment_status})
            </Text>
        </View>
    );
}

function StatCard({ label, value }: { label: string; value: string }) {
    return (
        <View
            style={{
                flex: 1,
                backgroundColor: colors.mutedBackground,
                borderRadius: radius.lg,
                padding: spacing.md,
                gap: spacing.xs,
            }}
        >
            <Text style={{ fontFamily: fontFamily.regular, fontSize: 12, color: colors.muted }}>{label}</Text>
            <Text style={{ fontFamily: fontFamily.bold, fontSize: 20, color: colors.foreground }}>{value}</Text>
        </View>
    );
}

export default function DashboardScreen() {
    const { session, isLoading, user, signOut } = useAuth();
    const { t } = useLanguage();
    const { tenantId, isLoading: isTenantLoading } = useTenantId();
    const { isActive, isTrial, trialDaysLeft, isLoading: isSubLoading } = useSubscription();
    const qc = useQueryClient();
    const [refreshing, setRefreshing] = useState(false);

    const canViewBookings = isActive || isTrial;

    const { data: bookings = [], isLoading: isBookingsLoading } = useUpcomingBookings(tenantId, canViewBookings);

    useRealtimeInvalidate({
        channel: `events-${tenantId}`,
        table: "events",
        filter: `tenant_id=eq.${tenantId}`,
        queryKey: ["bookings", tenantId],
        enabled: !!tenantId && canViewBookings,
    });

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await qc.invalidateQueries({ queryKey: ["bookings", tenantId] });
        setRefreshing(false);
    }, [qc, tenantId]);

    if (isLoading || isTenantLoading || isSubLoading) {
        return (
            <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
                <ActivityIndicator color={colors.primary} />
            </View>
        );
    }

    if (!session) {
        return <Redirect href="/onboarding" />;
    }

    if (!canViewBookings) {
        return (
            <View style={{ flex: 1, backgroundColor: colors.background, alignItems: "center", justifyContent: "center", padding: spacing.lg, gap: spacing.md }}>
                <Text style={{ fontFamily: fontFamily.bold, fontSize: 20, color: colors.foreground, textAlign: "center" }}>
                    Subscription required
                </Text>
                <Text style={{ fontFamily: fontFamily.regular, fontSize: 14, color: colors.muted, textAlign: "center" }}>
                    This workspace doesn't have an active plan or trial, so bookings aren't available yet.
                </Text>
                <Pressable
                    onPress={() => signOut()}
                    accessibilityRole="button"
                    style={{ backgroundColor: colors.destructive, borderRadius: radius.md, minHeight: touchTarget.minHeight, paddingHorizontal: spacing.lg, alignItems: "center", justifyContent: "center", marginTop: spacing.md }}
                >
                    <Text style={{ color: colors.onPrimary, fontFamily: fontFamily.semiBold, fontSize: 16 }}>
                        {t.auth.signOut}
                    </Text>
                </Pressable>
            </View>
        );
    }

    const totalBalanceDue = bookings.reduce((sum, b) => sum + (b.balance_due ?? 0), 0);

    return (
        <View style={{ flex: 1, backgroundColor: colors.background }}>
            <View style={{ paddingTop: spacing.xl, paddingHorizontal: spacing.lg, paddingBottom: spacing.md, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                <View>
                    <Text style={{ fontFamily: fontFamily.bold, fontSize: 22, color: colors.foreground }}>Dashboard</Text>
                    <Text style={{ fontFamily: fontFamily.regular, fontSize: 13, color: colors.muted }}>{user?.email}</Text>
                </View>
                <Pressable onPress={() => signOut()} accessibilityRole="button" hitSlop={12}>
                    <Text style={{ color: colors.destructive, fontFamily: fontFamily.semiBold, fontSize: 14 }}>
                        {t.auth.signOut}
                    </Text>
                </Pressable>
            </View>

            {isTrial && (
                <View style={{ marginHorizontal: spacing.lg, marginBottom: spacing.md, backgroundColor: "#FEF3C7", borderRadius: radius.md, padding: spacing.sm }}>
                    <Text style={{ fontFamily: fontFamily.medium, fontSize: 13, color: "#92400E" }}>
                        Free trial: {trialDaysLeft} day{trialDaysLeft !== 1 ? "s" : ""} left
                    </Text>
                </View>
            )}

            <View style={{ flexDirection: "row", gap: spacing.sm, paddingHorizontal: spacing.lg, marginBottom: spacing.md }}>
                <StatCard label="Upcoming bookings" value={String(bookings.length)} />
                <StatCard label="Balance due" value={`$${totalBalanceDue.toFixed(0)}`} />
            </View>

            <Link href="/bookings" asChild>
                <Pressable
                    accessibilityRole="button"
                    style={{ marginHorizontal: spacing.lg, marginBottom: spacing.md, alignItems: "center", minHeight: 40, justifyContent: "center" }}
                >
                    <Text style={{ color: colors.primary, fontFamily: fontFamily.semiBold, fontSize: 14 }}>
                        View all bookings →
                    </Text>
                </Pressable>
            </Link>

            <FlatList
                data={bookings}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => <BookingRow booking={item} />}
                contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.xl }}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
                ListEmptyComponent={
                    isBookingsLoading ? (
                        <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.lg }} />
                    ) : (
                        <Text style={{ fontFamily: fontFamily.regular, fontSize: 14, color: colors.muted, textAlign: "center", marginTop: spacing.lg }}>
                            No upcoming bookings.
                        </Text>
                    )
                }
            />
        </View>
    );
}
