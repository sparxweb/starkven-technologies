"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Check } from "lucide-react";
import { SERVICE_DIVISIONS, type ServiceDivisionDetail } from "@/config/homepage";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

function ServicePreview({ type }: { type: ServiceDivisionDetail["visualType"] }) {
  if (type === "browser") {
    return (
      <div className="rounded-xl border border-border bg-bg p-5">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <span className="font-mono text-[10px] font-semibold text-accent">
            RESPONSIVE WEB ARCHITECTURE
          </span>
          <span className="font-mono text-[10px] text-text-muted">DESKTOP + MOBILE</span>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-12">
          <div className="rounded-lg border border-border bg-surface p-4 sm:col-span-8">
            <span className="rounded bg-accent-soft px-2 py-0.5 font-mono text-[10px] font-semibold text-accent">
              CUSTOM BUSINESS SITE
            </span>
            <p className="mt-2.5 font-sora text-base font-bold text-text-primary">
              WhatsApp + Form + Technical SEO
            </p>
            <p className="mt-1.5 text-xs text-text-secondary">
              Built for Real Estate, Coaching Institutes, Restaurants &amp; SMBs.
            </p>
          </div>
          <div className="rounded-lg border border-border-strong bg-surface p-3 sm:col-span-4 flex flex-col justify-between">
            <div className="mx-auto h-1 w-8 rounded-full bg-border-strong" />
            <div className="my-2 h-8 rounded bg-accent/15 border border-accent/30" />
            <div className="rounded bg-accent py-1 text-center text-[10px] font-medium text-white">
              WhatsApp CTA
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === "campaign") {
    return (
      <div className="rounded-xl border border-border bg-bg p-5">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <span className="font-mono text-[10px] font-semibold text-accent">
            CONTENT &amp; INSTAGRAM ADS
          </span>
          <span className="font-mono text-[10px] text-text-muted">
            PAID: INSTAGRAM ONLY
          </span>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          {[
            { ch: "Instagram", scope: "Posts · Reels · Paid Ads" },
            { ch: "YouTube", scope: "Shorts (Organic)" },
            { ch: "X", scope: "Posts (Organic)" },
          ].map((item) => (
            <div key={item.ch} className="rounded-lg border border-border bg-surface p-3">
              <p className="font-heading text-xs font-bold text-text-primary">{item.ch}</p>
              <p className="mt-1 text-[11px] text-text-secondary">{item.scope}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (type === "workflow") {
    return (
      <div className="rounded-xl border border-border bg-bg p-5">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <span className="font-mono text-[10px] font-semibold text-accent">
            INCLUDED AUTOMATION PIPELINE
          </span>
          <span className="font-mono text-[10px] text-text-muted">
            300 / 1,000 RUN CAPS
          </span>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-5">
          {["Enquiry", "Validate", "Supabase", "Sheets", "Email Alert"].map((step, i) => (
            <div
              key={step}
              className="rounded-lg border border-border bg-surface p-2.5 text-center"
            >
              <span className="font-mono text-[10px] text-accent">0{i + 1}</span>
              <p className="mt-1 font-heading text-xs font-bold text-text-primary">
                {step}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-bg p-5">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <span className="font-mono text-[10px] font-semibold text-accent">
          POWER BI &amp; EXCEL AUTOMATION
        </span>
        <span className="font-mono text-[10px] text-text-muted">SAMPLE VIEW</span>
      </div>
      <div className="mt-4 flex h-24 items-end gap-2 rounded-lg border border-border bg-surface p-3">
        {[40, 58, 52, 74, 68, 90, 82].map((h, i) => (
          <div
            key={i}
            style={{ height: `${h}%` }}
            className={cn(
              "flex-1 rounded-t-xs",
              i === 5 ? "bg-accent" : "bg-surface-subtle border border-border"
            )}
          />
        ))}
      </div>
    </div>
  );
}

export function ServicesSection() {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const current = SERVICE_DIVISIONS[activeIndex] ?? SERVICE_DIVISIONS[0];

  return (
    <section
      id="services"
      className="scroll-mt-20 border-b border-border bg-surface py-20 sm:py-28 lg:py-32"
    >
      <Container size="wide">
        <div className="flex flex-col justify-between gap-6 border-b border-border pb-10 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              Interactive Service Showcase
            </p>
            <h2 className="text-chapter-title mt-3 text-text-primary">
              Four service divisions built around real business operations.
            </h2>
          </div>
          <Button href="/services" variant="outline">
            <span>View All Service Details</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        {/* Interactive Selector + Animated Preview Stage */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div
            className="space-y-2.5 lg:col-span-5"
            role="tablist"
            aria-label="Service divisions"
          >
            {SERVICE_DIVISIONS.map((division, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={division.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveIndex(idx)}
                  className={cn(
                    "w-full rounded-xl border p-5 text-left transition-all cursor-pointer",
                    active
                      ? "border-accent bg-[#111116] text-[#F6F5F1] shadow-md"
                      : "border-border bg-bg text-text-primary hover:border-border-strong"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "font-mono text-xs font-semibold",
                        active ? "text-[#C8F542]" : "text-accent"
                      )}
                    >
                      {division.number}
                    </span>
                    <ArrowUpRight
                      className={cn(
                        "h-4 w-4",
                        active ? "text-[#C8F542]" : "text-text-muted"
                      )}
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-2 font-sora text-lg font-bold">{division.title}</h3>
                  <p
                    className={cn(
                      "mt-1 text-xs",
                      active ? "text-[#C8C8D2]" : "text-text-secondary"
                    )}
                  >
                    {division.tagline}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="flex h-full flex-col justify-between rounded-2xl border border-border bg-bg p-6 sm:p-8"
              >
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-accent">
                      DIVISION {current.number}
                    </span>
                    <span className="text-xs text-text-muted">
                      {current.pricingApproach}
                    </span>
                  </div>

                  <h3 className="font-sora text-2xl font-bold text-text-primary sm:text-3xl">
                    {current.title}
                  </h3>

                  <p className="text-sm leading-relaxed text-text-secondary sm:text-base">
                    {current.description}
                  </p>

                  <ServicePreview type={current.visualType} />

                  <div className="grid gap-4 rounded-xl border border-border bg-surface p-4 text-xs sm:grid-cols-2">
                    <div>
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                        Scope &amp; Limitations
                      </p>
                      <p className="mt-1 leading-relaxed text-text-secondary">
                        {current.limitations}
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-text-primary">
                        Included Deliverables
                      </p>
                      <ul className="mt-1 space-y-1 text-text-secondary">
                        {current.deliverables.slice(0, 4).map((d) => (
                          <li key={d} className="flex items-center gap-1.5">
                            <Check className="h-3 w-3 text-accent shrink-0" />
                            <span>{d}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
                  <Button href={`/services/${current.slug}`} size="md">
                    <span>Explore {current.title}</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button href="/contact" variant="outline" size="md">
                    <span>Start a Project</span>
                  </Button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </Container>
    </section>
  );
}
