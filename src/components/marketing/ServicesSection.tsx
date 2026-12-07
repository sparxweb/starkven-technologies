"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Check } from "lucide-react";
import { getLocalizedServices } from "@/lib/i18n/catalog";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

export function ServicesSection() {
  const prefersReducedMotion = useReducedMotion();
  const { language, t } = usePreferences();
  const divisions = getLocalizedServices(language);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  return (
    <section
      id="services"
      className="section-light-contrast scroll-mt-20 border-b border-border py-24 sm:py-32"
    >
      <Container size="wide">
        {/* Giant Uppercase SERVICES Heading (Matches Reference 00:05-00:08) */}
        <div className="flex flex-col justify-between gap-6 pb-10 lg:flex-row lg:items-end">
          <h2 className="text-chapter-title uppercase text-[#0A0A0C]">{t("home.servicesHeading")}</h2>
          <Button href="/services" variant="outline" size="md">
            <span>{t("home.allServices")}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>

        {/* Stacked Numbered Hairline Rows */}
        <div className="divide-y divide-[#D6D6DC] border-y border-[#D6D6DC]">
          {divisions.map((division, idx) => {
            const isExpanded = expandedIndex === idx;

            return (
              <div key={division.id} className="py-8 sm:py-11">
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => setExpandedIndex(isExpanded ? null : idx)}
                  className="grid w-full items-start gap-5 text-left lg:grid-cols-12 lg:items-center cursor-pointer group"
                >
                  <div className="lg:col-span-3">
                    <span
                      className={cn(
                        "font-display text-5xl font-bold tracking-tight transition-colors sm:text-6xl",
                        isExpanded ? "text-accent" : "text-[#0A0A0C] group-hover:text-accent"
                      )}
                    >
                      {division.number}
                    </span>
                  </div>

                  <div className="flex items-start justify-between gap-4 lg:col-span-9">
                    <div className="max-w-2xl space-y-2">
                      <h3 className="font-display text-lg font-bold uppercase tracking-tight text-[#0A0A0C] sm:text-2xl">
                        {division.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-[#4A4A55] sm:text-base">
                        {division.tagline}
                      </p>
                    </div>
                    <ArrowUpRight
                      className={cn(
                        "mt-1 h-5 w-5 shrink-0 transition-transform",
                        isExpanded ? "rotate-45 text-accent" : "text-[#6E6E78] group-hover:text-[#0A0A0C]"
                      )}
                      aria-hidden="true"
                    />
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isExpanded ? (
                    <motion.div
                      initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-6 grid gap-6 rounded-2xl border border-[#E0E0E5] bg-white p-6 sm:p-8 lg:grid-cols-12">
                        <div className="space-y-4 lg:col-span-7">
                          <p className="text-sm leading-relaxed text-[#3A3A44] sm:text-base">
                            {division.description}
                          </p>
                          <p className="text-xs leading-relaxed text-[#6E6E78]">
                            <strong className="text-[#0A0A0C]">{t("home.scopeLimits")} </strong>
                            {division.limitations}
                          </p>
                          <div className="pt-2">
                            <Link
                              href={`/services/${division.slug}`}
                              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-accent hover:underline"
                            >
                              <span>{t("home.explorePrefix")} {division.title}</span>
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                          </div>
                        </div>

                        <div className="lg:col-span-5">
                          <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6E6E78]">
                            {t("home.keyDeliverables")}
                          </p>
                          <ul className="mt-3 space-y-2">
                            {division.deliverables.map((item) => (
                              <li
                                key={item}
                                className="flex items-start gap-2 text-xs font-medium text-[#0A0A0C]"
                              >
                                <Check
                                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent"
                                  aria-hidden="true"
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
