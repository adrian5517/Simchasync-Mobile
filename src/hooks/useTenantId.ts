import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useCallback, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";

const STORAGE_KEY = "simchasync_active_tenant";

export interface UserTenant {
  tenant_id: string;
  tenant_name: string;
  tenant_slug: string;
  role: string;
}

export function useTenantId() {
  const { user } = useAuth();
  const params = useLocalSearchParams<{ tenant?: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const [activeTenantId, setActiveTenantId] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((v) => v && setActiveTenantId(v));
  }, []);

  const { data: primaryTenantId, isLoading } = useQuery({
    queryKey: ["tenant-id", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_user_tenant_id", { _user_id: user!.id });
      if (error) throw error;
      return data as string | null;
    },
    enabled: !!user,
    retry: 3,
    refetchInterval: (query) => (query.state.data ? false : 1500),
  });

  const { data: userTenants = [] } = useQuery({
    queryKey: ["user-tenants", user?.id],
    queryFn: async () => {
      try {
        const { data } = await supabase.rpc("get_user_tenants", { _user_id: user!.id });
        return (data ?? []) as UserTenant[];
      } catch {
        return [] as UserTenant[];
      }
    },
    enabled: !!user && !!primaryTenantId,
    staleTime: 60_000,
  });

  // Deep-link tenant switching
  useEffect(() => {
    if (!params.tenant || !userTenants.length) return;
    if (!userTenants.some((t) => t.tenant_id === params.tenant)) return;
    if (activeTenantId === params.tenant) return;
    setActiveTenantId(params.tenant);
    AsyncStorage.setItem(STORAGE_KEY, params.tenant);
  }, [params.tenant, userTenants, activeTenantId]);

  const tenantId = (() => {
    if (userTenants.length) {
      if (activeTenantId && userTenants.some((t) => t.tenant_id === activeTenantId)) {
        return activeTenantId;
      }
      return userTenants[0]?.tenant_id ?? primaryTenantId ?? null;
    }
    return primaryTenantId ?? null;
  })();

  // Persist on first resolution
  useEffect(() => {
    if (tenantId && !activeTenantId) {
      AsyncStorage.setItem(STORAGE_KEY, tenantId);
      setActiveTenantId(tenantId);
    }
  }, [tenantId, activeTenantId]);

  const switchTenant = useCallback(
    async (newId: string) => {
      setActiveTenantId(newId);
      await AsyncStorage.setItem(STORAGE_KEY, newId);
      qc.clear();
      router.replace("/");
    },
    [qc, router]
  );

  return { tenantId, isLoading, userTenants, switchTenant };
}
