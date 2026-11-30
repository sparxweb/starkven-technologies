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
import { PackageEstimator } from "./PackageEstimator";

export function PackagesSection({ showEstimator = true }: { showEstimator?: boolean }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="packages"
      className="scroll-mt-20 border-b border-border bg-bg py-20 sm:py-28 lg:py-32"
    >
      <Container size="wide">
        <div className="flex flex-col justify-between gap-6 border-b border-border pb-10 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              Packages &amp; Pricing
            </p>
            <h2 className="text-chapter-title mt-3 text-text-primary">
              Three packages. 30 posts &amp; 10 reels every month across all tiers.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-text-secondary sm:text-base">
            One-time setup charges are separated from monthly service charges. Ad spend,
            domains, hosting, and paid APIs remain separate.
          </p>
        </div>

        {/* Content Asset Policy Banner */}
        <div className="mt-8 rounded-xl border border-border bg-surface p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
              Included Monthly Content Standard (All 3 Packages)
            </span>
            <span className="rounded bg-[#111111] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#F4F2EE]">
              30 Posts + 10 Reels / Month
            </span>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-text-secondary sm:text-sm">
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
                "flex flex-col justify-between rounded-xl border p-6 sm:p-8 transition-transform duration-200 hover:-translate-y-0.5",
                pkg.recommended
                  ? "border-accent bg-[#171717] text-[#F4F2EE] shadow-xl"
                  : "border-border bg-surface text-text-primary"
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-current/15 pb-4">
                  <span className="font-mono text-xs font-semibold text-accent">
                    {pkg.code}
                  </span>
                  {pkg.recommended ? (
                    <span className="rounded bg-accent px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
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
                    "mt-5 font-display text-2xl font-bold",
                    pkg.recommended ? "text-[#F4F2EE]" : "text-text-primary"
                  )}
                >
                  {pkg.name}
                </h3>
                <p
                  className={cn(
                    "mt-1.5 text-xs",
                    pkg.recommended ? "text-[#D4D1CB]" : "text-text-secondary"
                  )}
                >
                  {pkg.target}
                </p>

                {/* Separated Setup + Monthly Pricing */}
                <div
                  className={cn(
                    "mt-5 grid grid-cols-2 gap-3 rounded-lg border p-4",
                    pkg.recommended
                      ? "border-[#2A2A2A] bg-[#111111]"
                      : "border-border bg-bg"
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
                            <span
                              className={
                                pkg.recommended ? "text-[#F4F2EE]" : "text-text-primary"
                              }
                            >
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
                  href={`/contact?package=${pkg.id}`}
                  variant={pkg.recommended ? "primary" : "outline"}
                  className="w-full justify-center"
                >
                  <span>Select {pkg.name}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Interactive Estimator */}
        {showEstimator ? <PackageEstimator /> : null}

        {/* Pricing Disclosures */}
        <div className="mt-12 rounded-xl border border-border bg-surface p-6 sm:p-8">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-accent">
            <Info className="h-4 w-4" aria-hidden="true" />
            <span>Pricing Transparency &amp; Scope Disclosures</span>
          </div>
          <ul className="mt-4 grid gap-2.5 text-xs leading-relaxed text-text-secondary sm:grid-cols-2">
            {PRICING_DISCLOSURES.map((line) => (
              <li key={line} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-accent shrink-0" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 border-t border-border pt-4 text-xs text-text-muted">
            Need a custom multi-workflow or enterprise build?{" "}
            <Link href="/contact" className="font-semibold text-accent hover:underline">
              Request a custom quote
            </Link>
            .
          </div>
        </div>
      </Container>
    </section>
  );
}
