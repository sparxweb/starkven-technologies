import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getLocalizedInsights } from "@/lib/i18n/catalog";
import { getServerTranslator } from "@/lib/i18n/server";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

export async function InsightsSection() {
  const { lang, t } = await getServerTranslator();
  const articles = getLocalizedInsights(lang);

  return (
    <section
      id="insights"
      className="section-light-contrast scroll-mt-20 border-b border-[#E6E4F0] bg-white py-20 sm:py-28 lg:py-32"
    >
      <Container size="wide">
        <div className="flex flex-col justify-between gap-6 border-b border-[#E6E4F0] pb-10 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#6D28D9]">
              {t("home.insightsEyebrow")}
            </p>
            <h2 className="text-chapter-title mt-3 text-[#111018]">
              {t("home.insightsHeading")}
            </h2>
          </div>
          <Button href="/insights" variant="outline">
            <span>{t("home.allEditorial")}</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        <div className="mt-10 divide-y divide-[#E6E4F0]">
          {articles.map((article) => (
            <article
              key={article.slug}
              className="grid items-start gap-5 py-7 lg:grid-cols-12 lg:gap-8"
            >
              <div className="flex flex-wrap items-center gap-2.5 lg:col-span-3">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#6D28D9]">
                  {article.category}
                </span>
                <span className="rounded-full border border-[#D1CCE6] bg-[#F4F0FF] px-2.5 py-0.5 text-[11px] font-medium text-[#4A4958]">
                  {article.statusLabel}
                </span>
              </div>

              <div className="space-y-2 lg:col-span-6">
                <h3 className="font-display text-xl font-bold leading-snug text-[#111018]">
                  {article.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#4A4958]">
                  {article.summary}
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 lg:col-span-3 lg:flex-col lg:items-end">
                <span className="font-mono text-xs text-[#717082]">
                  {article.readTime}
                </span>
                <Link
                  href={`/insights/${article.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6D28D9] hover:underline"
                >
                  <span>{t("home.readPreview")}</span>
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
