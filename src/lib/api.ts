import { supabase } from "@/lib/supabase";

export async function callEdgeFunction<T = unknown>(
  name: string,
  options?: { body?: Record<string, unknown>; method?: "GET" | "POST" }
): Promise<T> {
  const { data, error } = await supabase.functions.invoke<T>(name, {
    body: options?.body,
    method: options?.method ?? (options?.body ? "POST" : "GET"),
  });
  if (error) throw error;
  return data as T;
}
