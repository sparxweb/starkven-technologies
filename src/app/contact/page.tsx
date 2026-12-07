import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { ContactSection } from "@/components/marketing/ContactSection";
import { ContactForm } from "@/components/marketing/ContactForm";
import { Container } from "@/components/ui/Container";
import { getServerTranslator } from "@/lib/i18n/server";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getServerTranslator();
  return buildPageMetadata({
    title: t("contact.eyebrow"),
    description: t("contact.desc"),
    path: "/contact",
    lang,
  });
}

export default async function ContactPage() {
  const { t } = await getServerTranslator();

  return (
    <>
      <PageHeader
        eyebrow={t("contact.eyebrow")}
        title={t("contact.title")}
        description={t("contact.desc")}
      />
      <section className="bg-white pt-10 pb-4">
        <Container size="wide">
          <ContactForm sourcePage="/contact" />
        </Container>
      </section>
      <ContactSection />
    </>
  );
}
