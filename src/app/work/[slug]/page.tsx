import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check } from "lucide-react";
import { CONCEPT_PROJECTS } from "@/config/homepage";
import { PageHeader } from "@/components/ui/PageHeader";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export function generateStaticParams() {
  return CONCEPT_PROJECTS.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = CONCEPT_PROJECTS.find((p) => p.slug === slug);
  if (!project) return { title: "Project Not Found" };
  return {
    title: `${project.title} (${project.statusLabel})`,
    description: project.description,
  };
}

export default async function WorkDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = CONCEPT_PROJECTS.find((p) => p.slug === slug);
  if (!project) notFound();

  return (
    <>
      <PageHeader
        eyebrow={`${project.statusLabel} · ${project.category}`}
        title={project.title}
        description={project.description}
        backHref="/work"
        backLabel="Back to Work"
      />

      <section className="bg-surface py-16 sm:py-24">
        <Container size="wide">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="rounded-2xl border border-border bg-bg p-6 sm:p-8">
                <Badge variant="accent">{project.statusLabel}</Badge>
                <p className="mt-4 font-mono text-xs uppercase tracking-wider text-text-muted">
                  Target Business
                </p>
                <p className="mt-1 font-heading text-base font-bold text-text-primary">
                  {project.targetBusiness}
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-bg p-6 sm:p-8">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                  Problem
                </p>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary sm:text-base">
                  {project.problem}
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-bg p-6 sm:p-8">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-text-primary">
                  Strategy &amp; Implementation
                </p>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary sm:text-base">
                  {project.strategy} {project.implementation}
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-border bg-bg p-6 sm:p-8 lg:col-span-5">
              <div className="space-y-6">
                <div>
                  <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                    Key Features
                  </p>
                  <ul className="mt-3 space-y-2.5">
                    {project.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2.5 text-sm text-text-primary"
                      >
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-border pt-5">
                  <p className="font-mono text-xs font-semibold uppercase tracking-wider text-text-muted">
                    Technology Stack
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {project.techApproach.map((tech) => (
                      <span
                        key={tech}
                        className="rounded border border-border bg-surface px-2.5 py-1 text-xs font-medium text-text-primary"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-8 border-t border-border pt-6">
                <Button href="/contact" size="lg" className="w-full justify-center">
                  <span>Discuss a Similar Project</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
