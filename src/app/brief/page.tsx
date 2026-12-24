import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Container } from "@/components/ui/Container";
import { MultiStepProjectBrief } from "@/components/marketing/MultiStepProjectBrief";
import { getServerLanguage } from "@/lib/i18n/server";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getServerLanguage();
  return buildPageMetadata({
    title: "Project Brief & Quote Estimator",
    description:
      "Submit your multi-step project brief, attach supporting PDF/DOCX documents privately, and receive a server-verified quotation estimate from STARKVEN Technologies.",
    path: "/brief",
    lang,
  });
}

export default async function BriefPage({
  searchParams,
}: {
  searchParams: Promise<{ package?: string; addons?: string }>;
}) {
  const params = await searchParams;
  const initialAddons: Record<string, number> = {};
  if (typeof params.addons === "string") {
    for (const pair of params.addons.split(",")) {
      const [key, qtyStr] = pair.split(":");
      const qty = Number(qtyStr);
      if (key && Number.isFinite(qty) && qty > 0) {
        initialAddons[key.trim()] = Math.floor(qty);
      }
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Multi-Step Quotation Brief"
        title="Start Your Project Brief"
        description="Configure your package, add optional services, attach supporting PDF/DOCX documents securely, and receive an official reference ID."
      />
      <section className="bg-[#FAF9FE] py-16 sm:py-20">
        <Container size="wide">
          <MultiStepProjectBrief
            initialPackage={params.package}
            initialAddons={initialAddons}
          />
        </Container>
      </section>
    </>
  );
}
