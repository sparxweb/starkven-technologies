"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";
import { BRIEF_PIPELINE_STAGES } from "@/lib/briefs/pricing";

export interface CatalogPackageRow {
  id: string;
  slug: string;
  code: string;
  name: string;
  setup_fee_inr: number;
  monthly_fee_inr: number;
  recommended: boolean;
  is_active: boolean;
}

export interface CatalogAddonRow {
  id: string;
  addon_key: string;
  category: string;
  label: string;
  billing_type: string;
  unit_price_inr: number;
  pricing_status: string;
  is_active: boolean;
}

export interface ProjectBriefRow {
  id: string;
  brief_ref: string;
  full_name: string;
  email: string;
  country_code: string;
  display_currency: string;
  package_slug: string;
  server_setup_total_inr: number;
  server_monthly_total_inr: number;
  status: string;
  created_at: string;
}

export function AdminCatalogClient({
  migrationRequired,
  initialPackages,
  initialAddons,
  initialBriefs,
}: {
  migrationRequired: boolean;
  initialPackages: CatalogPackageRow[];
  initialAddons: CatalogAddonRow[];
  initialBriefs: ProjectBriefRow[];
}) {
  const router = useRouter();
  const [packages, setPackages] = useState(initialPackages);
  const [addons, setAddons] = useState(initialAddons);
  const [briefs, setBriefs] = useState(initialBriefs);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function savePackage(pkg: CatalogPackageRow) {
    setBusyId(pkg.id);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/catalog", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entity: "package",
          id: pkg.id,
          setupFeeInr: pkg.setup_fee_inr,
          monthlyFeeInr: pkg.monthly_fee_inr,
          isActive: pkg.is_active,
          recommended: pkg.recommended,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; message?: string };
      setFeedback(json.ok ? `Saved ${pkg.name}.` : json.message || "Update failed.");
      if (json.ok) router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function saveAddon(addon: CatalogAddonRow) {
    setBusyId(addon.id);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/catalog", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entity: "addon",
          id: addon.id,
          unitPriceInr: addon.unit_price_inr,
          isActive: addon.is_active,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; message?: string };
      setFeedback(json.ok ? `Saved ${addon.label}.` : json.message || "Update failed.");
      if (json.ok) router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function updateBriefStage(briefId: string, status: string) {
    setBusyId(briefId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/briefs/${briefId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = (await res.json()) as { ok?: boolean; message?: string };
      if (json.ok) {
        setBriefs((prev) => prev.map((b) => (b.id === briefId ? { ...b, status } : b)));
        setFeedback(`Updated brief stage to ${status}.`);
      } else {
        setFeedback(json.message || "Failed to update stage.");
      }
    } finally {
      setBusyId(null);
    }
  }

  if (migrationRequired) {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-xs text-amber-950">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-bold">Migration 018 Required</p>
          <p>
            Apply <code className="font-mono">supabase/migrations/018_blueprint_catalog_and_briefs.sql</code> in Supabase SQL Editor to enable database-backed package pricing, add-on CRUD, regional overrides, and the project brief pipeline.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-xs">
      {feedback ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-emerald-900">
          <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      ) : null}

      {/* Package Manager */}
      <section className="rounded-2xl border border-[#E6E4F0] bg-white p-5 space-y-3 overflow-x-auto">
        <h2 className="font-display text-base font-bold text-[#111018]">Growth Packages</h2>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E6E4F0] text-[#4A4958]">
              <th className="py-2 pr-3">Package</th>
              <th className="py-2 px-3">Setup (INR)</th>
              <th className="py-2 px-3">Monthly (INR)</th>
              <th className="py-2 px-3">Active</th>
              <th className="py-2 pl-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {packages.map((pkg) => (
              <tr key={pkg.id} className="border-b border-[#E6E4F0]/60">
                <td className="py-2.5 pr-3 font-semibold text-[#111018]">
                  {pkg.name} <span className="font-mono text-[10px] text-[#6D28D9]">({pkg.code})</span>
                </td>
                <td className="py-2.5 px-3">
                  <input
                    type="number"
                    min={0}
                    value={pkg.setup_fee_inr}
                    onChange={(e) =>
                      setPackages((prev) =>
                        prev.map((p) => (p.id === pkg.id ? { ...p, setup_fee_inr: Number(e.target.value) || 0 } : p))
                      )
                    }
                    className="w-24 rounded-lg border border-[#D1CCE6] px-2 py-1 font-mono"
                  />
                </td>
                <td className="py-2.5 px-3">
                  <input
                    type="number"
                    min={0}
                    value={pkg.monthly_fee_inr}
                    onChange={(e) =>
                      setPackages((prev) =>
                        prev.map((p) => (p.id === pkg.id ? { ...p, monthly_fee_inr: Number(e.target.value) || 0 } : p))
                      )
                    }
                    className="w-24 rounded-lg border border-[#D1CCE6] px-2 py-1 font-mono"
                  />
                </td>
                <td className="py-2.5 px-3">
                  <input
                    type="checkbox"
                    checked={pkg.is_active}
                    onChange={(e) =>
                      setPackages((prev) =>
                        prev.map((p) => (p.id === pkg.id ? { ...p, is_active: e.target.checked } : p))
                      )
                    }
                  />
                </td>
                <td className="py-2.5 pl-3 text-right">
                  <button
                    type="button"
                    disabled={busyId === pkg.id}
                    onClick={() => savePackage(pkg)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#6D28D9] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#5B21B6] disabled:opacity-50 cursor-pointer"
                  >
                    {busyId === pkg.id ? <Loader2 className="h-3 w-3 animate-spin" /> : null}
                    Save
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Add-On Manager */}
      <section className="rounded-2xl border border-[#E6E4F0] bg-white p-5 space-y-3 overflow-x-auto">
        <h2 className="font-display text-base font-bold text-[#111018]">Optional Add-Ons</h2>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E6E4F0] text-[#4A4958]">
              <th className="py-2 pr-3">Add-On</th>
              <th className="py-2 px-3">Unit Price (INR)</th>
              <th className="py-2 px-3">Active</th>
              <th className="py-2 pl-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {addons.map((addon) => (
              <tr key={addon.id} className="border-b border-[#E6E4F0]/60">
                <td className="py-2.5 pr-3 font-semibold text-[#111018]">{addon.label}</td>
                <td className="py-2.5 px-3">
                  <input
                    type="number"
                    min={0}
                    value={addon.unit_price_inr}
                    onChange={(e) =>
                      setAddons((prev) =>
                        prev.map((a) => (a.id === addon.id ? { ...a, unit_price_inr: Number(e.target.value) || 0 } : a))
                      )
                    }
                    className="w-24 rounded-lg border border-[#D1CCE6] px-2 py-1 font-mono"
                  />
                </td>
                <td className="py-2.5 px-3">
                  <input
                    type="checkbox"
                    checked={addon.is_active}
                    onChange={(e) =>
                      setAddons((prev) =>
                        prev.map((a) => (a.id === addon.id ? { ...a, is_active: e.target.checked } : a))
                      )
                    }
                  />
                </td>
                <td className="py-2.5 pl-3 text-right">
                  <button
                    type="button"
                    disabled={busyId === addon.id}
                    onClick={() => saveAddon(addon)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#111018] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#6D28D9] disabled:opacity-50 cursor-pointer"
                  >
                    {busyId === addon.id ? <Loader2 className="h-3 w-3 animate-spin" /> : null}
                    Save
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Brief Pipeline */}
      <section className="rounded-2xl border border-[#E6E4F0] bg-white p-5 space-y-3 overflow-x-auto">
        <h2 className="font-display text-base font-bold text-[#111018]">
          Multi-Step Project Briefs Pipeline ({briefs.length})
        </h2>
        {briefs.length === 0 ? (
          <p className="text-[#717082]">No project briefs submitted yet.</p>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E6E4F0] text-[#4A4958]">
                <th className="py-2 pr-3">Ref</th>
                <th className="py-2 px-3">Contact</th>
                <th className="py-2 px-3">Package</th>
                <th className="py-2 px-3">Server Total (INR)</th>
                <th className="py-2 pl-3">Stage</th>
              </tr>
            </thead>
            <tbody>
              {briefs.map((b) => (
                <tr key={b.id} className="border-b border-[#E6E4F0]/60">
                  <td className="py-2.5 pr-3 font-mono font-bold text-[#6D28D9]">{b.brief_ref}</td>
                  <td className="py-2.5 px-3">
                    {b.full_name} <span className="text-[#717082]">({b.email})</span>
                  </td>
                  <td className="py-2.5 px-3 uppercase font-mono">{b.package_slug}</td>
                  <td className="py-2.5 px-3 font-mono">
                    ₹{b.server_setup_total_inr} + ₹{b.server_monthly_total_inr}/mo
                  </td>
                  <td className="py-2.5 pl-3">
                    <select
                      disabled={busyId === b.id}
                      value={b.status}
                      onChange={(e) => updateBriefStage(b.id, e.target.value)}
                      className="rounded-lg border border-[#D1CCE6] bg-white px-2 py-1 text-xs"
                    >
                      {BRIEF_PIPELINE_STAGES.map((stage) => (
                        <option key={stage} value={stage}>
                          {stage.replace("_", " ")}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
