import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isEmailVerifiedUser } from "@/lib/supabase/config";
import {
  evaluateAdminAccess,
  type AdminAccessDecision,
  type AdminProfileRecord,
} from "@/lib/auth/admin-guard";

type AdminAccessFailure = Extract<AdminAccessDecision, { ok: false }>;

export type AdminContextResult =
  | AdminAccessFailure
  | {
      ok: true;
      status: 200;
      supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>;
      user: NonNullable<
        Awaited<
          ReturnType<
            NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>["auth"]["getUser"]
          >
        >["data"]["user"]
      >;
      profile: AdminProfileRecord;
    };

function fail(decision: AdminAccessDecision): AdminAccessFailure {
  if (decision.ok) {
    return {
      ok: false,
      status: 403,
      code: "FORBIDDEN",
      message: "Manager/admin authorization required.",
    };
  }
  return decision;
}

export async function requireAdminContext(): Promise<AdminContextResult> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return fail(
      evaluateAdminAccess({
        configured: false,
        hasUser: false,
        emailVerified: false,
        profile: null,
      })
    );
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return fail(
      evaluateAdminAccess({
        configured: true,
        hasUser: false,
        authError: Boolean(authError),
        emailVerified: false,
        profile: null,
      })
    );
  }

  const emailVerified = isEmailVerifiedUser(user);
  if (!emailVerified) {
    return fail(
      evaluateAdminAccess({
        configured: true,
        hasUser: true,
        emailVerified: false,
        profile: null,
      })
    );
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, email, full_name, role")
    .eq("id", user.id)
    .maybeSingle();

  const decision = evaluateAdminAccess({
    configured: true,
    hasUser: true,
    emailVerified: true,
    profile: profile ?? null,
    profileError: Boolean(profileError),
  });

  if (!decision.ok) {
    return decision;
  }

  return {
    ok: true,
    status: 200,
    supabase,
    user,
    profile: decision.profile,
  };
}
