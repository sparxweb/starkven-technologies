"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import {
  getLocalizedFaqs,
  getLocalizedGrowthBenefits,
} from "@/lib/i18n/catalog";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

export function GrowthSection({ showAllFaqs = false }: { showAllFaqs?: boolean }) {
  const prefersReducedMotion = useReducedMotion();
  const { language, t } = usePreferences();
  const benefits = getLocalizedGrowthBenefits(language);
  const allFaqs = getLocalizedFaqs(language);
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const faqsToShow = showAllFaqs ? allFaqs : allFaqs.slice(0, 6);
  const { scrollYProgress } = useScroll();
  const rowShiftLeft = useTransform(scrollYProgress, [0.4, 0.9], [0, -80]);
  const rowShiftRight = useTransform(scrollYProgress, [0.4, 0.9], [-60, 20]);

  const firstRow = benefits.slice(0, 3);
  const secondRow = benefits.slice(3, 6);

  return (
    <section
      id="growth"
      className="section-lavender-contrast scroll-mt-20 overflow-hidden border-b border-[#E6E4F0] py-24 sm:py-32"
    >
      <Container size="wide">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-chapter-title text-[#111018]">
            {t("home.whyChooseTitle")}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#4A4958] sm:text-base">
            {t("home.whyChooseSubtitle")}
          </p>
        </div>
      </Container>

      {/* Dual-Row Rounded Outcome Cards */}
      <div className="mt-14 space-y-4 overflow-hidden">
        <motion.div
          style={prefersReducedMotion ? undefined : { x: rowShiftLeft }}
          className="mx-auto grid max-w-[1440px] gap-4 px-5 sm:grid-cols-2 lg:grid-cols-3 lg:px-10"
        >
          {firstRow.map((benefit, idx) => (
            <div
              key={benefit.title}
              className="flex flex-col justify-between rounded-[28px] border border-[#E6E4F0] bg-white p-6 shadow-[0_8px_24px_rgba(17,16,24,0.04)] sm:p-7"
            >
              <p className="text-sm leading-relaxed text-[#4A4958]">
                “{benefit.summary}”
              </p>
              <div className="mt-6 flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D1CCE6] bg-[#F4F0FF] font-mono text-xs font-bold text-[#6D28D9]">
                  0{idx + 1}
                </span>
                <div>
                  <h3 className="font-display text-sm font-bold uppercase text-[#111018]">
                    {benefit.title}
                  </h3>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#717082]">
                    {benefit.practicalOutcome}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </motion.div>

        <motion.div
          style={prefersReducedMotion ? undefined : { x: rowShiftRight }}
          className="mx-auto grid max-w-[1440px] gap-4 px-5 sm:grid-cols-2 lg:grid-cols-3 lg:px-10"
        >
          {secondRow.map((benefit, idx) => (
            <div
              key={benefit.title}
              className="flex flex-col justify-between rounded-[28px] border border-[#E6E4F0] bg-white p-6 shadow-[0_8px_24px_rgba(17,16,24,0.04)] sm:p-7"
            >
              <p className="text-sm leading-relaxed text-[#4A4958]">
                “{benefit.summary}”
              </p>
              <div className="mt-6 flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D1CCE6] bg-[#F4F0FF] font-mono text-xs font-bold text-[#6D28D9]">
                  0{idx + 4}
                </span>
                <div>
                  <h3 className="font-display text-sm font-bold uppercase text-[#111018]">
                    {benefit.title}
                  </h3>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#717082]">
                    {benefit.practicalOutcome}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>

      <Container size="wide">
        {/* FAQ Accordion */}
        <div
          id="faqs"
          className="scroll-mt-24 mt-20 grid gap-12 border-t border-[#E6E4F0] pt-16 lg:grid-cols-12"
        >
          <div className="space-y-5 lg:col-span-5">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#6D28D9]">
              {t("home.faqEyebrow")}
            </p>
            <h3 className="text-section-title text-[#111018]">
              {t("home.faqTitle")}
            </h3>
            <p className="text-sm leading-relaxed text-[#4A4958]">
              {t("home.faqSubtitle")}
            </p>
            {!showAllFaqs ? (
              <Button href="/faq" variant="outline" size="sm">
                <span>{t("home.viewAllFaqs")}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            ) : null}
          </div>

          <div className="divide-y divide-[#E6E4F0] rounded-2xl border border-[#E6E4F0] bg-white lg:col-span-7">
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
                    <span className="font-display text-sm font-bold text-[#111018] sm:text-base">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 shrink-0 text-[#717082] transition-transform duration-200",
                        isOpen && "rotate-180 text-[#6D28D9]"
                      )}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen ? (
                    <p className="mt-3 text-xs leading-relaxed text-[#4A4958] sm:text-sm">
                      {faq.answer}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/growth"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#6D28D9] hover:underline"
          >
            <span>
              {language === "fr"
                ? "Découvrir les secteurs et notre approche"
                : "Explore Industries & Growth Approach"}
            </span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </Container>
    </section>
  );
}
