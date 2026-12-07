import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { INSIGHT_ARTICLES } from "@/config/homepage";
import { getLocalizedInsights } from "@/lib/i18n/catalog";
import { getServerLanguage, getServerTranslator } from "@/lib/i18n/server";
import { buildPageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/ui/PageHeader";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

export function generateStaticParams() {
  return INSIGHT_ARTICLES.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const lang = await getServerLanguage();
  const article = getLocalizedInsights(lang).find((a) => a.slug === slug);
  if (!article) return { title: "Article Not Found" };
  return buildPageMetadata({
    title: article.title,
    description: article.summary,
    path: `/insights/${slug}`,
    lang,
  });
}

export default async function InsightDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { lang, locale, t } = await getServerTranslator();
  const articles = getLocalizedInsights(lang);
  const article = articles.find((a) => a.slug === slug);
  if (!article) notFound();

  const relatedArticles = articles.filter((a) => a.slug !== article.slug).slice(0, 3);
  const formattedDate = new Date(article.publishedAt).toLocaleDateString(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <>
      <PageHeader
        eyebrow={`${article.category} · ${article.statusLabel}`}
        title={article.title}
        description={article.summary}
        backHref="/insights"
        backLabel={t("insights.backToInsights")}
      />

      <section className="bg-surface py-16 sm:py-24">
        <Container size="narrow">
          <div className="rounded-2xl border border-border bg-bg p-7 sm:p-10 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4 text-xs text-text-muted font-mono">
              <span>
                {article.author} · {formattedDate}
              </span>
              <span>{article.readTime}</span>
            </div>

            <h2 className="font-display text-xl font-bold text-text-primary">
              {t("insights.keyTakeaways")}
            </h2>

            <ul className="space-y-3 text-sm leading-relaxed text-text-secondary sm:text-base">
              {article.keyPoints.map((point) => (
                <li key={point} className="flex items-start gap-3">
                  <span className="mt-2 h-1.5 w-1.5 rounded-full bg-accent shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <p className="text-xs text-text-muted">{t("insights.disclaimer")}</p>

            <div className="border-t border-border pt-6">
              <Button href="/contact">{t("about.discussProject")}</Button>
            </div>
          </div>

          <div className="mt-12 border-t border-border pt-10">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
              {t("home.insightsEyebrow")}
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {relatedArticles.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/insights/${rel.slug}`}
                  className="group rounded-2xl border border-border bg-bg p-5 transition-colors hover:border-accent"
                >
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                    {rel.category}
                  </span>
                  <h3 className="mt-2 font-display text-sm font-bold text-text-primary group-hover:text-accent">
                    {rel.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-text-muted">{rel.readTime}</p>
                </Link>
              ))}
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
