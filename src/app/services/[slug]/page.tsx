import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ArrowUpRight, Check } from "lucide-react";
import { SERVICE_DIVISIONS } from "@/config/homepage";
import { getLocalizedServices } from "@/lib/i18n/catalog";
import { fetchReviewedContentTranslations } from "@/lib/i18n/dynamic-content";
import { getServerLanguage, getServerTranslator } from "@/lib/i18n/server";
import { buildPageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/ui/PageHeader";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

const LEGACY_SERVICE_REDIRECTS: Record<string, string> = {
  "business-automation": "/services/automation",
  "data-intelligence": "/services/data-analytics",
};

export function generateStaticParams() {
  return SERVICE_DIVISIONS.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const lang = await getServerLanguage();
  const service = getLocalizedServices(lang).find((s) => s.slug === slug);
  if (!service) return { title: "Service Not Found" };
  return buildPageMetadata({
    title: service.title,
    description: service.description,
    path: `/services/${slug}`,
    lang,
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (LEGACY_SERVICE_REDIRECTS[slug]) {
    permanentRedirect(LEGACY_SERVICE_REDIRECTS[slug]);
  }

  const { lang, t } = await getServerTranslator();
  const divisions = getLocalizedServices(lang);
  const rawService = divisions.find((s) => s.slug === slug);
  if (!rawService) notFound();

  const overrides = await fetchReviewedContentTranslations("service", lang);
  const override = overrides.get(rawService.slug);
  const service = override
    ? {
      ...rawService,
      title: override.title ?? rawService.title,
      description: override.body ?? rawService.description,
    }
    : rawService;

  const relatedServices = divisions.filter((s) => s.slug !== service.slug);

  return (
    <>
      <PageHeader
        eyebrow={`${lang === "fr" ? "Division" : "Division"} ${service.number}`}
        title={service.title}
        description={service.description}
        backHref="/services"
        backLabel={t("services.backToServices")}
      />

      <section className="bg-surface py-16 sm:py-24">
        <Container size="wide">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="rounded-2xl border border-border bg-bg p-6 sm:p-8">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                  {t("services.problem")}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary sm:text-base">
                  {service.businessProblem}
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-bg p-6 sm:p-8">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-text-primary">
                  {t("services.solution")}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary sm:text-base">
                  {service.proposedSolution}
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-bg p-6 sm:p-8">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-text-muted">
                  {t("services.scopeLimitations")}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                  {service.limitations}
                </p>
                <p className="mt-3 text-xs font-medium text-accent">
                  {t("services.pricingApproach")}: {service.pricingApproach}
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-bg p-6 sm:p-8">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                  {t("services.process")}
                </p>
                <ol className="mt-4 space-y-2.5">
                  {service.processSteps.map((step, i) => (
                    <li
                      key={step}
                      className="flex items-start gap-3 text-sm text-text-primary"
                    >
                      <span className="font-mono text-xs font-bold text-accent">
                        0{i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-2xl border border-border bg-bg p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                    {t("services.deliverables")}
                  </p>
                  <ul className="mt-4 space-y-3">
                    {service.deliverables.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-text-primary"
                      >
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 border-t border-border pt-5">
                  <p className="font-mono text-xs font-semibold uppercase tracking-wider text-text-muted">
                    {t("services.requiredToStart")}
                  </p>
                  <ul className="mt-3 space-y-2 text-xs leading-relaxed text-text-secondary sm:text-sm">
                    {service.requiredToStart.map((req) => (
                      <li key={req}>• {req}</li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 space-y-3 border-t border-border pt-6">
                  <Button href="/contact" size="lg" className="w-full justify-center">
                    <span>{t("home.startProject")}</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    href="/packages"
                    variant="outline"
                    size="md"
                    className="w-full justify-center"
                  >
                    {t("home.comparePackages")}
                  </Button>
                </div>
              </div>

              {service.serviceFaqs.length > 0 ? (
                <div className="rounded-2xl border border-border bg-bg p-6 sm:p-8 space-y-4">
                  <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                    {t("services.faqsHeading")}
                  </p>
                  {service.serviceFaqs.map((faq) => (
                    <div
                      key={faq.question}
                      className="border-t border-border pt-3 first:border-t-0 first:pt-0"
                    >
                      <p className="font-display text-sm font-bold text-text-primary">
                        {faq.question}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                        {faq.answer}
                      </p>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          <div className="mt-16 border-t border-border pt-12">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
              {t("services.eyebrow")}
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {relatedServices.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/services/${rel.slug}`}
                  className="group rounded-2xl border border-border bg-bg p-5 transition-colors hover:border-accent"
                >
                  <span className="font-mono text-xs font-bold text-accent">
                    {rel.number}
                  </span>
                  <h2 className="mt-2 font-display text-base font-bold uppercase text-text-primary group-hover:text-accent">
                    {rel.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">
                    {rel.tagline}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
