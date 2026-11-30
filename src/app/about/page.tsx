import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { AboutSection } from "@/components/marketing/AboutSection";
import { ContactSection } from "@/components/marketing/ContactSection";

export const metadata: Metadata = {
  title: "About STARKVEN Technologies",
  description:
    "Learn about STARKVEN Technologies, an emerging digital growth and technology agency in Hyderabad combining web engineering, marketing, automation, and BI.",
};

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About STARKVEN"
        title="An emerging technology agency built on clarity and craft."
        description="Based in Hyderabad and working with businesses across India and internationally, we unite design, engineering, automation, and data reporting."
      />
      <AboutSection />
      <ContactSection />
    </>
  );
}
