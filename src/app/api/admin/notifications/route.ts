import { NextResponse } from "next/server";
import { requireAdminContext } from "@/lib/auth/admin";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";
import { verifySameOriginRequest } from "@/lib/security/api-guards";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET() {
  const auth = await requireAdminContext();
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, code: auth.code, message: auth.message },
      { status: auth.status }
    );
  }

  const { data, error } = await auth.supabase
    .from("admin_notifications")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(60);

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
      { ok: false, message: "Unable to load admin notifications." },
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

  const auth = await requireAdminContext();
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, code: auth.code, message: auth.message },
      { status: auth.status }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    ids?: unknown;
    markAll?: boolean;
  };
  const nowIso = new Date().toISOString();

  if (body.markAll) {
    const { error } = await auth.supabase
      .from("admin_notifications")
      .update({ read_at: nowIso })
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

  const { error } = await auth.supabase
    .from("admin_notifications")
    .update({ read_at: nowIso })
    .in("id", ids)
    .is("read_at", null);

  if (error && !isMissingSchemaError(error)) {
    return NextResponse.json(
      { ok: false, message: "Unable to update notification status." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
