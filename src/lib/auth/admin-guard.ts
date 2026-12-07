export interface AdminProfileRecord {
  id: string;
  email: string | null;
  full_name: string | null;
  role: string | null;
}

export interface AdminAccessInput {
  configured: boolean;
  hasUser: boolean;
  authError?: boolean;
  emailVerified: boolean;
  profile: AdminProfileRecord | null;
  profileError?: boolean;
}

export type AdminAccessDecision =
  | {
      ok: false;
      status: 503;
      code: "BACKEND_NOT_CONFIGURED";
      message: string;
    }
  | {
      ok: false;
      status: 401;
      code: "UNAUTHORIZED";
      message: string;
    }
  | {
      ok: false;
      status: 403;
      code: "EMAIL_NOT_VERIFIED" | "FORBIDDEN";
      message: string;
    }
  | {
      ok: true;
      status: 200;
      profile: AdminProfileRecord;
    };

/**
 * Evaluates server-side admin access from verified Supabase session state and trusted profile role.
 */
export function evaluateAdminAccess(input: AdminAccessInput): AdminAccessDecision {
  if (!input.configured) {
    return {
      ok: false,
      status: 503,
      code: "BACKEND_NOT_CONFIGURED",
      message: "Supabase backend is not configured.",
    };
  }

  if (input.authError || !input.hasUser) {
    return {
      ok: false,
      status: 401,
      code: "UNAUTHORIZED",
      message: "Authentication required.",
    };
  }

  if (!input.emailVerified) {
    return {
      ok: false,
      status: 403,
      code: "EMAIL_NOT_VERIFIED",
      message: "Email verification required.",
    };
  }

  if (input.profileError || !input.profile || input.profile.role !== "admin") {
    return {
      ok: false,
      status: 403,
      code: "FORBIDDEN",
      message: "Manager/admin authorization required.",
    };
  }

  return {
    ok: true,
    status: 200,
    profile: input.profile,
  };
}

/**
 * Maps an AdminAccessDecision to the required /admin layout redirect path, or null when authorized.
 */
export function resolveAdminLayoutRedirect(decision: {
  ok: boolean;
  status?: number;
}): "/login?next=/admin" | "/portal" | null {
  if (decision.ok) return null;
  if (decision.status === 401) return "/login?next=/admin";
  return "/portal";
}
