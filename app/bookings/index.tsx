import { useCallback, useState } from "react";
import { Text, View, Pressable, ActivityIndicator, FlatList, RefreshControl, Alert } from "react-native";
import { Stack, Redirect } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import Swipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import { useAuth } from "@/contexts/AuthContext";
import { useTenantId } from "@/hooks/useTenantId";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { useUserRole } from "@/hooks/useUserRole";
import { useBookings, deleteBooking, type Booking } from "@/hooks/useBookings";
import { colors, spacing, radius, fontFamily } from "@/theme/tokens";

function BookingRow({ booking, canDelete, onDelete }: { booking: Booking; canDelete: boolean; onDelete: (id: string) => void }) {
  const content = (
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

  if (!canDelete) {
    return content;
  }

  return (
    <Swipeable
      renderRightActions={() => (
        <Pressable
          onPress={() =>
            Alert.alert("Delete booking", `Delete the booking for ${booking.client_name ?? "this client"}?`, [
              { text: "Cancel", style: "cancel" },
              { text: "Delete", style: "destructive", onPress: () => onDelete(booking.id) },
            ])
          }
          style={{
            backgroundColor: colors.destructive,
            justifyContent: "center",
            alignItems: "center",
            width: 80,
            borderRadius: radius.lg,
            marginBottom: spacing.sm,
          }}
        >
          <Text style={{ color: colors.onPrimary, fontFamily: fontFamily.semiBold, fontSize: 13 }}>Delete</Text>
        </Pressable>
      )}
    >
      {content}
    </Swipeable>
  );
}

export default function BookingsListScreen() {
  const { session, isLoading: isAuthLoading } = useAuth();
  const { tenantId, isLoading: isTenantLoading } = useTenantId();
  const { isActive, isTrial, isLoading: isSubLoading } = useSubscription();
  const { canWrite } = useUserRole();
  const qc = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);

  const canView = isActive || isTrial;
  const { data: bookings = [], isLoading: isBookingsLoading } = useBookings(tenantId, canView);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await qc.invalidateQueries({ queryKey: ["all-bookings", tenantId] });
    setRefreshing(false);
  }, [qc, tenantId]);

  const handleDelete = useCallback(
    async (id: string) => {
      try {
        await deleteBooking(id);
        await qc.invalidateQueries({ queryKey: ["all-bookings", tenantId] });
        await qc.invalidateQueries({ queryKey: ["bookings", tenantId] });
      } catch (err) {
        Alert.alert("Couldn't delete", err instanceof Error ? err.message : "Something went wrong");
      }
    },
    [qc, tenantId]
  );

  if (isAuthLoading || isTenantLoading || isSubLoading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!session) {
    return <Redirect href="/login" />;
  }

  if (!canView) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, alignItems: "center", justifyContent: "center", padding: spacing.lg }}>
        <Text style={{ fontFamily: fontFamily.medium, fontSize: 15, color: colors.muted, textAlign: "center" }}>
          This workspace doesn't have an active plan or trial, so bookings aren't available yet.
        </Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ headerShown: true, title: "Bookings" }} />
      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <BookingRow booking={item} canDelete={canWrite} onDelete={handleDelete} />}
        contentContainerStyle={{ padding: spacing.lg }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        ListEmptyComponent={
          isBookingsLoading ? (
            <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.lg }} />
          ) : (
            <Text style={{ fontFamily: fontFamily.regular, fontSize: 14, color: colors.muted, textAlign: "center", marginTop: spacing.lg }}>
              No bookings yet.
            </Text>
          )
        }
      />
    </View>
  );
}
