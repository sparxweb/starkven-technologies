import type { Metadata } from "next";
import { AlertTriangle, ArrowUpRight, Bell, FileText, PlusCircle } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getServerTranslator } from "@/lib/i18n/server";
import { sanitizeApiErrorMessage } from "@/lib/security/api-guards";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Customer Workspace",
  robots: { index: false, follow: false },
};

export default async function PortalOverviewPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ lang, t }, requestsRes, notificationsRes] = await Promise.all([
    getServerTranslator(),
    supabase
      .from("project_requests")
      .select("id, package_name, status, created_at", { count: "exact" })
      .eq("customer_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("customer_notifications")
      .select("id, title, body, created_at")
      .eq("customer_id", user.id)
      .order("created_at", { ascending: false })
      .limit(4),
  ]);

  const isFr = lang === "fr";
  const requests = requestsRes.data ?? [];
  const notifications = notificationsRes.data ?? [];
  const totalCount = requestsRes.count ?? requests.length;
  const queryError = requestsRes.error || notificationsRes.error;

  return (
    <div className="space-y-6">
      {queryError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-5 text-xs text-red-900"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
          <div>
            <p className="font-semibold">
              {isFr
                ? "Impossible de charger certaines données du portail."
                : "Unable to load some workspace records."}
            </p>
            <p className="mt-0.5 text-[11px]">
              {sanitizeApiErrorMessage(queryError, "Please refresh the page in a moment.")}
            </p>
          </div>
        </div>
      ) : null}

      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 sm:p-8">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
          {t("portal.overview")}
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#111018] sm:text-3xl">
          {t("portal.dashboardTitle")}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#4A4958]">
          {t("portal.dashboardDesc")}
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Button href="/portal/request-project" size="md">
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            <span>{t("portal.startProjectRequest")}</span>
          </Button>
          <Button href="/portal/requests" variant="outline" size="md">
            <FileText className="h-4 w-4" aria-hidden="true" />
            <span>
              {t("portal.myRequests")} ({totalCount})
            </span>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6">
          <div className="flex items-center justify-between border-b border-[#E6E4F0] pb-3">
            <h2 className="font-display text-base font-bold text-[#111018]">
              {t("portal.recentProjects")}
            </h2>
            <Button href="/portal/requests" variant="ghost" size="sm">
              <span>{t("common.all")}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
          {requests && requests.length > 0 ? (
            <ul className="mt-4 space-y-2.5 text-sm">
              {requests.map((req) => (
                <li
                  key={req.id}
                  className="flex items-center justify-between rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] px-4 py-3"
                >
                  <span className="font-medium text-[#111018]">
                    {req.package_name || (isFr ? "Périmètre sur mesure" : "Custom Scope")}
                  </span>
                  <span className="rounded-full bg-[#F4F0FF] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#6D28D9]">
                    {req.status}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-[#4A4958]">
              {t("portal.noRequestsYet")}
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6">
          <div className="flex items-center gap-2 border-b border-[#E6E4F0] pb-3">
            <Bell className="h-4 w-4 text-[#6D28D9]" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-[#111018]">
              {isFr ? "Notifications" : "Notifications"}
            </h2>
          </div>
          {notifications && notifications.length > 0 ? (
            <ul className="mt-4 space-y-2.5 text-sm">
              {notifications.map((note) => (
                <li
                  key={note.id}
                  className="rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-3.5"
                >
                  <p className="font-semibold text-[#111018]">{note.title}</p>
                  <p className="mt-1 text-xs text-[#4A4958]">{note.body}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-[#4A4958]">
              {isFr
                ? "Aucune notification pour le moment. Les mises à jour de vos devis apparaîtront ici."
                : "No notifications yet. Updates on quotation reviews will appear here."}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
