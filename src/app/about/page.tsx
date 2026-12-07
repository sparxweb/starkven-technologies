import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { AboutSection } from "@/components/marketing/AboutSection";
import { ContactSection } from "@/components/marketing/ContactSection";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { getServerTranslator } from "@/lib/i18n/server";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getServerTranslator();
  return buildPageMetadata({
    title: t("about.eyebrow"),
    description: t("about.desc"),
    path: "/about",
    lang,
  });
}

export default async function AboutPage() {
  const { t } = await getServerTranslator();

  const principles = [
    { title: t("about.p1Title"), detail: t("about.p1Detail") },
    { title: t("about.p2Title"), detail: t("about.p2Detail") },
    { title: t("about.p3Title"), detail: t("about.p3Detail") },
  ];

  return (
    <>
      <PageHeader
        eyebrow={t("about.eyebrow")}
        title={t("about.title")}
        description={t("about.desc")}
      />

      <section className="border-b border-border bg-white py-16 sm:py-20">
        <Container size="wide">
          <div className="grid gap-6 md:grid-cols-3">
            {principles.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-border bg-[#FAF9FE] p-6 sm:p-7"
              >
                <h2 className="font-display text-lg font-bold text-[#111018]">
                  {item.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4A4958]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Button href="/contact" size="md">
              <span>{t("about.discussProject")}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button href="/packages" variant="outline" size="md">
              {t("home.comparePackages")}
            </Button>
          </div>
        </Container>
      </section>

      <AboutSection />
      <ContactSection />
    </>
  );
}
