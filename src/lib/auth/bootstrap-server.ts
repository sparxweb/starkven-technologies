import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isEmailVerifiedUser } from "@/lib/supabase/config";
import {
  evaluateExistingAdminsForBootstrap,
  INITIAL_ADMIN_EMAIL,
  INITIAL_ADMIN_USER_ID,
  isAuthorizedBootstrapTarget,
  safeCompareBootstrapSecret,
} from "@/lib/auth/bootstrap";

export interface AdminBootstrapResult {
  status: number;
  body: Record<string, unknown>;
}

/**
 * Executes the initial administrator bootstrap flow strictly on the server.
 * Validates ADMIN_BOOTSTRAP_SECRET, authenticated Supabase session cookies,
 * email verification, designated initial admin identity, and single-admin lock.
 */
export async function executeAdminBootstrap(providedSecret: string): Promise<AdminBootstrapResult> {
  const expectedSecret = process.env.ADMIN_BOOTSTRAP_SECRET?.trim() || "";
  if (!expectedSecret) {
    return {
      status: 403,
      body: {
        ok: false,
        code: "BOOTSTRAP_DISABLED",
        message: "Admin bootstrap provisioning is disabled.",
      },
    };
  }

  if (!safeCompareBootstrapSecret(providedSecret, expectedSecret)) {
    return {
      status: 403,
      body: {
        ok: false,
        code: "INVALID_BOOTSTRAP_SECRET",
        message: "Invalid bootstrap secret.",
      },
    };
  }

  const supabase = await createSupabaseServerClient();
  const adminClient = createSupabaseAdminClient();
  if (!supabase || !adminClient) {
    return {
      status: 503,
      body: {
        ok: false,
        code: "ADMIN_CLIENT_NOT_CONFIGURED",
        message: "Server-side SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_SECRET_KEY) is required.",
      },
    };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      status: 401,
      body: {
        ok: false,
        code: "UNAUTHORIZED",
        message: "Authentication required.",
      },
    };
  }

  if (!isEmailVerifiedUser(user)) {
    return {
      status: 403,
      body: {
        ok: false,
        code: "EMAIL_NOT_VERIFIED",
        message: "Email verification required.",
      },
    };
  }

  if (!isAuthorizedBootstrapTarget(user)) {
    return {
      status: 403,
      body: {
        ok: false,
        code: "FORBIDDEN",
        message: "Only the designated initial administrator account may be provisioned.",
      },
    };
  }

  const { data: existingAdmins } = await adminClient
    .from("profiles")
    .select("id, email, role")
    .eq("role", "admin");

  const decision = evaluateExistingAdminsForBootstrap(existingAdmins ?? []);
  if (decision.action === "already_admin") {
    return {
      status: 200,
      body: {
        ok: true,
        alreadyAdmin: true,
        profile: decision.admin,
      },
    };
  }

  if (decision.action === "reject_other_admin") {
    return {
      status: 403,
      body: {
        ok: false,
        code: "ADMIN_ALREADY_EXISTS",
        message: "An administrator account is already provisioned.",
      },
    };
  }

  const { error: updateError } = await adminClient
    .from("profiles")
    .update({ role: "admin" })
    .eq("id", INITIAL_ADMIN_USER_ID)
    .eq("email", INITIAL_ADMIN_EMAIL);

  if (updateError) {
    return {
      status: 500,
      body: {
        ok: false,
        code: "PROVISION_FAILED",
        message: updateError.message,
      },
    };
  }

  const { data: verifiedProfile, error: verifyError } = await adminClient
    .from("profiles")
    .select("id, email, role, updated_at")
    .eq("id", INITIAL_ADMIN_USER_ID)
    .single();

  if (verifyError || verifiedProfile?.role !== "admin") {
    return {
      status: 500,
      body: {
        ok: false,
        code: "VERIFY_FAILED",
        message: "Unable to verify admin role after update.",
      },
    };
  }

  await adminClient.from("customer_notifications").insert({
    customer_id: INITIAL_ADMIN_USER_ID,
    title: "Administrator Role Provisioned",
    body: `Initial admin role provisioned for ${INITIAL_ADMIN_EMAIL} (${INITIAL_ADMIN_USER_ID}) via server-side service_role verification.`,
  });

  return {
    status: 200,
    body: {
      ok: true,
      alreadyAdmin: false,
      profile: verifiedProfile,
      nextStep: "Remove ADMIN_BOOTSTRAP_SECRET from .env.local and hosting environment, then restart.",
    },
  };
}
