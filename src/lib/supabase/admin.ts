import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabasePublicConfig } from "./config";

/**
 * Server-only Supabase administrative client using SUPABASE_SERVICE_ROLE_KEY or SUPABASE_SECRET_KEY.
 * Never import this module from a Client Component or expose its key via NEXT_PUBLIC_*.
 */
export function createSupabaseAdminClient(): SupabaseClient | null {
  const { url, invalidUrl } = getSupabasePublicConfig();
  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    "";

  if (!url || invalidUrl || !serviceKey) {
    return null;
  }

  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
