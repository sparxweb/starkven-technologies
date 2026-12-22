import type { ReactNode } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, ShieldCheck } from "lucide-react";
import { getServerTranslator } from "@/lib/i18n/server";
import { SITE_CONFIG } from "@/config/site";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { Container } from "@/components/ui/Container";

interface AuthShellProps {
  badge: string;
  title: string;
  description: string;
  bullets: string[];
  configured: boolean;
  missingVars?: string[];
  invalidUrl?: boolean;
  children: ReactNode;
}

export async function AuthShell({
  badge,
  title,
  description,
  bullets,
  configured,
  missingVars = [],
  invalidUrl = false,
  children,
}: AuthShellProps) {
  const { t } = await getServerTranslator();

  return (
    <section className="bg-[#FAF9FE] py-16 sm:py-24">
      <Container size="narrow">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            aria-label={SITE_CONFIG.name}
            className="inline-flex items-center transition-opacity hover:opacity-85"
          >
            <BrandLogo size="sm" priority />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#4A4958] transition-colors hover:text-[#111018]"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            <span>{t("auth.backToWebsite")}</span>
          </Link>
        </div>

        <div className="grid gap-8 rounded-2xl border border-[#E6E4F0] bg-white p-6 shadow-[0_12px_36px_rgba(17,16,24,0.04)] sm:p-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5 lg:border-e lg:border-[#E6E4F0] lg:pe-8">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F0FF] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#6D28D9]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{badge}</span>
            </span>

            <h1 className="font-display text-2xl font-bold text-[#111018] sm:text-3xl">
              {title}
            </h1>

            <p className="text-sm leading-relaxed text-[#4A4958]">{description}</p>

            <ul className="space-y-2.5 border-t border-[#E6E4F0] pt-4 text-xs text-[#4A4958]">
              {bullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#6D28D9]" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>

            {!configured ? (
              <div
                role="status"
                className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950"
              >
                <div className="flex items-center gap-2 font-semibold">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                  <span>Supabase Credentials Not Configured</span>
                </div>
                <p className="mt-1.5 text-amber-900">
                  {invalidUrl ? (
                    <>
                      <code className="font-mono break-all">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
                      is not a valid <code className="font-mono">https://</code> URL.{" "}
                    </>
                  ) : null}
                  Missing in <code className="font-mono">.env.local</code>:{" "}
                  <code className="font-mono break-all">
                    {missingVars.length > 0
                      ? missingVars.join(", ")
                      : "NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"}
                  </code>
                  . Then apply{" "}
                  <code className="font-mono break-all">
                    supabase/migrations/001_phase3_customer_portal.sql
                  </code>{" "}
                  and restart Next.js. No fake login is simulated.
                </p>
              </div>
            ) : null}
          </div>

          <div className="lg:col-span-7">{children}</div>
        </div>
      </Container>
    </section>
  );
}
