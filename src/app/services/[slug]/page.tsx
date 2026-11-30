import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check } from "lucide-react";
import { SERVICE_DIVISIONS } from "@/config/homepage";
import { PageHeader } from "@/components/ui/PageHeader";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

export function generateStaticParams() {
  return SERVICE_DIVISIONS.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = SERVICE_DIVISIONS.find((s) => s.slug === slug);
  if (!service) return { title: "Service Not Found" };
  return {
    title: service.title,
    description: service.description,
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = SERVICE_DIVISIONS.find((s) => s.slug === slug);
  if (!service) notFound();

  return (
    <>
      <PageHeader
        eyebrow={`Division ${service.number}`}
        title={service.title}
        description={service.description}
        backHref="/services"
        backLabel="All Services"
      />

      <section className="bg-surface py-16 sm:py-24">
        <Container size="wide">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="rounded-2xl border border-border bg-bg p-6 sm:p-8">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                  Business Problem
                </p>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary sm:text-base">
                  {service.businessProblem}
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-bg p-6 sm:p-8">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-text-primary">
                  Proposed Solution
                </p>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary sm:text-base">
                  {service.proposedSolution}
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-bg p-6 sm:p-8">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-text-muted">
                  Scope Boundaries &amp; Limitations
                </p>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                  {service.limitations}
                </p>
                <p className="mt-3 text-xs font-medium text-accent">
                  Pricing Approach: {service.pricingApproach}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-bg p-6 sm:p-8 lg:col-span-5 flex flex-col justify-between">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                  Deliverables
                </p>
                <ul className="mt-4 space-y-3">
                  {service.deliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-text-primary"
                    >
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 space-y-3 border-t border-border pt-6">
                <Button href="/contact" size="lg" className="w-full justify-center">
                  <span>Start a Project</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  href="/packages"
                  variant="outline"
                  size="md"
                  className="w-full justify-center"
                >
                  Compare Packages
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
