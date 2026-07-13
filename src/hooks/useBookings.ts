import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export interface Booking {
  id: string;
  event_date: string;
  event_type: string;
  total_price: number | null;
  balance_due: number | null;
  payment_status: string;
  client_name: string | null;
}

export function useBookings(tenantId: string | null, enabled: boolean) {
  return useQuery({
    queryKey: ["all-bookings", tenantId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("events")
        .select("id, event_date, event_type, total_price, balance_due, payment_status, clients(name)")
        .eq("tenant_id", tenantId!)
        .order("event_date", { ascending: false })
        .limit(50);
      if (error) throw error;
      return (data ?? []).map((row) => ({
        id: row.id,
        event_date: row.event_date,
        event_type: row.event_type,
        total_price: row.total_price,
        balance_due: row.balance_due,
        payment_status: row.payment_status,
        client_name: (row.clients as unknown as { name: string } | null)?.name ?? null,
      })) as Booking[];
    },
    enabled: !!tenantId && enabled,
  });
}

export async function deleteBooking(id: string) {
  const { error } = await supabase.from("events").delete().eq("id", id);
  if (error) throw error;
}
