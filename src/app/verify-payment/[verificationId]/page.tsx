import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, ShieldAlert, XCircle } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  isValidVerificationIdFormat,
  maskCustomerNamePublic,
  maskVerificationIdPublic,
} from "@/lib/payments/receipt-authenticity";
import { BrandLogo } from "@/components/brand/BrandLogo";

export const metadata: Metadata = {
  title: "Verify Payment Receipt | STARKVEN Technologies",
  robots: { index: false, follow: false },
};

interface PublicVerificationResult {
  found?: boolean;
  business_name?: string;
  receipt_number?: string;
  verification_id?: string;
  amount_received_inr?: number;
  currency?: string;
  payment_date?: string;
  receipt_status?: "verified" | "revoked";
  masked_customer_name?: string;
}

export default async function VerifyPaymentReceiptPage({
  params,
}: {
  params: Promise<{ verificationId: string }>;
}) {
  const { verificationId } = await params;
  const cleanId = decodeURIComponent(verificationId || "").trim().toUpperCase();

  let result: PublicVerificationResult = { found: false };

  if (isValidVerificationIdFormat(cleanId)) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data } = await supabase.rpc("verify_payment_receipt_public", {
        p_verification_id: cleanId,
      });
      if (data && typeof data === "object") {
        result = data as PublicVerificationResult;
      }
    }
  }

  const isFound = Boolean(result.found);
  const isVerified = isFound && result.receipt_status === "verified";
  const isRevoked = isFound && result.receipt_status === "revoked";
  const maskedCustomer = result.masked_customer_name
    ? result.masked_customer_name
    : maskCustomerNamePublic(null);
  const maskedVerifId = maskVerificationIdPublic(result.verification_id || cleanId);

  return (
    <main className="mx-auto max-w-xl px-4 py-14">
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-7 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-[#E6E4F0] pb-4">
          <BrandLogo size="sm" priority />
          <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#6D28D9]">
            Receipt Verification
          </span>
        </div>

        {isVerified ? (
          <div className="flex items-start gap-3 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-950">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
            <div>
              <p className="font-display text-base font-bold">VERIFIED — Valid STARKVEN Receipt</p>
              <p className="mt-0.5 text-xs text-emerald-900">
                This receipt matches a verified server-side payment record issued by STARKVEN Technologies.
              </p>
            </div>
          </div>
        ) : isRevoked ? (
          <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
            <div>
              <p className="font-display text-base font-bold">REVOKED — Receipt Invalidated</p>
              <p className="mt-0.5 text-xs text-amber-900">
                This payment receipt has been revoked or superseded by STARKVEN Technologies and is no longer valid.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-3 rounded-xl border border-rose-300 bg-rose-50 p-4 text-rose-950">
            <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" aria-hidden="true" />
            <div>
              <p className="font-display text-base font-bold">UNAVAILABLE / NOT FOUND</p>
              <p className="mt-0.5 text-xs text-rose-900">
                No payment receipt matching verification ID <code className="font-mono">{maskedVerifId}</code> exists in STARKVEN records.
              </p>
            </div>
          </div>
        )}

        {isFound ? (
          <dl className="grid gap-3 rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-4 text-xs sm:grid-cols-2">
            <div>
              <dt className="text-[#4A4958]">Issuer</dt>
              <dd className="mt-0.5 font-semibold text-[#111018]">
                {result.business_name || "STARKVEN Technologies"}
              </dd>
            </div>
            <div>
              <dt className="text-[#4A4958]">Verification Status</dt>
              <dd className="mt-0.5 font-mono font-bold uppercase text-[#111018]">
                {result.receipt_status}
              </dd>
            </div>
            <div>
              <dt className="text-[#4A4958]">Receipt Number</dt>
              <dd className="mt-0.5 font-mono font-semibold text-[#111018]">
                {result.receipt_number}
              </dd>
            </div>
            <div>
              <dt className="text-[#4A4958]">Verification ID (Masked)</dt>
              <dd className="mt-0.5 font-mono text-[11px] font-semibold text-[#6D28D9] break-all">
                {maskedVerifId}
              </dd>
            </div>
            <div>
              <dt className="text-[#4A4958]">Customer (Masked)</dt>
              <dd className="mt-0.5 font-semibold text-[#111018]">{maskedCustomer}</dd>
            </div>
            <div>
              <dt className="text-[#4A4958]">Verified Amount &amp; Currency</dt>
              <dd className="mt-0.5 font-semibold text-[#111018]">
                {result.currency || "INR"} ₹{Number(result.amount_received_inr || 0).toLocaleString("en-IN")}
              </dd>
            </div>
            <div>
              <dt className="text-[#4A4958]">Issue / Payment Date</dt>
              <dd className="mt-0.5 font-mono text-[#111018]">{result.payment_date}</dd>
            </div>
          </dl>
        ) : null}

        <div className="flex items-center justify-between border-t border-[#E6E4F0] pt-4 text-xs text-[#4A4958]">
          <span>STARKVEN Technologies Document Authenticity</span>
          <Link href="/" className="font-semibold text-[#6D28D9] hover:underline">
            Return to STARKVEN
          </Link>
        </div>
      </div>
    </main>
  );
}
