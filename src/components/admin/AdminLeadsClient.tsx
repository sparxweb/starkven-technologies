"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { usePreferences } from "@/components/providers/PreferencesProvider";

export interface LeadEnquiryRow {
  id: string;
  full_name: string;
  business_name: string;
  email: string;
  phone: string;
  service: string;
  estimated_budget: string;
  package_interested: string;
  website_url: string;
  preferred_contact: string;
  message: string;
  source_page: string;
  preferred_language: string;
  status: string;
  admin_notes: string;
  created_at: string;
}

const LEAD_STATUSES = ["new", "contacted", "qualified", "converted", "archived"] as const;

export function AdminLeadsClient({
  leads,
  migrationRequired,
}: {
  leads: LeadEnquiryRow[];
  migrationRequired: boolean;
}) {
  const router = useRouter();
  const { locale, t } = usePreferences();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msgById, setMsgById] = useState<Record<string, string>>({});

  if (migrationRequired) {
    return (
      <div className="rounded-2xl border border-amber-300 bg-amber-50 p-6 text-xs text-amber-950">
        Apply <code className="font-mono">supabase/migrations/010_master_completion_operations_and_i18n.sql</code> in Supabase SQL Editor to enable persistent Contact Enquiries & Leads tracking.
      </div>
    );
  }

  const filtered = leads.filter((lead) => {
    if (statusFilter !== "all" && lead.status !== statusFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return [lead.full_name, lead.business_name, lead.email, lead.service, lead.message]
      .join(" ")
      .toLowerCase()
      .includes(q);
  });

  async function updateLead(id: string, payload: { status?: string; adminNotes?: string }) {
    setBusyId(id);
    setMsgById((p) => ({ ...p, [id]: "" }));
    try {
      const res = await fetch(`/api/admin/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !json.ok) {
        setMsgById((p) => ({ ...p, [id]: json.message || "Update failed." }));
      } else {
        setMsgById((p) => ({ ...p, [id]: "Saved." }));
        router.refresh();
      }
    } catch {
      setMsgById((p) => ({ ...p, [id]: "Network error." }));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 rounded-2xl border border-[#E6E4F0] bg-white p-4">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, email, business, service..."
          className="flex-1 min-w-[200px] rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-[#D1CCE6] px-3 py-2 text-xs"
        >
          <option value="all">{t("admin.allStatuses")}</option>
          {LEAD_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-8 text-center text-sm text-[#4A4958]">
          {t("admin.leadsEmpty")}
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((lead) => (
            <article
              key={lead.id}
              className="rounded-2xl border border-[#E6E4F0] bg-white p-5 space-y-3 text-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase text-[#6D28D9]">
                    {lead.service} · {lead.source_page} · {lead.preferred_language.toUpperCase()}
                  </p>
                  <h2 className="mt-1 font-display text-base font-bold text-[#111018]">
                    {lead.full_name} {lead.business_name ? `— ${lead.business_name}` : ""}
                  </h2>
                  <p className="text-[#4A4958]">
                    <a href={`mailto:${lead.email}`} className="font-semibold text-[#6D28D9] hover:underline">
                      {lead.email}
                    </a>{" "}
                    · {lead.phone || "No phone"} · {lead.preferred_contact}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    aria-label={`Lead status for ${lead.full_name}`}
                    value={lead.status}
                    disabled={busyId === lead.id}
                    onChange={(e) => updateLead(lead.id, { status: e.target.value })}
                    className="rounded-lg border border-[#D1CCE6] px-2.5 py-1.5 font-semibold"
                  >
                    {LEAD_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="rounded-xl bg-[#FAF9FE] p-3 text-[#111018] whitespace-pre-line">
                {lead.message}
              </div>

              <div className="flex flex-wrap gap-3 text-[11px] text-[#4A4958]">
                {lead.estimated_budget ? <span>Budget: <strong>{lead.estimated_budget}</strong></span> : null}
                {lead.package_interested ? <span>Package: <strong>{lead.package_interested}</strong></span> : null}
                <span>Received: {new Date(lead.created_at).toLocaleString(locale)}</span>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <input
                  type="text"
                  value={notesById[lead.id] ?? lead.admin_notes ?? ""}
                  onChange={(e) =>
                    setNotesById((p) => ({ ...p, [lead.id]: e.target.value }))
                  }
                  placeholder="Admin follow-up note..."
                  className="flex-1 min-w-[200px] rounded-xl border border-[#D1CCE6] px-3 py-1.5"
                />
                <button
                  type="button"
                  disabled={busyId === lead.id}
                  onClick={() =>
                    updateLead(lead.id, {
                      adminNotes: notesById[lead.id] ?? lead.admin_notes ?? "",
                    })
                  }
                  className="rounded-full bg-[#111018] px-4 py-1.5 font-semibold text-white hover:bg-[#2a273a] cursor-pointer"
                >
                  Save Note
                </button>
                {msgById[lead.id] ? (
                  <span className="self-center text-emerald-700 font-semibold">
                    {msgById[lead.id]}
                  </span>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
