import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { ServicesSection } from "@/components/marketing/ServicesSection";
import { PackagesSection } from "@/components/marketing/PackagesSection";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Explore STARKVEN Version 1 services: Business Website Development, Instagram Content & Reels/YouTube Shorts, X (Twitter) Content, and Instagram Advertising Management.",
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
      <PackagesSection />
    </>
  );
}
