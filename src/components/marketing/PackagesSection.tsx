"use client";

import Link from "next/link";
import { ArrowUpRight, Check, Info } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { INTRO_OFFER_CONFIG } from "@/config/packages";
import {
  getLocalizedAddons,
  getLocalizedContentPolicy,
  getLocalizedDisclosures,
  getLocalizedPackages,
} from "@/lib/i18n/catalog";
import { useAuth } from "@/components/auth/AuthProvider";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

export function PackagesSection() {
  const prefersReducedMotion = useReducedMotion();
  const { isAuthenticated } = useAuth();
  const { language, currency, exchangeRates, formatPrice, t } = usePreferences();
  const packages = getLocalizedPackages(language);
  const addons = getLocalizedAddons(language);
  const contentPolicy = getLocalizedContentPolicy(language);
  const disclosures = getLocalizedDisclosures(language);

  function getPackageHref(slug: string) {
    const target = `/portal/request-project?package=${slug}`;
    return isAuthenticated ? target : `/signup?next=${encodeURIComponent(target)}`;
  }

  function getCustomQuoteHref() {
    const target = "/portal/request-project?mode=custom";
    return isAuthenticated ? target : `/signup?next=${encodeURIComponent(target)}`;
  }

  return (
    <section
      id="packages"
      className="section-light-contrast scroll-mt-20 border-b border-border py-24 sm:py-32"
    >
      <Container size="wide">
        <div className="flex flex-col justify-between gap-6 border-b border-[#D6D6DC] pb-10 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              {t("packages.eyebrow")}
            </p>
            <h2 className="text-chapter-title mt-3 uppercase text-[#0A0A0C]">
              {t("packages.heading")}
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#3A3A44] sm:text-base">
            {t("packages.subheading")}
          </p>
        </div>

        {/* Content Asset Policy Banner */}
        <div className="mt-8 rounded-2xl border border-[#E0E0E5] bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E0E0E5] pb-3">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
              {t("packages.bannerTitle")}
            </span>
            <span className="rounded-full bg-[#6D28D9] px-3 py-1 font-mono text-[11px] font-semibold text-white">
              {t("packages.bannerBadge")}
            </span>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-[#3A3A44] sm:text-sm">
            {contentPolicy.summary} {contentPolicy.revisions}
          </p>
        </div>

        {/* Three Official Packages */}
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {packages.map((pkg, idx) => (
            <motion.article
              key={pkg.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className={cn(
                "flex flex-col justify-between rounded-2xl border p-6 sm:p-8 transition-transform duration-200 hover:-translate-y-0.5",
                pkg.recommended
                  ? "border-2 border-[#6D28D9] bg-[#F4F0FF] text-[#111018] shadow-[0_14px_36px_rgba(109,40,217,0.12)]"
                  : "border-[#E6E4F0] bg-white text-[#111018]"
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-current/15 pb-4">
                  <span className="font-mono text-xs font-semibold text-[#6D28D9]">
                    {pkg.code}
                  </span>
                  {pkg.recommended ? (
                    <span className="rounded-full bg-[#6D28D9] px-3 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                      {t("packages.recommended")}
                    </span>
                  ) : (
                    <span className="rounded-full border border-[#D1CCE6] bg-[#FAF9FE] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6D28D9]">
                      {pkg.offerLabel}
                    </span>
                  )}
                </div>

                <h3 className="mt-5 font-display text-2xl font-bold uppercase text-[#111018]">
                  {pkg.name}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#4A4958]">
                  {pkg.summary}
                </p>

                {/* Honest Regular vs Introductory Monthly Price + Setup Fee */}
                <div
                  className={cn(
                    "mt-5 rounded-xl border p-4 space-y-3",
                    pkg.recommended
                      ? "border-[#D1CCE6] bg-white"
                      : "border-[#E6E4F0] bg-[#FAF9FE]"
                  )}
                >
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#4A4958]">
                      {t("packages.monthlyFeeLabel")}
                    </span>

                    <div className="mt-1.5 flex flex-wrap items-baseline gap-2.5">
                      <span className="font-display text-2xl font-bold text-[#6D28D9] sm:text-3xl">
                        {formatPrice(pkg.monthlyFeeInr).display}
                        <span className="text-xs font-medium text-[#4A4958]">{t("common.perMonth")}</span>
                      </span>
                    </div>
                    {currency !== "INR" && exchangeRates?.available ? (
                      <p className="mt-0.5 text-[11px] text-[#4A4958]">
                        {t("common.baseInrNote").replace("{amount}", pkg.monthlyFeeLabel)}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex items-center justify-between border-t border-[#E6E4F0] pt-2.5 text-xs">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#4A4958]">
                      {t("packages.oneTimeSetup")}
                    </span>
                    <span className="font-display text-base font-bold text-[#111018]">
                      {formatPrice(pkg.setupFeeInr).display}
                    </span>
                  </div>
                  {currency !== "INR" ? (
                    <p className="text-[10px] leading-relaxed text-[#4A4958]">
                      {exchangeRates?.available
                        ? t("packages.indicativeNote")
                        : t("common.unavailableInr")}
                    </p>
                  ) : null}
                </div>

                {/* Suitable Business Type */}
                <div className="mt-4 rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] px-3.5 py-2.5 text-xs text-[#4A4958]">
                  <span className="font-semibold text-[#111018]">{t("packages.suitableFor")} </span>
                  {pkg.suitableFor}
                </div>

                <div className="mt-6 space-y-5">
                  {pkg.includedBlocks.map((block) => (
                    <div key={block.category}>
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                        {block.category}
                      </p>
                      <ul className="mt-2 space-y-1.5">
                        {block.items.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2 text-xs leading-relaxed"
                          >
                            <Check
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent"
                              aria-hidden="true"
                            />
                            <span className="text-[#111018]">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}

                  <div className="border-t border-current/15 pt-4">
                    <p className="font-mono text-[10px] uppercase tracking-wider opacity-70">
                      {t("packages.notIncluded")}
                    </p>
                    <ul className="mt-2 space-y-1 text-[11px] opacity-80">
                      {pkg.notIncluded.map((excl) => (
                        <li key={excl}>• {excl}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="mt-7 space-y-2.5 border-t border-current/15 pt-5">
                <Button
                  href={getPackageHref(pkg.slug)}
                  variant={pkg.recommended ? "primary" : "outline"}
                  className="w-full justify-center"
                >
                  <span>{t("packages.selectPackage")}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  href={getCustomQuoteHref()}
                  variant="ghost"
                  size="sm"
                  className="w-full justify-center text-xs"
                >
                  <span>{t("packages.requestCustomQuote")}</span>
                </Button>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Account-Gated Project Customisation CTA */}
        <div className="mt-10 flex flex-col items-start justify-between gap-5 rounded-2xl border-2 border-[#6D28D9]/25 bg-[#F4F0FF] p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="max-w-2xl space-y-1.5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
              {t("packages.workspaceEyebrow")}
            </p>
            <h3 className="font-display text-xl font-bold text-[#111018] sm:text-2xl">
              {t("packages.workspaceHeading")}
            </h3>
            <p className="text-sm text-[#4A4958]">
              {isAuthenticated
                ? t("packages.workspaceAuthBody")
                : t("packages.workspaceGuestBody")}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button
              href={
                isAuthenticated
                  ? "/portal/request-project"
                  : "/signup?next=/portal/request-project"
              }
              size="md"
            >
              <span>
                {isAuthenticated
                  ? t("packages.openConfigurator")
                  : t("packages.createAccountCustomise")}
              </span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            {!isAuthenticated ? (
              <Button
                href="/login?next=/portal/request-project"
                variant="outline"
                size="md"
              >
                <span>{t("packages.clientLogin")}</span>
              </Button>
            ) : null}
          </div>
        </div>

        {/* Need More? Add Custom Services */}
        <div className="mt-10 rounded-2xl border border-[#E0E0E5] bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E0E0E5] pb-4">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
                {language === "fr" ? "Options sur mesure" : "Custom Add-Ons"}
              </p>
              <h3 className="mt-1 font-display text-xl font-bold text-[#111018]">
                {t("packages.addonsTitle")}
              </h3>
              <p className="mt-1 text-xs text-[#4A4958]">
                {t("packages.addonsDesc")}
              </p>
            </div>
            <Button
              href={
                isAuthenticated
                  ? "/portal/request-project"
                  : "/signup?next=/portal/request-project"
              }
              size="sm"
            >
              <span>{t("packages.openConfigurator")}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {addons.map((addon) => (
              <div
                key={addon.key}
                className="flex flex-col justify-between rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-semibold text-[#111018]">{addon.label}</h4>
                    <span className="shrink-0 rounded-full bg-white px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#6D28D9] border border-[#E6E4F0]">
                      {addon.billingLabel}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4A4958]">
                    {addon.description}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#E6E4F0] pt-2.5">
                  <span className="font-mono text-xs font-bold text-[#111018]">
                    {addon.unitPriceInr > 0
                      ? `${formatPrice(addon.unitPriceInr).display} / ${addon.unitLabel}`
                      : addon.pricingLabel}
                  </span>
                  <Link
                    href={
                      addon.pricingStatus === "requires_quotation"
                        ? `/contact?subject=${encodeURIComponent(addon.label)}`
                        : isAuthenticated
                          ? `/portal/request-project?addon=${encodeURIComponent(addon.key)}`
                          : `/signup?next=${encodeURIComponent(`/portal/request-project?addon=${addon.key}`)}`
                    }
                    className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#6D28D9] hover:underline"
                  >
                    <span>
                      {addon.pricingStatus === "requires_quotation"
                        ? t("packages.requestCustomQuote")
                        : t("packages.selectPackage")}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pricing Disclosures */}
        <div className="mt-8 rounded-2xl border border-[#E0E0E5] bg-white p-6 sm:p-8">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-accent">
            <Info className="h-4 w-4" aria-hidden="true" />
            <span>{t("packages.disclosuresTitle")}</span>
          </div>
          <p className="mt-2 text-xs text-[#4A4958]">
            {language === "fr"
              ? "Les taxes applicables (telles que la GST) s'appliquent en toute transparence sur les factures finales. Les frais tiers (budget publicitaire Meta, nom de domaine et hébergement payant) sont réglés séparément par le client."
              : `${INTRO_OFFER_CONFIG.taxNote} ${INTRO_OFFER_CONFIG.thirdPartyNote}`}
          </p>
          <ul className="mt-4 grid gap-2.5 text-xs leading-relaxed text-[#3A3A44] sm:grid-cols-2">
            {disclosures.map((line) => (
              <li key={line} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-accent shrink-0" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 border-t border-[#E0E0E5] pt-4 text-xs text-[#6E6E78]">
            {language === "fr" ? "Des questions avant de créer votre compte ? " : "Have questions before creating an account? "}
            <Link href="/contact" className="font-semibold text-accent hover:underline">
              {t("home.contactUs")}
            </Link>
            .
          </div>
        </div>
      </Container>
    </section>
  );
}
