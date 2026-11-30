import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { CONCEPT_PROJECTS } from "@/config/homepage";
import { PageHeader } from "@/components/ui/PageHeader";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import {
  AISupportMockup,
  PowerBIMockup,
  RestaurantMockup,
} from "@/components/marketing/ProjectVisuals";

const PROJECT_IMAGE_MAP: Record<string, { src: string; alt: string } | undefined> = {
  "real-estate-growth-website": {
    src: "/images/projects/real-estate-architecture.jpg",
    alt: "Modern luxury residential villa exterior in daylight representing Real Estate Growth Website",
  },
  "education-admission-website": {
    src: "/images/projects/education-campus-learning.jpg",
    alt: "Bright contemporary university and coaching institute learning space representing Education Admission Website",
  },
  "lead-management-system": {
    src: "/images/projects/ai-lead-automation.jpg",
    alt: "Connected translucent glass workflow nodes and automated enquiry routing paths representing Lead Management System",
  },
};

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
  const currentIdx = CONCEPT_PROJECTS.findIndex((p) => p.slug === slug);
  const project = CONCEPT_PROJECTS[currentIdx];
  if (!project) notFound();

  const prevProject =
    CONCEPT_PROJECTS[
    (currentIdx - 1 + CONCEPT_PROJECTS.length) % CONCEPT_PROJECTS.length
    ];
  const nextProject =
    CONCEPT_PROJECTS[(currentIdx + 1) % CONCEPT_PROJECTS.length];
  const relatedProjects = CONCEPT_PROJECTS.filter((p) => p.slug !== project.slug).slice(
    0,
    3
  );
  const mappedImage = PROJECT_IMAGE_MAP[project.slug];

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
          {/* Project-Specific Visual Preview */}
          <div className="mb-10 overflow-hidden rounded-3xl border border-border bg-bg shadow-[0_12px_36px_rgba(17,16,24,0.06)]">
            {project.slug === "restaurant-digital-presence" ? (
              <div className="min-h-[300px] sm:h-[380px]">
                <RestaurantMockup />
              </div>
            ) : project.slug === "business-intelligence-dashboard" ? (
              <div className="min-h-[300px] sm:h-[380px]">
                <PowerBIMockup />
              </div>
            ) : project.slug === "ai-customer-support-assistant" ? (
              <div className="min-h-[300px] sm:h-[380px]">
                <AISupportMockup />
              </div>
            ) : mappedImage ? (
              <div className="relative aspect-[16/9] max-h-[460px] w-full">
                <Image
                  src={mappedImage.src}
                  alt={mappedImage.alt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 1200px"
                  className="object-cover"
                />
              </div>
            ) : null}
          </div>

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

          {/* Sequential Project-to-Project Navigation */}
          <div className="mt-12 grid gap-4 border-t border-border pt-8 sm:grid-cols-2">
            <Link
              href={`/work/${prevProject.slug}`}
              className="group flex items-center justify-between rounded-2xl border border-border bg-bg p-5 transition-colors hover:border-accent"
            >
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-text-muted">
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Previous Project</span>
                </p>
                <p className="mt-1 font-display text-base font-bold text-text-primary group-hover:text-accent">
                  {prevProject.index} · {prevProject.title}
                </p>
              </div>
            </Link>

            <Link
              href={`/work/${nextProject.slug}`}
              className="group flex items-center justify-between rounded-2xl border border-border bg-bg p-5 text-right transition-colors hover:border-accent sm:justify-end"
            >
              <div>
                <p className="inline-flex items-center justify-end gap-1.5 font-mono text-[11px] uppercase tracking-wider text-text-muted">
                  <span>Next Project</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </p>
                <p className="mt-1 font-display text-base font-bold text-text-primary group-hover:text-accent">
                  {nextProject.index} · {nextProject.title}
                </p>
              </div>
            </Link>
          </div>

          {/* Related Projects */}
          <div className="mt-12 border-t border-border pt-10">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
              Related Concept &amp; Internal Projects
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              {relatedProjects.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/work/${rel.slug}`}
                  className="group rounded-2xl border border-border bg-bg p-5 transition-colors hover:border-accent"
                >
                  <span className="font-mono text-xs font-bold text-accent">
                    {rel.index} · {rel.statusLabel}
                  </span>
                  <h2 className="mt-2 font-display text-base font-bold text-text-primary group-hover:text-accent">
                    {rel.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">
                    {rel.description}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
