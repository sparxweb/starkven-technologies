import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { GrowthSection } from "@/components/marketing/GrowthSection";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Answers about STARKVEN pricing, Instagram ad budgets, domain ownership, hosting, revisions, delivery timelines, and automation limits.",
};

export default function FaqPage() {
  return (
    <>
      <PageHeader
        eyebrow="FAQ"
        title="Everything you need to know before starting."
        description="Transparent answers on pricing, third-party advertising budgets, domains, hosting, revisions, and automation execution limits."
      />
      <GrowthSection showAllFaqs />
    </>
  );
}
