import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import {
  getLocalizedHowWeWorkSteps,
  getLocalizedIndustries,
} from "@/lib/i18n/catalog";
import { getServerTranslator } from "@/lib/i18n/server";
import { buildPageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/ui/PageHeader";
import { GrowthSection } from "@/components/marketing/GrowthSection";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getServerTranslator();
  return buildPageMetadata({
    title: t("growth.eyebrow"),
    description: t("growth.desc"),
    path: "/growth",
    lang,
  });
}

export default async function GrowthPage() {
  const { lang, t } = await getServerTranslator();
  const processSteps = getLocalizedHowWeWorkSteps(lang);
  const industries = getLocalizedIndustries(lang);

  return (
    <>
      <PageHeader
        eyebrow={t("growth.eyebrow")}
        title={t("growth.title")}
        description={t("growth.desc")}
      />
      <GrowthSection />

      <section className="border-b border-border bg-surface py-16 sm:py-24">
        <Container size="wide">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent">
                {lang === "fr" ? "Processus concret" : "Practical Process"}
              </p>
              <h2 className="text-section-title mt-3 text-text-primary">
                {lang === "fr"
                  ? "Six étapes mesurées de la découverte à l'amélioration continue."
                  : "Six measured steps from discovery to improvement."}
              </h2>
            </div>
            <Button href="/contact" size="md">
              <span>{t("about.discussProject")}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {processSteps.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-border bg-bg p-6"
              >
                <span className="font-mono text-xs font-bold text-accent">
                  {item.step}
                </span>
                <h3 className="mt-2 font-display text-base font-bold text-text-primary">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="border-b border-border bg-bg py-16 sm:py-24">
        <Container size="wide">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              {t("growth.industriesEyebrow")}
            </p>
            <h2 className="text-section-title mt-3 text-text-primary">
              {t("growth.industriesHeading")}
            </h2>
          </div>

          <div className="mt-8 divide-y divide-border rounded-2xl border border-border bg-surface">
            {industries.map((item) => (
              <div
                key={item.industry}
                className="grid gap-3 p-5 sm:grid-cols-12 sm:items-center sm:gap-6 sm:px-7"
              >
                <p className="font-heading text-base font-bold text-text-primary sm:col-span-3">
                  {item.industry}
                </p>
                <p className="text-sm text-text-secondary sm:col-span-4">
                  <span className="font-semibold text-text-primary">
                    {t("growth.problemLabel")}:{" "}
                  </span>
                  {item.problem}
                </p>
                <p className="text-sm text-text-secondary sm:col-span-5">
                  <span className="font-semibold text-accent">
                    {t("growth.solutionLabel")}:{" "}
                  </span>
                  {item.solution}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
