"use client";

import Link from "next/link";
import { ArrowUpRight, Check, Info } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { AGENCY_PACKAGES, PRICING_DISCLOSURES } from "@/config/packages";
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
              Three clear packages with setup &amp; monthly fees separated.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-text-secondary sm:text-base">
            Transparent agency fees without hidden retainers. Advertising budgets, domain
            registration, hosting upgrades, and paid APIs remain separate.
          </p>
        </div>

        {/* Three Official Packages */}
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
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
                  ? "border-accent bg-[#111116] text-[#F6F5F1] shadow-lg"
                  : "border-border bg-surface text-text-primary"
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-current/15 pb-4">
                  <span
                    className={cn(
                      "font-mono text-xs font-semibold",
                      pkg.recommended ? "text-[#C8F542]" : "text-accent"
                    )}
                  >
                    {pkg.code}
                  </span>
                  {pkg.recommended ? (
                    <span className="rounded-full bg-[#C8F542] px-3 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#101014]">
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
                    "mt-5 font-sora text-2xl font-bold",
                    pkg.recommended ? "text-[#F6F5F1]" : "text-text-primary"
                  )}
                >
                  {pkg.name}
                </h3>
                <p
                  className={cn(
                    "mt-1.5 text-xs",
                    pkg.recommended ? "text-[#C8C8D2]" : "text-text-secondary"
                  )}
                >
                  {pkg.target}
                </p>

                {/* Separated Setup + Monthly Pricing */}
                <div
                  className={cn(
                    "mt-5 grid grid-cols-2 gap-3 rounded-xl border p-4",
                    pkg.recommended
                      ? "border-[#2A2A35] bg-[#1C1C24]"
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
                    <p
                      className={cn(
                        "mt-1 font-display text-2xl font-bold",
                        pkg.recommended ? "text-[#C8F542]" : "text-accent"
                      )}
                    >
                      {pkg.monthlyFeeLabel}
                    </p>
                  </div>
                </div>

                <div className="mt-6 space-y-5">
                  {pkg.includedBlocks.map((block) => (
                    <div key={block.category}>
                      <p
                        className={cn(
                          "font-mono text-[10px] font-semibold uppercase tracking-wider",
                          pkg.recommended ? "text-[#C8F542]" : "text-accent"
                        )}
                      >
                        {block.category}
                      </p>
                      <ul className="mt-2 space-y-1.5">
                        {block.items.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2 text-xs leading-relaxed"
                          >
                            <Check
                              className={cn(
                                "mt-0.5 h-3.5 w-3.5 shrink-0",
                                pkg.recommended ? "text-[#C8F542]" : "text-accent"
                              )}
                              aria-hidden="true"
                            />
                            <span
                              className={
                                pkg.recommended ? "text-[#F6F5F1]" : "text-text-primary"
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
        <div className="mt-12 rounded-2xl border border-border bg-surface p-6 sm:p-8">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-accent">
            <Info className="h-4 w-4" aria-hidden="true" />
            <span>Important Pricing &amp; Platform Disclosures</span>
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
