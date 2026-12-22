export interface SupabasePublicConfig {
  url: string;
  publishableKey: string;
  anonKey: string;
  configured: boolean;
  invalidUrl: boolean;
  missing: string[];
}

function isValidHttpUrl(value: string): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function getSupabasePublicConfig(
  env?: Record<string, string | undefined>
): SupabasePublicConfig {
  // Literal process.env.NEXT_PUBLIC_* references are required so Next.js
  // statically inlines them into browser client bundles.
  const url =
    (env ? env.NEXT_PUBLIC_SUPABASE_URL : process.env.NEXT_PUBLIC_SUPABASE_URL)?.trim() ??
    "";
  const publishableKey =
    (env
      ? env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
      : process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)?.trim() ?? "";
  const legacyAnonKey =
    (env
      ? env.NEXT_PUBLIC_SUPABASE_ANON_KEY
      : process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)?.trim() ?? "";

  const activeKey = publishableKey || legacyAnonKey;

  const missing: string[] = [];
  if (!url) {
    missing.push("NEXT_PUBLIC_SUPABASE_URL");
  }
  if (!activeKey) {
    missing.push("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  }

  const invalidUrl = Boolean(url) && !isValidHttpUrl(url);

  return {
    url,
    publishableKey: activeKey,
    anonKey: activeKey,
    configured: Boolean(url && activeKey && !invalidUrl),
    invalidUrl,
    missing,
  };
}

export function getSupabaseDiagnosticMessage(
  config: SupabasePublicConfig = getSupabasePublicConfig()
): string {
  if (process.env.NODE_ENV !== "development") {
    return "Authentication service is temporarily unavailable. Please try again later.";
  }
  if (config.missing.length > 0) {
    return `Unable to initialize Supabase client: missing ${config.missing.join(", ")} in browser environment (restart Next.js after editing .env.local).`;
  }
  if (config.invalidUrl) {
    return "Unable to initialize Supabase client: NEXT_PUBLIC_SUPABASE_URL is not a valid https:// URL.";
  }
  return "Unable to initialize Supabase client.";
}

export function sanitizeNextPath(
  rawNext: string | null | undefined,
  fallback = "/portal"
): string {
  if (!rawNext) return fallback;
  const trimmed = rawNext.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("/\\") ||
    trimmed.includes("\\") ||
    /[\r\n\t\0]/.test(trimmed)
  ) {
    return fallback;
  }
  try {
    const parsed = new URL(trimmed, "https://starkven.internal");
    if (parsed.origin !== "https://starkven.internal") {
      return fallback;
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}

export function isEmailVerifiedUser(
  user: { email_confirmed_at?: string | null; confirmed_at?: string | null } | null | undefined
): boolean {
  return Boolean(user && (user.email_confirmed_at || user.confirmed_at));
}
