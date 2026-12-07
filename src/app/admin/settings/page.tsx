import type { Metadata } from "next";
import { STARKVEN_CONTACT_EMAIL } from "@/config/site";

export const metadata: Metadata = {
  title: "Admin Settings",
  robots: { index: false, follow: false },
};

export default function AdminSettingsPage() {
  const hasResendKey = Boolean(process.env.RESEND_API_KEY?.trim());
  const emailFrom = process.env.EMAIL_FROM?.trim() || "Not configured";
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
          System &amp; Security Configuration
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#111018]">
          Admin Settings &amp; Security Status
        </h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 space-y-3 text-xs">
          <h2 className="font-display text-base font-bold text-[#111018]">
            Environment Readiness
          </h2>
          <p>
            <strong>RESEND_API_KEY:</strong>{" "}
            {hasResendKey ? "Configured (hidden)" : "Missing"}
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
              ? "Configured (server-side only, hidden)"
              : "Not set (using authenticated RLS + SECURITY DEFINER RPCs)"}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 space-y-3 text-xs">
          <h2 className="font-display text-base font-bold text-[#111018]">
            Role &amp; Privilege Protection
          </h2>
          <p className="text-[#4A4958]">
            Public signups always receive the <code className="rounded bg-[#F4F0FF] px-1 py-0.5 font-mono text-[11px] text-[#6D28D9]">customer</code>{" "}
            role, and browser/client sessions cannot elevate their own role.
          </p>
          <ul className="list-disc space-y-1.5 pl-4 text-[#4A4958]">
            <li>
              PostgreSQL trigger <code className="font-mono text-[11px]">prevent_profile_role_escalation()</code>{" "}
              (<code className="font-mono text-[11px]">SECURITY INVOKER</code>) rejects role changes from non-<code className="font-mono text-[11px]">service_role</code> sessions.
            </li>
            <li>
              All <code className="font-mono text-[11px]">/admin</code> pages and <code className="font-mono text-[11px]">/api/admin/*</code> endpoints verify server-side session + verified email + <code className="font-mono text-[11px]">role = &apos;admin&apos;</code>.
            </li>
            <li>
              Initial administrator bootstrap provisioning is locked and disabled.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
