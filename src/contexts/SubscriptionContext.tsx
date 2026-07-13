import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { callEdgeFunction } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useTenantId } from "@/hooks/useTenantId";
import { supabase } from "@/lib/supabase";

// Shape of the actual deployed `check-subscription` edge function response —
// verified against its source, not assumed. It has no precomputed trial
// countdown or display-friendly plan name, so those are derived here.
interface CheckSubscriptionResponse {
  subscribed: boolean;
  product_id: string | null;
  price_id: string | null;
  subscription_end: string | null;
  source: "workspace";
  status?: string;
  plan_id?: string;
}

interface SubscriptionState {
  isActive: boolean;
  isTrial: boolean;
  trialDaysLeft: number;
  planId: string | null;
  isLoading: boolean;
}

const SubscriptionContext = createContext<SubscriptionState>({
  isActive: false,
  isTrial: false,
  trialDaysLeft: 0,
  planId: null,
  isLoading: true,
});

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const { tenantId } = useTenantId();

  const { data, isLoading } = useQuery({
    queryKey: ["subscription", tenantId],
    queryFn: () =>
      callEdgeFunction<CheckSubscriptionResponse>("check-subscription", {
        body: { tenant_id: tenantId },
      }),
    enabled: !!session && !!tenantId,
    staleTime: 5 * 60 * 1000,
  });

  const isActive = data?.status === "active";
  const isTrial = data?.status === "trial";

  // check-subscription doesn't return the tenant's real trial_ends_at (only
  // workspace_subscriptions.current_period_end, which is null during a trial),
  // so read it directly — tenants' RLS allows any member to see their own row
  // regardless of subscription status.
  const { data: trialEndsAt } = useQuery({
    queryKey: ["tenant-trial-end", tenantId],
    queryFn: async () => {
      const { data: tenant, error } = await supabase
        .from("tenants")
        .select("trial_ends_at")
        .eq("id", tenantId!)
        .single();
      if (error) throw error;
      return tenant.trial_ends_at as string | null;
    },
    enabled: isTrial && !!tenantId,
    staleTime: 5 * 60 * 1000,
  });

  const trialDaysLeft = trialEndsAt
    ? Math.max(0, Math.ceil((new Date(trialEndsAt).getTime() - Date.now()) / 86_400_000))
    : 0;

  return (
    <SubscriptionContext.Provider
      value={{
        isActive,
        isTrial,
        trialDaysLeft,
        planId: data?.plan_id ?? null,
        isLoading,
      }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
}

export const useSubscription = () => useContext(SubscriptionContext);
