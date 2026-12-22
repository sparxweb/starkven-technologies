import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isEmailVerifiedUser } from "@/lib/supabase/config";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";
import { verifySameOriginRequest } from "@/lib/security/api-guards";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, code: "BACKEND_NOT_CONFIGURED", message: "Backend unavailable." },
      { status: 503 }
    );
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { ok: false, code: "UNAUTHORIZED", message: "Authentication required." },
      { status: 401 }
    );
  }

  if (!isEmailVerifiedUser(user)) {
    return NextResponse.json(
      { ok: false, code: "EMAIL_NOT_VERIFIED", message: "Email verification required." },
      { status: 403 }
    );
  }

  const { data, error } = await supabase
    .from("customer_notifications")
    .select("*")
    .eq("customer_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    if (isMissingSchemaError(error)) {
      return NextResponse.json({
        ok: true,
        migrationRequired: true,
        notifications: [],
        unreadCount: 0,
      });
    }
    return NextResponse.json(
      { ok: false, message: "Unable to load notifications." },
      { status: 500 }
    );
  }

  const notifications = data ?? [];
  const unreadCount = notifications.filter((n) => !n.read_at).length;

  return NextResponse.json({
    ok: true,
    migrationRequired: false,
    notifications,
    unreadCount,
  });
}

export async function PATCH(request: Request) {
  const csrf = verifySameOriginRequest(request);
  if (!csrf.ok) return csrf.response;

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, code: "BACKEND_NOT_CONFIGURED", message: "Backend unavailable." },
      { status: 503 }
    );
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { ok: false, code: "UNAUTHORIZED", message: "Authentication required." },
      { status: 401 }
    );
  }

  if (!isEmailVerifiedUser(user)) {
    return NextResponse.json(
      { ok: false, code: "EMAIL_NOT_VERIFIED", message: "Email verification required." },
      { status: 403 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    ids?: unknown;
    markAll?: boolean;
  };

  const nowIso = new Date().toISOString();

  if (body.markAll) {
    const { error } = await supabase
      .from("customer_notifications")
      .update({ read_at: nowIso })
      .eq("customer_id", user.id)
      .is("read_at", null);

    if (error && !isMissingSchemaError(error)) {
      return NextResponse.json(
        { ok: false, message: "Unable to mark notifications as read." },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  }

  const ids = Array.isArray(body.ids)
    ? body.ids
        .filter((v): v is string => typeof v === "string" && UUID_REGEX.test(v))
        .slice(0, 100)
    : [];

  if (ids.length === 0) {
    return NextResponse.json(
      { ok: false, message: "Provide notification ids or markAll: true." },
      { status: 400 }
    );
  }

  const { error } = await supabase
    .from("customer_notifications")
    .update({ read_at: nowIso })
    .eq("customer_id", user.id)
    .in("id", ids)
    .is("read_at", null);

  if (error && !isMissingSchemaError(error)) {
    return NextResponse.json(
      { ok: false, message: "Unable to update notification read status." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
