import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { ContactSection } from "@/components/marketing/ContactSection";
import { getServerTranslator } from "@/lib/i18n/server";

export const metadata: Metadata = {
  title: "Contact STARKVEN",
  description:
    "Get in touch with STARKVEN Technologies in Hyderabad, India, or sign in to configure your project in the STARKVEN Client Portal.",
};

export default async function ContactPage() {
  const { t } = await getServerTranslator();

  return (
    <>
      <PageHeader
        eyebrow={t("contact.eyebrow")}
        title={t("contact.title")}
        description={t("contact.desc")}
      />
      <ContactSection />
    </>
  );
}
