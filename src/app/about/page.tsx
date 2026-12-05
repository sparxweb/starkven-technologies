import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { AboutSection } from "@/components/marketing/AboutSection";
import { ContactSection } from "@/components/marketing/ContactSection";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "About STARKVEN Technologies",
  description:
    "Learn about STARKVEN Technologies, a founder-operated digital growth and technology agency in Hyderabad combining web engineering, marketing, automation, and BI.",
};

const AGENCY_PRINCIPLES = [
  {
    title: "Founder-Operated Focus",
    detail:
      "STARKVEN Technologies is an emerging, founder-operated agency based in Hyderabad—we communicate directly, scope clearly, and never inflate headcounts or past claims.",
  },
  {
    title: "Connected Systems Over Isolated Tasks",
    detail:
      "Instead of building a website disconnected from social channels, we align 3–8 page websites with 12 Instagram posts, 5 shared Reels/Shorts, 12 X posts, and Instagram ad management.",
  },
  {
    title: "Transparent Third-Party Boundaries",
    detail:
      "Domain registration, paid hosting upgrades, Meta ad spend, and external AI/WhatsApp API fees always remain in your ownership and clearly separated from agency fees.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About STARKVEN"
        title="A founder-operated technology agency built on clarity and craft."
        description="Based in Hyderabad, Telangana, India and working with businesses across India and international markets where our services apply, we unite web engineering, content, automation, and BI."
      />

      <section className="border-b border-border bg-white py-16 sm:py-20">
        <Container size="wide">
          <div className="grid gap-6 md:grid-cols-3">
            {AGENCY_PRINCIPLES.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-border bg-[#FAF9FE] p-6 sm:p-7"
              >
                <h2 className="font-display text-lg font-bold text-[#111018]">
                  {item.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4A4958]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Button href="/contact" size="md">
              <span>Discuss Your Project</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button href="/packages" variant="outline" size="md">
              Compare Packages
            </Button>
          </div>
        </Container>
      </section>

      <AboutSection />
      <ContactSection />
    </>
  );
}
