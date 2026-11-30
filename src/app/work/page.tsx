import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { WorkSection } from "@/components/marketing/WorkSection";
import { ContactSection } from "@/components/marketing/ContactSection";

export const metadata: Metadata = {
  title: "Work & Concept Demonstrations",
  description:
    "Explore STARKVEN's internal projects and concept demonstrations across real estate, education, hospitality, lead management, BI, and AI support.",
};

export default function WorkPage() {
  return (
    <>
      <PageHeader
        eyebrow="Portfolio"
        title="Internal projects & concept demonstrations."
        description="We never fabricate client logos or fake results. Every showcase below is honestly labelled to demonstrate our design and engineering capability."
      />
      <WorkSection showViewAll={false} />
      <ContactSection />
    </>
  );
}
