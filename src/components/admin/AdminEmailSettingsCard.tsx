"use client";

import Link from "next/link";
import { AlertTriangle, CheckCircle2, Mail } from "lucide-react";
import type { EmailSenderDiagnostics } from "@/lib/email/config-validator";

interface EmailAttemptSummary {
  id: string;
  status: string;
  email_type: string;
  recipient_email: string;
  error_message: string | null;
  created_at: string;
}

interface AdminEmailSettingsCardProps {
  diagnostics: EmailSenderDiagnostics;
  lastSuccess: EmailAttemptSummary | null;
  lastFailure: EmailAttemptSummary | null;
}

export function AdminEmailSettingsCard({
  diagnostics,
  lastSuccess,
  lastFailure,
}: AdminEmailSettingsCardProps) {
  const modeBadgeClass =
    diagnostics.mode === "mode_b_production" || diagnostics.mode === "mode_c_relay"
      ? "bg-emerald-100 text-emerald-900 border-emerald-200"
      : diagnostics.mode === "mode_a_testing"
        ? "bg-amber-100 text-amber-900 border-amber-300"
        : "bg-red-100 text-red-900 border-red-200";

  return (
    <section className="rounded-2xl border border-[#E6E4F0] bg-white p-6 space-y-5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Mail className="h-4 w-4 text-[#6D28D9]" aria-hidden="true" />
          <h2 className="font-display text-base font-bold text-[#111018]">
            Email Provider &amp; Operating Mode
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <span className={`rounded-full border px-3 py-1 font-mono text-[10px] font-bold uppercase ${modeBadgeClass}`}>
            {diagnostics.modeLabel}
          </span>
          <Link
            href="/admin/email-logs"
            className="rounded-full border border-[#D1CCE6] bg-white px-3 py-1 text-[11px] font-semibold text-[#111018] hover:border-[#6D28D9]"
          >
            Open Email Logs
          </Link>
        </div>
      </div>

      {!diagnostics.canSendToExternalCustomers ? (
        <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-amber-950">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold">{diagnostics.summary}</p>
            {diagnostics.actionRequired ? <p className="text-[11px]">{diagnostics.actionRequired}</p> : null}
          </div>
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-4">
        <div>
          <p className="text-[#4A4958]">Provider</p>
          <p className="font-mono font-bold uppercase text-[#111018]">{diagnostics.provider}</p>
        </div>
        <div>
          <p className="text-[#4A4958]">Sender Address (`EMAIL_FROM`)</p>
          <p className="font-mono font-semibold text-[#111018] break-all">
            {diagnostics.senderAddress || "Not configured"}
          </p>
        </div>
        <div>
          <p className="text-[#4A4958]">Reply-To Address (`EMAIL_REPLY_TO`)</p>
          <p className="font-mono font-semibold text-[#111018] break-all">
            {diagnostics.replyToAddress || "Not configured"}
          </p>
        </div>
        <div>
          <p className="text-[#4A4958]">Max Automatic/Manual Retries</p>
          <p className="font-mono font-semibold text-[#111018]">{diagnostics.maxRetries}</p>
        </div>
        <div>
          <p className="text-[#4A4958]">Webhook Signing (`RESEND_WEBHOOK_SECRET`)</p>
          <p className="font-mono font-semibold text-[#111018]">
            {diagnostics.webhookSecretConfigured ? "Configured (Svix Verified)" : "Unconfigured (Delivered webhooks off)"}
          </p>
        </div>
        <div>
          <p className="text-[#4A4958]">Testing Mode Restriction</p>
          <p className="font-mono font-semibold text-[#111018]">
            {diagnostics.mode === "mode_a_testing"
              ? `Restricted: ${diagnostics.permittedTestRecipients.join(", ")}`
              : "Production external clients allowed"}
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-[#E6E4F0] p-3.5 space-y-1">
          <p className="font-semibold text-emerald-800 flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Last Accepted / Delivered Attempt</span>
          </p>
          {lastSuccess ? (
            <>
              <p className="font-mono text-[11px] text-[#111018]">
                {lastSuccess.email_type} → {lastSuccess.recipient_email} ({lastSuccess.status})
              </p>
              <p className="text-[11px] text-[#4A4958]">
                {new Date(lastSuccess.created_at).toLocaleString()}
              </p>
            </>
          ) : (
            <p className="text-[#4A4958]">No sent/delivered records logged yet.</p>
          )}
        </div>
        <div className="rounded-xl border border-[#E6E4F0] p-3.5 space-y-1">
          <p className="font-semibold text-red-800 flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Last Failed / Bounced Attempt</span>
          </p>
          {lastFailure ? (
            <>
              <p className="font-mono text-[11px] text-[#111018]">
                {lastFailure.email_type} → {lastFailure.recipient_email} ({lastFailure.status})
              </p>
              <p className="text-[11px] text-red-700 break-words">
                {lastFailure.error_message || "Unknown delivery error"}
              </p>
            </>
          ) : (
            <p className="text-[#4A4958]">No recent delivery errors recorded.</p>
          )}
        </div>
      </div>
    </section>
  );
}
