import type { Metadata } from "next";
import { INDUSTRIES_SERVED } from "@/config/growth";
import { PageHeader } from "@/components/ui/PageHeader";
import { GrowthSection } from "@/components/marketing/GrowthSection";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Business Growth & Industries",
  description:
    "How STARKVEN helps real estate, education, restaurants, consultants, startups, e-commerce, and local businesses build stronger digital systems.",
};

export default function GrowthPage() {
  return (
    <>
      <PageHeader
        eyebrow="Business Growth"
        title="Practical growth foundations across six core business areas."
        description="Discover how websites, organic content, Instagram ads, enquiry automation, and BI reporting work together without unrealistic promises."
      />
      <GrowthSection />

      <section className="border-b border-border bg-bg py-16 sm:py-24">
        <Container size="wide">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              Industries Served
            </p>
            <h2 className="text-section-title mt-3 text-text-primary">
              Problems we address across key business sectors.
            </h2>
          </div>

          <div className="mt-8 divide-y divide-border rounded-2xl border border-border bg-surface">
            {INDUSTRIES_SERVED.map((item) => (
              <div
                key={item.industry}
                className="grid gap-3 p-5 sm:grid-cols-12 sm:items-center sm:gap-6 sm:px-7"
              >
                <p className="font-heading text-base font-bold text-text-primary sm:col-span-3">
                  {item.industry}
                </p>
                <p className="text-xs leading-relaxed text-text-muted sm:col-span-4 sm:text-sm">
                  <span className="font-semibold text-text-secondary">Problem: </span>
                  {item.problem}
                </p>
                <p className="text-xs leading-relaxed text-text-primary sm:col-span-5 sm:text-sm">
                  <span className="font-semibold text-accent">Solution: </span>
                  {item.solution}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
