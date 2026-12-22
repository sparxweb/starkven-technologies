import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isEmailVerifiedUser } from "@/lib/supabase/config";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";
import { isValidUuid } from "@/lib/security/api-guards";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ ok: false, message: "Invalid submission identifier." }, { status: 400 });
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, message: "Backend unavailable." }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isEmailVerifiedUser(user)) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  const isAdmin = profile?.role === "admin";
  const storageClient = createSupabaseAdminClient() ?? supabase;

  const { data: submission, error: subErr } = await supabase
    .from("payment_submissions")
    .select("id, customer_id, evidence_storage_path, evidence_mime_type, evidence_expires_at")
    .eq("id", id)
    .maybeSingle();

  if (subErr && isMissingSchemaError(subErr)) {
    return NextResponse.json({ ok: false, message: "Evidence schema not yet applied." }, { status: 404 });
  }
  if (subErr || !submission) {
    return NextResponse.json({ ok: false, message: "Payment submission not found." }, { status: 404 });
  }

  if (!isAdmin && submission.customer_id !== user.id) {
    return NextResponse.json({ ok: false, message: "Forbidden." }, { status: 403 });
  }

  if (!submission.evidence_storage_path) {
    return NextResponse.json({ ok: false, message: "No proof file attached." }, { status: 404 });
  }

  if (
    submission.evidence_expires_at &&
    new Date(submission.evidence_expires_at).getTime() < Date.now()
  ) {
    return NextResponse.json(
      { ok: false, code: "EVIDENCE_EXPIRED", message: "Payment evidence file expired per 30-day retention policy." },
      { status: 410 }
    );
  }

  const url = new URL(request.url);
  if (url.searchParams.get("mode") === "signed-url") {
    const { data: signed, error: signErr } = await storageClient.storage
      .from("payment-evidence")
      .createSignedUrl(submission.evidence_storage_path, 120);

    if (signErr || !signed?.signedUrl) {
      return NextResponse.json({ ok: false, message: "Unable to create signed URL." }, { status: 500 });
    }
    return NextResponse.json({
      ok: true,
      signedUrl: signed.signedUrl,
      mimeType: submission.evidence_mime_type || "image/png",
      expiresInSeconds: 120,
    });
  }

  const { data: fileBlob, error: downloadErr } = await storageClient.storage
    .from("payment-evidence")
    .download(submission.evidence_storage_path);

  if (downloadErr || !fileBlob) {
    return NextResponse.json({ ok: false, message: "Evidence file unavailable." }, { status: 404 });
  }

  const buf = Buffer.from(await fileBlob.arrayBuffer());
  return new NextResponse(buf, {
    status: 200,
    headers: {
      "Content-Type": submission.evidence_mime_type || "application/octet-stream",
      "Content-Disposition": `inline; filename="payment-evidence-${submission.id.slice(0, 8)}"`,
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
