"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2, Search, ShieldAlert, XCircle } from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";

interface VerifyReceiptResponse {
  ok?: boolean;
  verified?: boolean;
  status?: "VERIFIED" | "REVOKED" | "NOT_VERIFIED";
  receiptNumber?: string | null;
  issuingOrganization?: string | null;
  issueDate?: string | null;
  paymentStatus?: string | null;
  amountReceivedInr?: number | null;
  currency?: string | null;
  message?: string;
}

export default function VerifyReceiptPage() {
  const [receiptNumber, setReceiptNumber] = useState(() => {
    if (typeof window === "undefined") return "";
    return new URLSearchParams(window.location.search).get("ref")?.trim().toUpperCase() || "";
  });
  const [verificationToken, setVerificationToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerifyReceiptResponse | null>(null);

  async function handleVerify(e: FormEvent) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/verify-receipt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          receiptNumber: receiptNumber.trim(),
          verificationToken: verificationToken.trim(),
        }),
      });
      const json = (await res.json()) as VerifyReceiptResponse;
      setResult(json);
    } catch {
      setResult({ verified: false, status: "NOT_VERIFIED", message: "Network error checking receipt." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-xl px-4 py-14">
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-7 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-[#E6E4F0] pb-4">
          <BrandLogo size="sm" priority />
          <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#6D28D9]">
            Official Receipt Verification
          </span>
        </div>

        <p className="text-xs text-[#4A4958]">
          Enter the Receipt Number and Secret Verification Token printed on your STARKVEN PDF receipt to verify its authenticity against server-side records.
        </p>

        <form onSubmit={handleVerify} className="space-y-4 text-xs">
          <label className="block space-y-1">
            <span className="font-semibold text-[#111018]">Receipt Number</span>
            <input
              type="text"
              required
              value={receiptNumber}
              onChange={(e) => setReceiptNumber(e.target.value)}
              placeholder="STV-RCP-2026-XXXXXXXX"
              className="w-full rounded-xl border border-[#D1CCE6] bg-[#FAF9FE] px-3 py-2 font-mono"
            />
          </label>
          <label className="block space-y-1">
            <span className="font-semibold text-[#111018]">Secret Verification Token</span>
            <input
              type="text"
              required
              value={verificationToken}
              onChange={(e) => setVerificationToken(e.target.value)}
              placeholder="STV-XXXX-XXXX-XXXX-XXXX-XXXX"
              className="w-full rounded-xl border border-[#D1CCE6] bg-[#FAF9FE] px-3 py-2 font-mono"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#6D28D9] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#5B21B6] disabled:opacity-50 cursor-pointer"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{loading ? "Verifying..." : "Verify Receipt"}</span>
          </button>
        </form>

        {result ? (
          <div className="space-y-4">
            {result.verified && result.status === "VERIFIED" ? (
              <div className="flex items-start gap-3 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-950">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
                <div>
                  <p className="font-display text-base font-bold">VERIFIED</p>
                  <p className="mt-0.5 text-xs">
                    This receipt matches an authentic payment record issued by STARKVEN Technologies.
                  </p>
                </div>
              </div>
            ) : result.status === "REVOKED" ? (
              <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
                <div>
                  <p className="font-display text-base font-bold">REVOKED</p>
                  <p className="mt-0.5 text-xs">
                    This receipt has been revoked and is no longer valid.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3 rounded-xl border border-rose-300 bg-rose-50 p-4 text-rose-950">
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" aria-hidden="true" />
                <div>
                  <p className="font-display text-base font-bold">NOT VERIFIED</p>
                  <p className="mt-0.5 text-xs">
                    {result.message || "The receipt number and verification token could not be verified."}
                  </p>
                </div>
              </div>
            )}

            {result.receiptNumber ? (
              <dl className="grid gap-3 rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-4 text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-[#4A4958]">Receipt Number</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-[#111018]">{result.receiptNumber}</dd>
                </div>
                <div>
                  <dt className="text-[#4A4958]">Issuing Organization</dt>
                  <dd className="mt-0.5 font-semibold text-[#111018]">
                    {result.issuingOrganization || "STARKVEN Technologies"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#4A4958]">Receipt Issue Date</dt>
                  <dd className="mt-0.5 font-mono text-[#111018]">{result.issueDate}</dd>
                </div>
                <div>
                  <dt className="text-[#4A4958]">Payment Status</dt>
                  <dd className="mt-0.5 font-mono font-bold text-[#111018]">{result.paymentStatus}</dd>
                </div>
                <div>
                  <dt className="text-[#4A4958]">Verified Payment Amount</dt>
                  <dd className="mt-0.5 font-semibold text-[#111018]">
                    {result.currency || "INR"} ₹{Number(result.amountReceivedInr || 0).toLocaleString("en-IN")}
                  </dd>
                </div>
              </dl>
            ) : null}
          </div>
        ) : null}

        <p className="rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-3 text-[11px] text-[#4A4958]">
          Security notice: Cryptographic verification makes unauthorized modification and fabrication harder to pass off as genuine, but does not prevent screenshots or copies. This server-side check is the source of truth.
        </p>

        <div className="flex items-center justify-between border-t border-[#E6E4F0] pt-4 text-xs text-[#4A4958]">
          <span>STARKVEN Technologies</span>
          <Link href="/" className="font-semibold text-[#6D28D9] hover:underline">
            Return to STARKVEN
          </Link>
        </div>
      </div>
    </main>
  );
}
