import type { Metadata } from "next";
import { STARKVEN_CONTACT_EMAIL } from "@/config/site";
import { getServerTranslator } from "@/lib/i18n/server";
import { AdminDomainVerificationCard } from "@/components/admin/AdminDomainVerificationCard";
import { AdminTranslationsPanel } from "@/components/admin/AdminTranslationsPanel";

export const metadata: Metadata = {
  title: "Admin Settings",
  robots: { index: false, follow: false },
};

export default async function AdminSettingsPage() {
  const { lang, t } = await getServerTranslator();
  const isFr = lang === "fr";

  const hasResendKey = Boolean(process.env.RESEND_API_KEY?.trim());
  const emailFrom = process.env.EMAIL_FROM?.trim() || (isFr ? "Non configuré" : "Not configured");
  const managerEmail =
    process.env.MANAGER_NOTIFICATION_EMAIL?.trim() || STARKVEN_CONTACT_EMAIL;
  const hasServiceRole = Boolean(
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
      process.env.SUPABASE_SECRET_KEY?.trim()
  );

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
          {t("admin.settingsEyebrow")}
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#111018]">
          {t("admin.settingsHeading")}
        </h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 space-y-3 text-xs">
          <h2 className="font-display text-base font-bold text-[#111018]">
            {t("admin.envReadiness")}
          </h2>
          <p>
            <strong>RESEND_API_KEY:</strong>{" "}
            {hasResendKey
              ? isFr
                ? "Configuré (masqué)"
                : "Configured (hidden)"
              : isFr
                ? "Manquant"
                : "Missing"}
          </p>
          <p>
            <strong>EMAIL_FROM:</strong> {emailFrom}
          </p>
          <p>
            <strong>MANAGER_NOTIFICATION_EMAIL:</strong> {managerEmail}
          </p>
          <p>
            <strong>SUPABASE_SERVICE_ROLE_KEY:</strong>{" "}
            {hasServiceRole
              ? isFr
                ? "Configuré (côté serveur uniquement, masqué)"
                : "Configured (server-side only, hidden)"
              : isFr
                ? "Non défini (RLS authentifiée + RPC SECURITY DEFINER)"
                : "Not set (using authenticated RLS + SECURITY DEFINER RPCs)"}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 space-y-3 text-xs">
          <h2 className="font-display text-base font-bold text-[#111018]">
            {t("admin.roleProtection")}
          </h2>
          <p className="text-[#4A4958]">{t("admin.roleProtectionIntro")}</p>
          <ul className="list-disc space-y-1.5 pl-4 text-[#4A4958]">
            <li>
              {isFr ? (
                <>
                  Le déclencheur PostgreSQL{" "}
                  <code className="font-mono text-[11px]">prevent_profile_role_escalation()</code>{" "}
                  (<code className="font-mono text-[11px]">SECURITY INVOKER</code>) rejette les changements de rôle non-<code className="font-mono text-[11px]">service_role</code>.
                </>
              ) : (
                <>
                  PostgreSQL trigger <code className="font-mono text-[11px]">prevent_profile_role_escalation()</code>{" "}
                  (<code className="font-mono text-[11px]">SECURITY INVOKER</code>) rejects role changes from non-<code className="font-mono text-[11px]">service_role</code> sessions.
                </>
              )}
            </li>
            <li>
              {isFr ? (
                <>
                  Toutes les pages <code className="font-mono text-[11px]">/admin</code> et routes <code className="font-mono text-[11px]">/api/admin/*</code> vérifient la session serveur, l&apos;e-mail vérifié et <code className="font-mono text-[11px]">role = &apos;admin&apos;</code>.
                </>
              ) : (
                <>
                  All <code className="font-mono text-[11px]">/admin</code> pages and <code className="font-mono text-[11px]">/api/admin/*</code> endpoints verify server-side session + verified email + <code className="font-mono text-[11px]">role = &apos;admin&apos;</code>.
                </>
              )}
            </li>
            <li>
              {isFr
                ? "L'amorçage initial de l'administrateur est verrouillé et désactivé."
                : "Initial administrator bootstrap provisioning is locked and disabled."}
            </li>
          </ul>
        </div>
      </div>

      <AdminDomainVerificationCard />

      <AdminTranslationsPanel />
    </div>
  );
}
