"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, X } from "lucide-react";
import { INSIGHT_ARTICLES, type InsightArticle } from "@/config/homepage";
import { Container } from "@/components/ui/Container";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function InsightsSection() {
  const scopeRef = useRef<HTMLElement | null>(null);
  const [activeArticle, setActiveArticle] = useState<InsightArticle | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".insight-row", {
          y: 22,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: "power2.out",
          scrollTrigger: {
            trigger: scopeRef.current,
            start: "top 75%",
            once: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: scopeRef }
  );

  useEffect(() => {
    if (!activeArticle) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveArticle(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [activeArticle]);

  const [leadArticle, ...restArticles] = INSIGHT_ARTICLES;

  return (
    <section
      id="insights"
      ref={scopeRef}
      className="scroll-mt-20 border-b border-border bg-bg py-20 sm:py-28 lg:py-32"
    >
      <Container size="wide">
        <div className="flex flex-col justify-between gap-6 border-b border-border pb-10 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              Insights &amp; Editorial
            </p>
            <h2 className="text-chapter-title mt-3 text-text-primary">
              Practical perspectives on web engineering, automation &amp; data.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-text-secondary sm:text-base">
            Editorial previews written for founders and operators—clearly marked as
            preview articles without fabricated research claims.
          </p>
        </div>

        {/* Magazine-style Featured Lead Article */}
        {leadArticle ? (
          <article className="insight-row mt-10 grid gap-8 rounded-2xl border border-border bg-surface p-6 sm:p-10 lg:grid-cols-12 lg:items-center">
            <div className="space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                  {leadArticle.category}
                </span>
                <span className="rounded bg-accent-soft px-2.5 py-0.5 text-[11px] font-medium text-accent">
                  {leadArticle.statusLabel}
                </span>
                <span className="font-mono text-xs text-text-muted">
                  {leadArticle.readTime}
                </span>
              </div>

              <h3 className="font-display text-2xl font-bold leading-snug text-text-primary sm:text-3xl">
                {leadArticle.title}
              </h3>

              <p className="text-sm leading-relaxed text-text-secondary sm:text-base">
                {leadArticle.summary}
              </p>

              <button
                type="button"
                onClick={() => setActiveArticle(leadArticle)}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline cursor-pointer"
              >
                <span>Read Editorial Preview</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="rounded-xl border border-border bg-bg p-6 lg:col-span-5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                Preview Highlights
              </p>
              <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-text-secondary">
                {leadArticle.keyPoints.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-accent shrink-0" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ) : null}

        {/* Publication Rows */}
        <div className="mt-10 divide-y divide-border border-t border-border">
          {restArticles.map((article) => (
            <article
              key={article.slug}
              className="insight-row grid items-start gap-5 py-7 lg:grid-cols-12 lg:gap-8"
            >
              <div className="flex flex-wrap items-center gap-2.5 lg:col-span-3">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                  {article.category}
                </span>
                <span className="rounded border border-border bg-surface px-2 py-0.5 text-[11px] text-text-muted">
                  {article.statusLabel}
                </span>
              </div>

              <div className="space-y-2 lg:col-span-6">
                <h3 className="font-heading text-xl font-bold leading-snug text-text-primary">
                  {article.title}
                </h3>
                <p className="text-sm leading-relaxed text-text-secondary">
                  {article.summary}
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 lg:col-span-3 lg:flex-col lg:items-end">
                <span className="font-mono text-xs text-text-muted">
                  {article.readTime}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveArticle(article)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-text-primary hover:text-accent transition-colors cursor-pointer"
                >
                  <span>Read Preview</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </Container>

      {activeArticle ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-text-primary/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={activeArticle.title}
          onClick={() => setActiveArticle(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-border bg-surface p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                  {activeArticle.category} · {activeArticle.statusLabel}
                </span>
                <h3 className="mt-2 font-display text-2xl font-bold text-text-primary">
                  {activeArticle.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Close article preview"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border text-text-secondary hover:text-text-primary cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-text-secondary sm:text-base">
              {activeArticle.summary}
            </p>

            <div className="mt-6 rounded-xl border border-border bg-bg p-5">
              <p className="font-mono text-xs uppercase tracking-wider text-text-primary">
                Key Takeaways (Editorial Preview)
              </p>
              <ul className="mt-3 space-y-2.5 text-sm text-text-secondary">
                {activeArticle.keyPoints.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 rounded-full bg-accent shrink-0" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs text-text-muted">
              <span>{activeArticle.readTime}</span>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                className="font-semibold text-accent hover:underline cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
