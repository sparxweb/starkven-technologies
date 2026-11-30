import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { ContactSection } from "@/components/marketing/ContactSection";

export const metadata: Metadata = {
  title: "Contact & Project Enquiry",
  description:
    "Start a project with STARKVEN Technologies. Share your website, digital marketing, automation, or BI requirements.",
};

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Tell us what you want to build or automate."
        description="Reach out for STARKVEN Launch, Growth, Gold, or a custom technology project."
      />
      <ContactSection />
    </>
  );
}
