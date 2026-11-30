import type { Metadata } from "next";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "My Project Requests",
  robots: { index: false, follow: false },
};

function formatInr(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export default async function PortalRequestsPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: requests } = await supabase
    .from("project_requests")
    .select("*, project_request_items(*)")
    .eq("customer_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E6E4F0] bg-white p-6">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
            Submitted &amp; Saved Scopes
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#111018]">
            My Project Requests
          </h1>
        </div>
        <Button href="/portal/request-project" size="sm">
          New Project Request
        </Button>
      </div>

      {requests && requests.length > 0 ? (
        <div className="space-y-4">
          {requests.map((req) => {
            const items = Array.isArray(req.project_request_items)
              ? req.project_request_items
              : [];
            return (
              <article
                key={req.id}
                className="rounded-2xl border border-[#E6E4F0] bg-white p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E4F0] pb-4">
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#111018]">
                      {req.package_name || "Custom Scope"}
                    </h2>
                    <p className="text-xs text-[#4A4958]">
                      {req.business_name || "No business name"} · Created{" "}
                      {new Date(req.created_at).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {req.requires_custom_quotation ? (
                      <span className="rounded-full bg-[#F4F0FF] px-3 py-1 font-mono text-[10px] font-semibold text-[#6D28D9]">
                        Requires STARKVEN quotation
                      </span>
                    ) : null}
                    <span className="rounded-full border border-[#D1CCE6] px-3 py-1 font-mono text-[10px] font-bold uppercase text-[#111018]">
                      {req.status}
                    </span>
                  </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3 text-sm">
                  <div className="rounded-xl bg-[#FAF9FE] p-3">
                    <p className="text-xs text-[#4A4958]">Setup Fee</p>
                    <p className="font-bold text-[#111018]">
                      {formatInr(req.setup_fee_inr)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FAF9FE] p-3">
                    <p className="text-xs text-[#4A4958]">Monthly Fee</p>
                    <p className="font-bold text-[#6D28D9]">
                      {formatInr(req.monthly_fee_inr)}/mo
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FAF9FE] p-3">
                    <p className="text-xs text-[#4A4958]">Separate Ad Budget</p>
                    <p className="font-bold text-[#111018]">
                      {formatInr(req.ad_budget_inr)}/mo
                    </p>
                  </div>
                </div>

                {items.length > 0 ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {items.map((item: { id: string; item_label: string }) => (
                      <span
                        key={item.id}
                        className="rounded-full border border-[#E6E4F0] bg-[#FAF9FE] px-3 py-1 text-xs text-[#111018]"
                      >
                        {item.item_label}
                      </span>
                    ))}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-8 text-center">
          <p className="text-sm text-[#4A4958]">
            You have not created any project requests yet.
          </p>
          <div className="mt-4">
            <Button href="/portal/request-project" size="md">
              Launch 5-Step Project Configurator
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
