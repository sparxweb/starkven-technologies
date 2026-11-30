"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { INSIGHT_ARTICLES } from "@/config/homepage";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

export function InsightsSection() {
  return (
    <section
      id="insights"
      className="scroll-mt-20 border-b border-border bg-bg py-20 sm:py-28 lg:py-32"
    >
      <Container size="wide">
        <div className="flex flex-col justify-between gap-6 border-b border-border pb-10 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              Insights &amp; Editorial
            </p>
            <h2 className="text-chapter-title mt-3 text-text-primary">
              Notes on web systems, content, automation &amp; data.
            </h2>
          </div>
          <Button href="/insights" variant="outline">
            <span>All Editorial Previews</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        <div className="mt-10 divide-y divide-border">
          {INSIGHT_ARTICLES.map((article) => (
            <article
              key={article.slug}
              className="grid items-start gap-5 py-7 lg:grid-cols-12 lg:gap-8"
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
                <h3 className="font-sora text-xl font-bold leading-snug text-text-primary">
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
                <Link
                  href={`/insights/${article.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
                >
                  <span>Read Preview</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
