"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Download, Loader2, Shield, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export function PrivacyControlsCard({ userEmail }: { userEmail: string }) {
  const [confirmEmail, setConfirmEmail] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successRef, setSuccessRef] = useState<string | null>(null);

  async function handleDeletionRequest(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setSuccessRef(null);

    if (confirmEmail.trim().toLowerCase() !== userEmail.trim().toLowerCase()) {
      setError("Please type your exact registered email address to confirm.");
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/portal/privacy/delete-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmEmail: confirmEmail.trim(), reason: reason.trim() }),
      });
      const json = (await res.json()) as { ok?: boolean; requestRef?: string; message?: string };
      if (!res.ok || !json.ok || !json.requestRef) {
        setError(json.message || "Unable to submit deletion request.");
        return;
      }
      setSuccessRef(json.requestRef);
      setConfirmEmail("");
      setReason("");
    } catch {
      setError("Network error while submitting request. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 sm:p-8 space-y-6">
      <div className="space-y-1">
        <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
          <Shield className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Data Privacy (DPDP Act &amp; GDPR)</span>
        </p>
        <h2 className="font-display text-xl font-bold text-[#111018]">
          Your Data Rights: Export &amp; Deletion
        </h2>
        <p className="text-xs leading-relaxed text-[#4A4958]">
          Download a portable copy of your personal account records or submit a verified account erasure request. Financial invoices may be retained strictly as required by tax/accounting laws.
        </p>
      </div>

      {/* Data Export */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-4">
        <div className="space-y-0.5 text-xs">
          <p className="font-bold text-[#111018]">Download My Personal Data (JSON)</p>
          <p className="text-[#4A4958]">
            Includes your profile, project requests, quotations, invoices, briefs, and notifications.
          </p>
        </div>
        <a
          href="/api/portal/privacy/export"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#111018] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#6D28D9]"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Export My Data</span>
        </a>
      </div>

      {/* Account Deletion Request */}
      <form onSubmit={handleDeletionRequest} noValidate className="space-y-4 border-t border-[#E6E4F0] pt-5">
        <p className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-900">
          <Trash2 className="h-4 w-4 text-rose-600" aria-hidden="true" />
          <span>Request Account &amp; Data Deletion</span>
        </p>

        {error ? (
          <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>{error}</span>
          </div>
        ) : null}

        {successRef ? (
          <div role="status" className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <span>
              Deletion request logged under reference <strong className="font-mono">{successRef}</strong>. Our privacy team will review and confirm completion.
            </span>
          </div>
        ) : null}

        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            label={`Type "${userEmail}" to confirm`}
            name="confirmEmail"
            type="email"
            placeholder={userEmail}
            value={confirmEmail}
            onChange={(e) => setConfirmEmail(e.target.value)}
            required
          />
          <Input
            label="Reason (Optional)"
            name="reason"
            placeholder="Optional note for our privacy team"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </div>

        <Button type="submit" variant="secondary" size="sm" disabled={busy}>
          {busy ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              <span>Submitting Request...</span>
            </>
          ) : (
            <span>Submit Deletion Request</span>
          )}
        </Button>
      </form>
    </div>
  );
}
