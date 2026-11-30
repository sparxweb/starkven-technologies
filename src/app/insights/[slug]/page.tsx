import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { INSIGHT_ARTICLES } from "@/config/homepage";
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
  const article = INSIGHT_ARTICLES.find((a) => a.slug === slug);
  if (!article) return { title: "Article Not Found" };
  return {
    title: article.title,
    description: article.summary,
  };
}

export default async function InsightDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = INSIGHT_ARTICLES.find((a) => a.slug === slug);
  if (!article) notFound();

  return (
    <>
      <PageHeader
        eyebrow={`${article.category} · ${article.statusLabel}`}
        title={article.title}
        description={article.summary}
        backHref="/insights"
        backLabel="All Insights"
      />

      <section className="bg-surface py-16 sm:py-24">
        <Container size="narrow">
          <div className="rounded-2xl border border-border bg-bg p-7 sm:p-10 space-y-6">
            <div className="flex items-center justify-between border-b border-border pb-4 text-xs text-text-muted font-mono">
              <span>{article.statusLabel}</span>
              <span>{article.readTime}</span>
            </div>

            <h2 className="font-sora text-xl font-bold text-text-primary">
              Key Editorial Takeaways
            </h2>

            <ul className="space-y-3 text-sm leading-relaxed text-text-secondary sm:text-base">
              {article.keyPoints.map((point) => (
                <li key={point} className="flex items-start gap-3">
                  <span className="mt-2 h-1.5 w-1.5 rounded-full bg-accent shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="border-t border-border pt-6">
              <Button href="/contact">Discuss This With STARKVEN</Button>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
