import { HeroSection } from "@/components/marketing/HeroSection";
import { AboutSection } from "@/components/marketing/AboutSection";
import { ServicesSection } from "@/components/marketing/ServicesSection";
import { PackagesSection } from "@/components/marketing/PackagesSection";
import { WorkSection } from "@/components/marketing/WorkSection";
import { GrowthSection } from "@/components/marketing/GrowthSection";
import { InsightsSection } from "@/components/marketing/InsightsSection";
import { ContactSection } from "@/components/marketing/ContactSection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <AboutSection />
      <ServicesSection />
      <PackagesSection />
      <WorkSection />
      <GrowthSection />
      <InsightsSection />
      <ContactSection />
    </>
  );
}
