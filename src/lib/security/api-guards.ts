import { NextResponse } from "next/server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUuid(value: string | null | undefined): value is string {
  if (!value) return false;
  return UUID_REGEX.test(value.trim());
}

/**
 * Validates that browser mutating requests (Origin header when present) match the request host
 * or configured NEXT_PUBLIC_SITE_URL to prevent cross-origin form/fetch CSRF.
 */
export function verifySameOriginRequest(request: Request): {
  ok: true;
} | {
  ok: false;
  response: NextResponse;
} {
  const origin = request.headers.get("origin");
  if (!origin) {
    // Same-origin server calls, curl/webhook tests, or non-browser requests without Origin
    // rely on bearer/cookie session verification on each endpoint.
    return { ok: true };
  }

  try {
    const originHost = new URL(origin).host.toLowerCase();
    const requestHost = (
      request.headers.get("x-forwarded-host") ||
      request.headers.get("host") ||
      ""
    )
      .split(",")[0]
      .trim()
      .toLowerCase();

    const siteHost = process.env.NEXT_PUBLIC_SITE_URL?.trim()
      ? new URL(process.env.NEXT_PUBLIC_SITE_URL.trim()).host.toLowerCase()
      : "";

    if (
      (requestHost && originHost === requestHost) ||
      (siteHost && originHost === siteHost)
    ) {
      return { ok: true };
    }

    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, code: "CSRF_ORIGIN_MISMATCH", message: "Cross-origin request rejected." },
        { status: 403 }
      ),
    };
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, code: "INVALID_ORIGIN", message: "Invalid request origin." },
        { status: 403 }
      ),
    };
  }
}

/**
 * Strips raw SQL/Postgres internals and returns safe user-facing diagnostics.
 */
export function sanitizeApiErrorMessage(
  err: unknown,
  fallback = "An unexpected server error occurred. Please try again."
): string {
  const raw =
    err && typeof err === "object" && "message" in err && typeof (err as { message?: unknown }).message === "string"
      ? (err as { message: string }).message.trim()
      : typeof err === "string"
        ? err.trim()
        : "";

  if (!raw) return fallback;

  const lower = raw.toLowerCase();
  if (lower.includes("permission denied") || lower.includes("42501")) {
    return "Database table permission required. Apply pending SQL migrations (010, 011, 012) in Supabase SQL Editor and retry.";
  }

  if (
    lower.includes("pgrst") ||
    lower.includes("syntax error at") ||
    lower.includes("duplicate key value violates unique constraint") ||
    lower.includes("violates foreign key constraint") ||
    lower.includes("violates check constraint") ||
    lower.includes("violates row-level security") ||
    lower.includes("relation \"") ||
    lower.includes("column \"") ||
    lower.includes("sqlstate")
  ) {
    if (lower.includes("duplicate") || lower.includes("unique")) {
      return "A duplicate record or reference already exists.";
    }
    if (lower.includes("violates check constraint")) {
      return "Database constraint rejected this status update. Apply pending SQL migrations (011–013) in Supabase SQL Editor.";
    }
    if (lower.includes("violates row-level security")) {
      return "Row-level security blocked this operation. Verify your administrator profile has role = 'admin'.";
    }
    return fallback;
  }

  // Known safe business validation messages raised by SECURITY DEFINER RPCs
  return raw.slice(0, 260);
}
