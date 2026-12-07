import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { WorkSection } from "@/components/marketing/WorkSection";
import { ContactSection } from "@/components/marketing/ContactSection";
import { getServerTranslator } from "@/lib/i18n/server";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getServerTranslator();
  return buildPageMetadata({
    title: t("work.eyebrow"),
    description: t("work.desc"),
    path: "/work",
    lang,
  });
}

export default async function WorkPage() {
  const { t } = await getServerTranslator();

  return (
    <>
      <PageHeader
        eyebrow={t("work.eyebrow")}
        title={t("work.title")}
        description={t("work.desc")}
      />
      <WorkSection showViewAll={false} />
      <ContactSection />
    </>
  );
}
