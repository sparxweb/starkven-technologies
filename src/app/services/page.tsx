import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { ServicesSection } from "@/components/marketing/ServicesSection";
import { PackagesSection } from "@/components/marketing/PackagesSection";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Explore STARKVEN's four divisions: Web & Digital Presence, Digital Marketing & Growth, AI & Business Automation, and Data & Business Intelligence.",
};

export default function ServicesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Service Divisions"
        title="Four specialized capabilities under one technical roof."
        description="Explore our deliverables, scope boundaries, and how each service connects into STARKVEN Launch, Growth, and Gold."
      />
      <ServicesSection />
      <PackagesSection showEstimator={false} />
    </>
  );
}
