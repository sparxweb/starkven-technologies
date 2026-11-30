import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { InsightsSection } from "@/components/marketing/InsightsSection";

export const metadata: Metadata = {
  title: "Insights & Editorial",
  description:
    "Editorial previews from STARKVEN Technologies covering web engineering, organic vs paid Instagram strategy, enquiry automation, and BI.",
};

export default function InsightsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Editorial Publication"
        title="Insights on digital foundations, automation & clarity."
        description="Preview articles written for business owners and operators—honestly labelled as editorial previews without fabricated research statistics."
      />
      <InsightsSection />
    </>
  );
}
