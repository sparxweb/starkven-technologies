import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, FileDown } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/Button";
import {
  formatInr,
  getPaymentStatusDisplay,
  getStatusBadgeClasses,
} from "@/lib/billing/status";

export const metadata: Metadata = {
  title: "My Projects",
  robots: { index: false, follow: false },
};

export default async function PortalProjectsPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ data: quotations }, { data: invoices }] = await Promise.all([
    supabase
      .from("quotation_requests")
      .select("*")
      .eq("customer_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("invoices")
      .select("id, quotation_id, billing_id")
      .eq("customer_id", user.id),
  ]);

  const invoiceByQuote = new Map((invoices ?? []).map((i) => [i.quotation_id, i]));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E6E4F0] bg-white p-6">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
            Client Workspace
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#111018]">
            My Projects &amp; Payment Status
          </h1>
        </div>
        <Button href="/portal/request-project" size="sm">
          New Project Request
        </Button>
      </div>

      {quotations && quotations.length > 0 ? (
        <div className="space-y-4">
          {quotations.map((q) => {
            const project = (q.project_json ?? {}) as { package_name?: string };
            const statusInfo = getPaymentStatusDisplay(q.status, q.payment_status);
            const inv = invoiceByQuote.get(q.id);

            return (
              <article
                key={q.id}
                className="rounded-2xl border border-[#E6E4F0] bg-white p-6 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E6E4F0] pb-4">
                  <div>
                    <p className="font-mono text-xs font-bold text-[#6D28D9]">
                      {q.quote_ref}
                    </p>
                    <h2 className="mt-0.5 font-display text-lg font-bold text-[#111018]">
                      {project.package_name || "Custom Scope"}
                    </h2>
                    <p className="text-xs text-[#4A4958]">
                      Submitted{" "}
                      {new Date(q.created_at).toLocaleDateString("en-IN", {
                        dateStyle: "medium",
                      })}{" "}
                      · Project Status: <span className="font-mono">{q.status}</span>
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-3 py-1 font-mono text-[10px] font-bold uppercase ${getStatusBadgeClasses(
                      statusInfo.tone
                    )}`}
                  >
                    {statusInfo.label}
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 text-sm">
                  <div className="rounded-xl bg-[#FAF9FE] p-3">
                    <p className="text-xs text-[#4A4958]">First-Month Amount</p>
                    <p className="font-bold text-[#111018]">
                      {formatInr(q.first_month_total_inr)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FAF9FE] p-3">
                    <p className="text-xs text-[#4A4958]">Recurring Monthly Amount</p>
                    <p className="font-bold text-[#6D28D9]">
                      {formatInr(q.ongoing_monthly_total_inr)}/mo
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Link
                    href={`/portal/projects/${q.id}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#6D28D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B21B6]"
                  >
                    <span>Open Project</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <a
                    href={`/api/portal/quotations/${q.id}/pdf`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#D1CCE6] px-4 py-2 text-xs font-semibold text-[#111018] hover:border-[#6D28D9]"
                  >
                    <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Quotation PDF</span>
                  </a>
                  {inv ? (
                    <a
                      href={`/api/portal/invoices/${inv.id}/pdf`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-900"
                    >
                      <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Receipt PDF ({inv.billing_id})</span>
                    </a>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-8 text-center text-sm text-[#4A4958]">
          No projects submitted yet.
        </div>
      )}
    </div>
  );
}
