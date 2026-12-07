import { NextResponse } from "next/server";
import { requireAdminContext } from "@/lib/auth/admin";
import { verifyConfiguredDomains } from "@/lib/admin/domain-verification";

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

export async function POST() {
  return handleDomainCheck();
}
