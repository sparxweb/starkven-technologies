import { NextResponse } from "next/server";
import { requireAdminContext } from "@/lib/auth/admin";
import { verifyConfiguredDomains } from "@/lib/admin/domain-verification";
import { verifySameOriginRequest } from "@/lib/security/api-guards";

async function handleDomainCheck() {
  const auth = await requireAdminContext();
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, code: auth.code, message: auth.message },
      { status: auth.status }
    );
  }

  const report = await verifyConfiguredDomains();
  return NextResponse.json({ ok: true, report });
}

export async function GET() {
  return handleDomainCheck();
}

export async function POST(request: Request) {
  const csrf = verifySameOriginRequest(request);
  if (!csrf.ok) return csrf.response;

  return handleDomainCheck();
}
