import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";
import { getServerLanguage } from "@/lib/i18n/server";
import { buildPageMetadata } from "@/lib/seo";
import { HeroSection } from "@/components/marketing/HeroSection";
import { AboutSection } from "@/components/marketing/AboutSection";
import { ServicesSection } from "@/components/marketing/ServicesSection";
import { WorkSection } from "@/components/marketing/WorkSection";
import { PackagesSection } from "@/components/marketing/PackagesSection";
import { GrowthSection } from "@/components/marketing/GrowthSection";
import { InsightsSection } from "@/components/marketing/InsightsSection";
import { ContactSection } from "@/components/marketing/ContactSection";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getServerLanguage();
  return buildPageMetadata({
    title: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
    description: SITE_CONFIG.description,
    path: "/",
    lang,
  });
}

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <AboutSection />
      <ServicesSection />
      <WorkSection />
      <PackagesSection />
      <GrowthSection />
      <InsightsSection />
      <ContactSection />
    </>
  );
}
