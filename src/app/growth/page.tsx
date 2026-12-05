import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { INDUSTRIES_SERVED } from "@/config/growth";
import { PageHeader } from "@/components/ui/PageHeader";
import { GrowthSection } from "@/components/marketing/GrowthSection";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Business Growth & Industries",
  description:
    "How STARKVEN helps real estate, education, restaurants, consultants, startups, e-commerce, and local businesses build stronger digital systems.",
};

const PRACTICAL_GROWTH_PROCESS = [
  { step: "01", title: "Understand the business", detail: "Clarify your services, customer questions, and current digital bottlenecks." },
  { step: "02", title: "Identify digital gaps", detail: "Pinpoint slow pages, inconsistent posting, missed enquiries, or manual spreadsheet work." },
  { step: "03", title: "Plan the solution", detail: "Select Launch, Growth, Gold, or a custom build with transparent third-party scopes." },
  { step: "04", title: "Implement", detail: "Build responsive websites, produce 12 IG posts, 5 shared Reels/Shorts, and 12 X posts monthly." },
  { step: "05", title: "Measure", detail: "Review monthly activity and Instagram advertising performance reports in Growth & Gold." },
  { step: "06", title: "Improve", detail: "Iterate creatives, landing copy, and enquiry routing based on real business feedback." },
];

export default function GrowthPage() {
  return (
    <>
      <PageHeader
        eyebrow="Business Growth"
        title="Practical growth foundations across six core business areas."
        description="Discover how websites, organic content, Instagram ads, enquiry automation, and BI reporting work together without unrealistic promises."
      />
      <GrowthSection />

      {/* 6-Step Practical Process */}
      <section className="border-b border-border bg-surface py-16 sm:py-24">
        <Container size="wide">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent">
                Practical Process
              </p>
              <h2 className="text-section-title mt-3 text-text-primary">
                Six measured steps from discovery to improvement.
              </h2>
            </div>
            <Button href="/contact" size="md">
              <span>Discuss Your Growth Plan</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PRACTICAL_GROWTH_PROCESS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-border bg-bg p-6"
              >
                <span className="font-mono text-xs font-bold text-accent">
                  {item.step}
                </span>
                <h3 className="mt-2 font-display text-base font-bold text-text-primary">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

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
