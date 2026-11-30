import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { ContactSection } from "@/components/marketing/ContactSection";
import { parseEstimatorQuery } from "@/lib/validation/contact";

export const metadata: Metadata = {
  title: "Contact & Project Enquiry",
  description:
    "Start a project with STARKVEN Technologies. Share your website, digital marketing, automation, or BI requirements.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolvedParams = await searchParams;
  const { estimate, estimatorInput } = parseEstimatorQuery(resolvedParams);

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Tell us what you want to build or automate."
        description="Reach out for STARKVEN Launch, Growth, Gold, or a custom technology project."
      />
      <ContactSection
        initialEstimate={estimate}
        initialEstimatorInput={estimatorInput}
      />
    </>
  );
}
