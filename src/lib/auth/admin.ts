import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isEmailVerifiedUser } from "@/lib/supabase/config";

export async function requireAdminContext() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      ok: false as const,
      status: 503 as const,
      code: "BACKEND_NOT_CONFIGURED",
      message: "Supabase backend is not configured.",
    };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      ok: false as const,
      status: 401 as const,
      code: "UNAUTHORIZED",
      message: "Authentication required.",
    };
  }

  if (!isEmailVerifiedUser(user)) {
    return {
      ok: false as const,
      status: 403 as const,
      code: "EMAIL_NOT_VERIFIED",
      message: "Email verification required.",
    };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, email, full_name, role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile || profile.role !== "admin") {
    return {
      ok: false as const,
      status: 403 as const,
      code: "FORBIDDEN",
      message: "Manager/admin authorization required.",
    };
  }

  return {
    ok: true as const,
    supabase,
    user,
    profile,
  };
}
