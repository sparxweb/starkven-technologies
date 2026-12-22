import { NextResponse } from "next/server";
import { executeAdminBootstrap } from "@/lib/auth/bootstrap-server";
import { verifySameOriginRequest } from "@/lib/security/api-guards";

export async function POST(request: Request) {
  const csrf = verifySameOriginRequest(request);
  if (!csrf.ok) return csrf.response;

  const body = (await request.json().catch(() => ({}))) as { bootstrapSecret?: string };
  const providedSecret =
    request.headers.get("x-admin-bootstrap-secret")?.trim() ||
    (typeof body.bootstrapSecret === "string" ? body.bootstrapSecret.trim() : "");

  const result = await executeAdminBootstrap(providedSecret);
  return NextResponse.json(result.body, { status: result.status });
}
