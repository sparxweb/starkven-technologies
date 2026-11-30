"use client";

import Link from "next/link";
import { ArrowUpRight, Check, Info } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import {
  AGENCY_PACKAGES,
  CONTENT_POLICY_NOTES,
  PRICING_DISCLOSURES,
} from "@/config/packages";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

export function PackagesSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="packages"
      className="section-light-contrast scroll-mt-20 border-b border-border py-24 sm:py-32"
    >
      <Container size="wide">
        <div className="flex flex-col justify-between gap-6 border-b border-[#D6D6DC] pb-10 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              Packages &amp; Pricing
            </p>
            <h2 className="text-chapter-title mt-3 uppercase text-[#0A0A0C]">
              Three packages. 30 posts &amp; 10 reels monthly.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#3A3A44] sm:text-base">
            Setup charges and monthly service fees are displayed separately. Advertising
            budgets, domain registration, hosting upgrades, and paid APIs remain separate.
          </p>
        </div>

        {/* Content Asset Policy Banner */}
        <div className="mt-8 rounded-2xl border border-[#E0E0E5] bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E0E0E5] pb-3">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
              Included Monthly Content Standard (All 3 Packages)
            </span>
            <span className="rounded-full bg-[#6D28D9] px-3 py-1 font-mono text-[11px] font-semibold text-white">
              30 Posts + 10 Reels / Month
            </span>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-[#3A3A44] sm:text-sm">
            {CONTENT_POLICY_NOTES.summary} {CONTENT_POLICY_NOTES.revisions}
          </p>
        </div>

        {/* Three Official Packages */}
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {AGENCY_PACKAGES.map((pkg, idx) => (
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
                      Recommended
                    </span>
                  ) : (
                    <span className="text-[11px] font-medium opacity-70">
                      Agency Package
                    </span>
                  )}
                </div>

                <h3
                  className={cn(
                    "mt-5 font-display text-2xl font-bold uppercase text-[#111018]"
                  )}
                >
                  {pkg.name}
                </h3>
                <p className="mt-1.5 text-xs text-[#4A4958]">
                  {pkg.target}
                </p>

                {/* Separated Setup + Monthly Pricing */}
                <div
                  className={cn(
                    "mt-5 grid grid-cols-2 gap-3 rounded-xl border p-4",
                    pkg.recommended
                      ? "border-[#D1CCE6] bg-white"
                      : "border-[#E6E4F0] bg-[#FAF9FE]"
                  )}
                >
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider opacity-70">
                      One-time Setup
                    </p>
                    <p className="mt-1 font-display text-2xl font-bold">
                      {pkg.setupFeeLabel}
                    </p>
                  </div>
                  <div className="border-l border-current/15 pl-3">
                    <p className="font-mono text-[10px] uppercase tracking-wider opacity-70">
                      Monthly Service
                    </p>
                    <p className="mt-1 font-display text-2xl font-bold text-accent">
                      {pkg.monthlyFeeLabel}
                    </p>
                  </div>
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
                            <span className="text-[#111018]">
                              {item}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}

                  <div className="border-t border-current/15 pt-4">
                    <p className="font-mono text-[10px] uppercase tracking-wider opacity-70">
                      Not Included (Separate)
                    </p>
                    <ul className="mt-2 space-y-1 text-[11px] opacity-80">
                      {pkg.notIncluded.map((excl) => (
                        <li key={excl}>• {excl}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="mt-7 border-t border-current/15 pt-5">
                <Button
                  href={`/signup?next=${encodeURIComponent(`/portal/request-project?package=${pkg.slug}`)}`}
                  variant={pkg.recommended ? "primary" : "outline"}
                  className="w-full justify-center"
                >
                  <span>Customise This Package</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Account-Gated Project Customisation CTA */}
        <div className="mt-10 flex flex-col items-start justify-between gap-5 rounded-2xl border-2 border-[#6D28D9]/25 bg-[#F4F0FF] p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="max-w-2xl space-y-1.5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
              Customer Workspace
            </p>
            <h3 className="font-display text-xl font-bold text-[#111018] sm:text-2xl">
              Ready to configure your package, custom features, and ad budget?
            </h3>
            <p className="text-sm text-[#4A4958]">
              Create a free STARKVEN client account to access the 5-step Project Configurator,
              save project scope drafts, and submit formal requests for our team to review.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button
              href="/signup?next=/portal/request-project"
              size="md"
            >
              <span>Create an Account to Customise Your Project</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              href="/login?next=/portal/request-project"
              variant="outline"
              size="md"
            >
              <span>Client Login</span>
            </Button>
          </div>
        </div>

        {/* Pricing Disclosures */}
        <div className="mt-8 rounded-2xl border border-[#E0E0E5] bg-white p-6 sm:p-8">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-accent">
            <Info className="h-4 w-4" aria-hidden="true" />
            <span>Pricing Transparency &amp; Scope Disclosures</span>
          </div>
          <ul className="mt-4 grid gap-2.5 text-xs leading-relaxed text-[#3A3A44] sm:grid-cols-2">
            {PRICING_DISCLOSURES.map((line) => (
              <li key={line} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-accent shrink-0" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 border-t border-[#E0E0E5] pt-4 text-xs text-[#6E6E78]">
            Have questions before creating an account?{" "}
            <Link href="/contact" className="font-semibold text-accent hover:underline">
              Contact STARKVEN directly
            </Link>
            .
          </div>
        </div>
      </Container>
    </section>
  );
}
