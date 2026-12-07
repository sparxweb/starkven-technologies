import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  formatInr,
  getPaymentStatusDisplay,
  getStatusBadgeClasses,
} from "@/lib/billing/status";

export const metadata: Metadata = {
  title: "Admin Client Detail",
  robots: { index: false, follow: false },
};

export default async function AdminClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const [{ data: profile }, { data: quotations }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, email, full_name, business_name, phone, website_url, role, created_at")
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("quotation_requests")
      .select("*")
      .eq("customer_id", id)
      .order("created_at", { ascending: false }),
  ]);

  if (!profile) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <Link
        href="/admin/clients"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D28D9] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to Clients</span>
      </Link>

      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 space-y-2">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
          Customer Profile
        </p>
        <h1 className="font-display text-2xl font-bold text-[#111018]">
          {profile.full_name || "Customer"}
        </h1>
        <p className="text-xs text-[#4A4958]">
          {profile.email} · Business: {profile.business_name || "N/A"} · Phone:{" "}
          {profile.phone || "N/A"} · Registered:{" "}
          {new Date(profile.created_at).toLocaleDateString("en-IN")}
        </p>
      </div>

      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 space-y-3">
        <h2 className="font-display text-base font-bold text-[#111018]">
          Project &amp; Quotation History ({quotations?.length ?? 0})
        </h2>
        {!quotations || quotations.length === 0 ? (
          <p className="text-xs text-[#4A4958]">No quotations submitted by this client yet.</p>
        ) : (
          <ul className="space-y-2.5 text-xs">
            {quotations.map((q) => {
              const project = (q.project_json ?? {}) as { package_name?: string };
              const statusInfo = getPaymentStatusDisplay(q.status, q.payment_status);
              return (
                <li
                  key={q.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] px-4 py-3"
                >
                  <div>
                    <span className="font-mono font-bold text-[#6D28D9]">
                      {q.quote_ref}
                    </span>{" "}
                    · {project.package_name || "Custom Scope"} ·{" "}
                    <strong>{formatInr(q.first_month_total_inr)}</strong> (
                    {formatInr(q.ongoing_monthly_total_inr)}/mo)
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold ${getStatusBadgeClasses(
                        statusInfo.tone
                      )}`}
                    >
                      {statusInfo.label}
                    </span>
                    <Link
                      href={`/admin/projects/${q.id}`}
                      className="font-semibold text-[#6D28D9] hover:underline"
                    >
                      Open
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
