import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { PackagesSection } from "@/components/marketing/PackagesSection";

export const metadata: Metadata = {
  title: "Packages & Pricing",
  description:
    "Compare STARKVEN Launch, STARKVEN Growth, and STARKVEN Gold packages with transparent setup fees, monthly retainers, disclosures, and interactive estimator.",
};

export default function PackagesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Packages & Pricing"
        title="Transparent agency packages built for growing businesses."
        description="Compare Launch, Growth, and Gold—with one-time setup fees separated from monthly retainers and an interactive first-month estimator."
      />
      <PackagesSection showEstimator />
    </>
  );
}
