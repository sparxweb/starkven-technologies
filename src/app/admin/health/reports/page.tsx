import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Download, Eye } from "lucide-react";
import { HEALTH_REPORT_TYPES } from "@/lib/health/reports";

export const metadata: Metadata = {
  title: "Health Report Generation Centre",
  robots: { index: false, follow: false },
};

export default function AdminHealthReportsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/health"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D28D9] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Health Centre</span>
        </Link>
      </div>

      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 space-y-2">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
          Audit &amp; Compliance Exports
        </p>
        <h1 className="font-display text-2xl font-bold text-[#111018]">
          Complete Report Generation Centre
        </h1>
        <p className="text-xs text-[#4A4958]">
          Generate and download live operational audit reports in PDF, CSV, JSON, and HTML formats. Reports reflect executed automated checks only and are not independent compliance certifications.
        </p>
      </div>

      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-5 overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-[#E6E4F0] text-[#4A4958]">
              <th className="py-2 pr-3">#</th>
              <th className="py-2 px-3">Report Type</th>
              <th className="py-2 pl-3 text-right">Download / Preview Formats</th>
            </tr>
          </thead>
          <tbody>
            {HEALTH_REPORT_TYPES.map((reportType, idx) => {
              const q = encodeURIComponent(reportType);
              return (
                <tr key={reportType} className="border-b border-[#E6E4F0]/60">
                  <td className="py-2.5 pr-3 font-mono text-[#4A4958]">{idx + 1}</td>
                  <td className="py-2.5 px-3 font-semibold text-[#111018]">{reportType}</td>
                  <td className="py-2.5 pl-3">
                    <div className="flex flex-wrap justify-end gap-1.5">
                      <a
                        href={`/api/admin/health/reports?type=${q}&format=pdf`}
                        className="inline-flex items-center gap-1 rounded-full bg-[#111018] px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-[#6D28D9]"
                      >
                        <Download className="h-3 w-3" aria-hidden="true" />
                        <span>PDF</span>
                      </a>
                      <a
                        href={`/api/admin/health/reports?type=${q}&format=csv`}
                        className="inline-flex items-center gap-1 rounded-full border border-[#D1CCE6] bg-white px-2.5 py-1 text-[10px] font-semibold text-[#111018] hover:border-[#6D28D9]"
                      >
                        <span>CSV</span>
                      </a>
                      <a
                        href={`/api/admin/health/reports?type=${q}&format=json`}
                        className="inline-flex items-center gap-1 rounded-full border border-[#D1CCE6] bg-white px-2.5 py-1 text-[10px] font-semibold text-[#111018] hover:border-[#6D28D9]"
                      >
                        <span>JSON</span>
                      </a>
                      <a
                        href={`/api/admin/health/reports?type=${q}&format=html`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-[#D1CCE6] bg-white px-2.5 py-1 text-[10px] font-semibold text-[#6D28D9] hover:border-[#6D28D9]"
                      >
                        <Eye className="h-3 w-3" aria-hidden="true" />
                        <span>HTML</span>
                      </a>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
