import { NextResponse } from "next/server";
import { executeAdminBootstrap } from "@/lib/auth/bootstrap-server";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { bootstrapSecret?: string };
  const providedSecret =
    request.headers.get("x-admin-bootstrap-secret")?.trim() ||
    (typeof body.bootstrapSecret === "string" ? body.bootstrapSecret.trim() : "");

  const result = await executeAdminBootstrap(providedSecret);
  return NextResponse.json(result.body, { status: result.status });
}
