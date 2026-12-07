"use client";

import { useState } from "react";
import { CheckCircle2, Globe, Loader2, RefreshCw, ShieldAlert } from "lucide-react";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import type { DomainVerificationReport } from "@/lib/admin/domain-verification";

export function AdminDomainVerificationCard() {
  const { locale, t } = usePreferences();
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<DomainVerificationReport | null>(null);
  const [error, setError] = useState("");

  async function runCheck() {
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/settings/domain-check", { method: "POST" });
      const json = (await res.json()) as {
        ok: boolean;
        message?: string;
        report?: DomainVerificationReport;
      };
      if (!res.ok || !json.ok || !json.report) {
        setError(json.message || "Unable to verify domains.");
      } else {
        setReport(json.report);
      }
    } catch {
      setError("Network error while contacting Resend domain check endpoint.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 space-y-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-[#6D28D9]" aria-hidden="true" />
          <h2 className="font-display text-base font-bold text-[#111018]">
            {t("admin.domainVerificationTitle")}
          </h2>
        </div>
        <button
          type="button"
          disabled={loading}
          onClick={runCheck}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#6D28D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B21B6] disabled:opacity-50 cursor-pointer"
        >
          {loading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{loading ? t("admin.checkingDomainBtn") : t("admin.runDomainCheckBtn")}</span>
        </button>
      </div>

      {error ? (
        <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-red-900">{error}</p>
      ) : null}

      {report ? (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3 rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-4">
            <div>
              <p className="text-[#4A4958]">Sender Domain</p>
              <p className="font-mono font-bold text-[#111018]">
                {report.emailDomain || "Not configured"}
              </p>
            </div>
            <div>
              <p className="text-[#4A4958]">Site HTTPS Origin</p>
              <p className="font-mono font-bold text-[#111018]">
                {report.siteDomain} ({report.siteHttpsReady ? "HTTPS Ready" : "Local / Unencrypted"})
              </p>
            </div>
            <div>
              <p className="text-[#4A4958]">Resend DNS Status</p>
              <p className="inline-flex items-center gap-1 font-mono font-bold uppercase text-[#6D28D9]">
                {report.providerStatus === "verified" ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                ) : (
                  <ShieldAlert className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                )}
                {report.providerStatus}
              </p>
            </div>
          </div>

          <p className="text-[#111018]">{report.statusMessage}</p>

          {report.records.length > 0 ? (
            <div className="overflow-x-auto rounded-xl border border-[#E6E4F0]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E6E4F0] bg-[#FAF9FE] text-[#4A4958]">
                    <th className="p-2.5">Type</th>
                    <th className="p-2.5">Name / Host</th>
                    <th className="p-2.5">Value</th>
                    <th className="p-2.5">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {report.records.map((rec, idx) => (
                    <tr key={`${rec.recordType}-${idx}`} className="border-b border-[#E6E4F0]/60">
                      <td className="p-2.5 font-mono font-semibold">{rec.recordType}</td>
                      <td className="p-2.5 font-mono break-all">{rec.name}</td>
                      <td className="p-2.5 font-mono break-all max-w-xs">{rec.value}</td>
                      <td className="p-2.5 font-mono">{rec.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}

          {report.manualSetupSteps.length > 0 ? (
            <ul className="list-disc space-y-1 ps-4 text-[#4A4958]">
              {report.manualSetupSteps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ul>
          ) : null}

          <p className="font-mono text-[10px] text-[#717082]">
            Checked: {new Date(report.checkedAtIso).toLocaleString(locale)}
          </p>
        </div>
      ) : (
        <p className="text-[#4A4958]">
          Click above to verify your Resend custom domain DNS (SPF/DKIM/DMARC) and `NEXT_PUBLIC_SITE_URL` HTTPS readiness live without exposing API credentials.
        </p>
      )}
    </div>
  );
}
