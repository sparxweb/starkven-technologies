import type { Metadata } from "next";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";
import {
  AdminCatalogClient,
  type CatalogAddonRow,
  type CatalogPackageRow,
  type ProjectBriefRow,
} from "@/components/admin/AdminCatalogClient";

export const metadata: Metadata = {
  title: "Catalog, Pricing & Briefs Manager",
  robots: { index: false, follow: false },
};

export default async function AdminCatalogPage() {
  const supabase = await createSupabaseServerClient();
  const [pkgRes, addonRes, briefRes] = supabase
    ? await Promise.all([
        supabase.from("service_packages").select("*").order("sort_order", { ascending: true }),
        supabase.from("service_addons").select("*").order("sort_order", { ascending: true }),
        supabase.from("project_briefs").select("*").order("created_at", { ascending: false }).limit(50),
      ])
    : [
        { data: [], error: null },
        { data: [], error: null },
        { data: [], error: null },
      ];

  const migrationRequired =
    !supabase ||
    isMissingSchemaError(pkgRes.error) ||
    isMissingSchemaError(addonRes.error) ||
    isMissingSchemaError(briefRes.error);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
          Blueprint Catalogue &amp; Pipeline
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#111018]">
          Packages, Add-Ons &amp; Briefs Manager
        </h1>
        <p className="mt-1 text-xs text-[#4A4958]">
          Manage package pricing, optional add-ons, and multi-step project brief lead stages with full audit logging.
        </p>
      </div>

      <AdminCatalogClient
        migrationRequired={migrationRequired}
        initialPackages={migrationRequired ? [] : ((pkgRes.data ?? []) as CatalogPackageRow[])}
        initialAddons={migrationRequired ? [] : ((addonRes.data ?? []) as CatalogAddonRow[])}
        initialBriefs={migrationRequired ? [] : ((briefRes.data ?? []) as ProjectBriefRow[])}
      />
    </div>
  );
}
