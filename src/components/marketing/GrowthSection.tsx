"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import {
  AGENCY_FAQS,
  GROWTH_BENEFITS,
  INDUSTRIES_SERVED,
  SEVEN_STAGE_PROCESS,
} from "@/config/growth";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/cn";

export function GrowthSection() {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  return (
    <section
      id="growth"
      className="scroll-mt-20 border-b border-border bg-bg py-20 sm:py-28 lg:py-32"
    >
      <Container size="wide">
        {/* 1. Business Growth Benefits */}
        <div className="flex flex-col justify-between gap-6 border-b border-border pb-10 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              Business Growth Benefits
            </p>
            <h2 className="text-chapter-title mt-3 text-text-primary">
              Practical business outcomes—without unrealistic promises.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-text-secondary sm:text-base">
            We focus on clarity, discoverability, organized follow-ups, and clean
            reporting—never claiming guaranteed rankings or revenue percentages.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {GROWTH_BENEFITS.map((benefit, idx) => (
            <div
              key={benefit.title}
              className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-6"
            >
              <div>
                <span className="font-mono text-xs font-semibold text-accent">
                  0{idx + 1}
                </span>
                <h3 className="mt-2 font-heading text-lg font-bold text-text-primary">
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

        {/* 2. Industries Served */}
        <div className="mt-20 border-t border-border pt-16">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              Industries We Serve
            </p>
            <h3 className="text-section-title mt-3 text-text-primary">
              Tailored digital solutions across seven core sectors.
            </h3>
          </div>

          <div className="mt-8 divide-y divide-border rounded-2xl border border-border bg-surface">
            {INDUSTRIES_SERVED.map((item) => (
              <div
                key={item.industry}
                className="grid gap-3 p-5 sm:grid-cols-12 sm:items-center sm:gap-6 sm:px-7"
              >
                <p className="font-heading text-base font-bold text-text-primary sm:col-span-3">
                  {item.industry}
                </p>
                <p className="text-xs leading-relaxed text-text-muted sm:col-span-4 sm:text-sm">
                  <span className="font-semibold text-text-secondary">Problem: </span>
                  {item.problem}
                </p>
                <p className="text-xs leading-relaxed text-text-primary sm:col-span-5 sm:text-sm">
                  <span className="font-semibold text-accent">Solution: </span>
                  {item.solution}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Seven-Stage Process */}
        <div className="mt-20 border-t border-border pt-16">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              Working Process
            </p>
            <h3 className="text-section-title mt-3 text-text-primary">
              Discovery to Support in seven structured stages.
            </h3>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-7">
            {SEVEN_STAGE_PROCESS.map((stage) => (
              <div
                key={stage.step}
                className="rounded-xl border border-border bg-surface p-4"
              >
                <span className="font-mono text-xs font-semibold text-accent">
                  {stage.step}
                </span>
                <p className="mt-2 font-heading text-sm font-bold text-text-primary">
                  {stage.title}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">
                  {stage.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 4. Honest Emerging-Agency Testimonials Note + FAQs */}
        <div id="faqs" className="scroll-mt-24 mt-20 grid gap-12 border-t border-border pt-16 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent">
                Frequently Asked Questions
              </p>
              <h3 className="text-section-title mt-3 text-text-primary">
                Clear answers on pricing, timelines, ownership &amp; support.
              </h3>
            </div>

            <div className="rounded-xl border border-border bg-surface p-5 text-xs leading-relaxed text-text-secondary">
              <p className="font-heading text-sm font-bold text-text-primary">
                Note on Client Testimonials
              </p>
              <p className="mt-1.5">
                STARKVEN Technologies is an emerging agency and does not publish
                fabricated reviews. Verified customer testimonials will be added here
                only after completed client engagements.
              </p>
            </div>
          </div>

          <div className="divide-y divide-border rounded-2xl border border-border bg-surface lg:col-span-7">
            {AGENCY_FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={faq.question} className="p-5 sm:px-7">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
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
