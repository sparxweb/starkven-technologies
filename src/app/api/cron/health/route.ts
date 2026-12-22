import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { persistHealthRunAndSyncIncidents, runHealthChecks } from "@/lib/health/engine";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET?.trim();
  const authHeader = request.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";

  if (!cronSecret || !token) {
    return NextResponse.json({ ok: false, message: "Unauthorized cron trigger." }, { status: 401 });
  }

  const a = Buffer.from(cronSecret, "utf8");
  const b = Buffer.from(token, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return NextResponse.json({ ok: false, message: "Unauthorized cron trigger." }, { status: 401 });
  }

  const adminClient = createSupabaseAdminClient();
  const { runId, results, summary } = await runHealthChecks({
    supabase: adminClient,
    scope: "quick",
  });

  const persistence = await persistHealthRunAndSyncIncidents({
    supabase: adminClient,
    runId,
    results,
    executedByAdminId: null,
  });

  return NextResponse.json({
    ok: true,
    runId,
    overallScore: summary.overallScore,
    readinessStatus: summary.readinessStatus,
    persistence,
  });
}
