import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

interface Params {
  channel: string;
  table: string;
  filter: string;
  queryKey: unknown[];
  enabled?: boolean;
}

// Note: the blueprint's version also pauses while the screen is unfocused
// (via @react-navigation/native's useIsFocused), but expo-router on SDK 57
// no longer depends on that package. Skipped for now since this screen isn't
// inside tab navigation yet — revisit if that becomes relevant.
export function useRealtimeInvalidate({ channel, table, filter, queryKey, enabled = true }: Params) {
  const qc = useQueryClient();
  const qkRef = useRef(queryKey);
  qkRef.current = queryKey;

  useEffect(() => {
    if (!enabled) return;
    const ch = supabase
      .channel(channel)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table, filter },
        () => qc.invalidateQueries({ queryKey: qkRef.current })
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [channel, table, filter, enabled, qc]);
}
