import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabasePublicConfig } from "./config";

let browserClient: SupabaseClient | null = null;

export function createSupabaseBrowserClient(): SupabaseClient | null {
  if (browserClient) {
    return browserClient;
  }

  const { url, publishableKey, configured } = getSupabasePublicConfig();
  if (!configured) {
    return null;
  }

  browserClient = createBrowserClient(url, publishableKey);
  return browserClient;
}
