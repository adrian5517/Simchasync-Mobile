import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useTenantId } from "@/hooks/useTenantId";
import { supabase } from "@/lib/supabase";

// Roles known to have write access. Any other role (including ones not yet
// invented) defaults to read-only — a new role must be explicitly added here
// to gain write access, rather than getting it by omission.
const WRITE_ROLES = ["owner", "booking_manager"];

export function useUserRole() {
  const { user } = useAuth();
  const { tenantId } = useTenantId();

  const { data: role, isLoading } = useQuery({
    queryKey: ["user-role", user?.id, tenantId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_tenant_member_role", {
        _user_id: user!.id,
        _tenant_id: tenantId!,
      });
      if (error) throw error;
      return data as string | null;
    },
    enabled: !!user && !!tenantId,
    staleTime: 60_000,
  });

  return {
    role: role ?? null,
    isOwner: role === "owner",
    canWrite: !!role && WRITE_ROLES.includes(role),
    isLoading,
  };
}
