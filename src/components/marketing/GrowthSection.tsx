"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { AGENCY_FAQS, GROWTH_BENEFITS } from "@/config/growth";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

export function GrowthSection({ showAllFaqs = false }: { showAllFaqs?: boolean }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const faqsToShow = showAllFaqs ? AGENCY_FAQS : AGENCY_FAQS.slice(0, 6);

  return (
    <section
      id="growth"
      className="scroll-mt-20 border-b border-border bg-surface py-20 sm:py-28 lg:py-32"
    >
      <Container size="wide">
        {/* Why STARKVEN: Practical Benefits */}
        <div className="flex flex-col justify-between gap-6 border-b border-border pb-10 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              Why STARKVEN
            </p>
            <h2 className="text-chapter-title mt-3 text-text-primary">
              Practical business benefits—without guaranteed-ranking hype.
            </h2>
          </div>
          <Button href="/growth" variant="outline">
            <span>Explore Growth &amp; Industries</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {GROWTH_BENEFITS.map((benefit, idx) => (
            <div
              key={benefit.title}
              className="flex flex-col justify-between rounded-2xl border border-border bg-bg p-6"
            >
              <div>
                <span className="font-mono text-xs font-bold text-accent">
                  0{idx + 1}
                </span>
                <h3 className="mt-2 font-sora text-lg font-bold text-text-primary">
                  {benefit.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                  {benefit.summary}
                </p>
              </div>
              <p className="mt-4 border-t border-border pt-3 text-xs font-medium text-text-primary">
                {benefit.practicalOutcome}
              </p>
            </div>
          ))}
        </div>

        {/* FAQ Preview */}
        <div id="faqs" className="scroll-mt-24 mt-20 grid gap-12 border-t border-border pt-16 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              FAQ
            </p>
            <h3 className="text-section-title text-text-primary">
              Clear answers on pricing, ads, domains, hosting &amp; automation.
            </h3>
            <p className="text-sm leading-relaxed text-text-secondary">
              Everything is scoped transparently before work starts—including third-party
              domain, hosting, and Meta ad account ownership.
            </p>
            {!showAllFaqs ? (
              <Link
                href="/faq"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
              >
                <span>View all 10 FAQs</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : null}
          </div>

          <div className="divide-y divide-border rounded-2xl border border-border bg-bg lg:col-span-7">
            {faqsToShow.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={faq.question} className="p-5 sm:px-7">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="font-heading text-sm font-bold text-text-primary sm:text-base">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 shrink-0 text-text-muted transition-transform duration-200",
                        isOpen && "rotate-180 text-accent"
                      )}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen ? (
                    <p className="mt-3 text-xs leading-relaxed text-text-secondary sm:text-sm">
                      {faq.answer}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}
