"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { type ConceptProject } from "@/config/homepage";
import { getLocalizedProjects } from "@/lib/i18n/catalog";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { AISupportMockup, PowerBIMockup, RestaurantMockup } from "./ProjectVisuals";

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

function ProjectVisualPanel({
  project,
  statusLabel,
}: {
  project: ConceptProject;
  statusLabel: string;
}) {
  const mappedImage = PROJECT_IMAGE_MAP[project.slug];

  if (project.slug === "restaurant-digital-presence") {
    return (
      <div className="aspect-[16/10] overflow-hidden rounded-2xl border border-[#E6E4F0] shadow-xs">
        <RestaurantMockup />
      </div>
    );
  }

  if (project.slug === "business-intelligence-dashboard") {
    return (
      <div className="aspect-[16/10] overflow-hidden rounded-2xl border border-[#E6E4F0] shadow-xs">
        <PowerBIMockup />
      </div>
    );
  }

  if (project.slug === "ai-customer-support-assistant") {
    return (
      <div className="aspect-[16/10] overflow-hidden rounded-2xl border border-[#E6E4F0] shadow-xs">
        <AISupportMockup />
      </div>
    );
  }

  if (mappedImage) {
    return (
      <div className="group relative aspect-[16/10] overflow-hidden rounded-2xl border border-[#E6E4F0] bg-[#F4F0FF]">
        <Image
          src={mappedImage.src}
          alt={mappedImage.alt}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111018]/80 via-[#111018]/15 to-transparent" />
        <div className="absolute inset-x-5 bottom-4 flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-white/92 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6D28D9]">
              {statusLabel}
            </span>
            <span className="font-mono text-[10px] text-white/90">
              {project.targetBusiness}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-white/95">{project.problem}</p>
        </div>
      </div>
    );
  }

  return null;
}

function DualProjectPanels({
  project,
  archLabel,
  statusLabel,
}: {
  project: ConceptProject;
  archLabel: string;
  statusLabel: string;
}) {
  return (
    <div className="mt-6 grid gap-4 md:grid-cols-2">
      <ProjectVisualPanel project={project} statusLabel={statusLabel} />

      {/* Panel 2: Architecture & Feature Spec */}
      <div className="flex aspect-[16/10] flex-col justify-between rounded-2xl border border-[#E6E4F0] bg-[#FAF9FE] p-5 sm:p-6">
        <div className="flex items-center justify-between border-b border-[#E6E4F0] pb-3">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#717082]">
            {archLabel}
          </span>
          <span className="font-mono text-[10px] font-bold text-[#6D28D9]">
            {project.index} / {statusLabel.toUpperCase()}
          </span>
        </div>

        <p className="text-xs leading-relaxed text-[#4A4958] sm:text-sm">
          {project.strategy} {project.implementation}
        </p>

        <div className="space-y-3">
          <ul className="space-y-1 text-[11px] text-[#111018]">
            {project.features.slice(0, 3).map((f) => (
              <li key={f}>• {f}</li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-1.5">
            {project.techApproach.map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-[#D1CCE6] bg-white px-2.5 py-0.5 text-[10px] font-medium text-[#4A4958]"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function WorkSection({ showViewAll = true }: { showViewAll?: boolean }) {
  const prefersReducedMotion = useReducedMotion();
  const { language, t } = usePreferences();
  const projects = getLocalizedProjects(language);

  return (
    <section
      id="work"
      className="section-lavender-contrast scroll-mt-20 border-b border-[#E6E4F0] py-24 sm:py-32"
    >
      <Container size="wide">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-chapter-title uppercase text-[#111018]">
            {t("nav.work").toUpperCase()}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#4A4958] sm:text-base">
            {t("work.desc")}
          </p>
          {showViewAll ? (
            <div className="mt-6">
              <Button href="/work" variant="outline" size="sm">
                <span>{t("home.exploreAllWork")}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          ) : null}
        </div>

        {/* Sticky-Stacked 2-Panel Project Containers */}
        <div className="mt-14 space-y-8">
          {projects.map((project, index) => {
            const localizedStatus =
              project.statusLabel === "Internal Project"
                ? t("work.statusInternalProject")
                : t("work.statusConceptDemo");
            return (
              <motion.article
                key={project.slug}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, delay: index * 0.04 }}
                style={{ top: `${88 + index * 14}px` }}
                className="lg:sticky rounded-[28px] border border-[#E6E4F0] bg-white p-5 shadow-[0_12px_36px_rgba(17,16,24,0.06)] sm:p-7"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <span className="font-display text-3xl font-bold text-[#6D28D9] sm:text-4xl">
                      {project.index}
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-bold uppercase text-[#111018] sm:text-xl">
                        {project.title}
                      </h3>
                      <p className="font-mono text-[11px] text-[#717082]">
                        {project.category} · {localizedStatus}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={`/work/${project.slug}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#D1CCE6] bg-[#F4F0FF] px-4 text-[11px] font-semibold uppercase tracking-wider text-[#6D28D9] transition-colors hover:border-[#6D28D9] hover:bg-[#6D28D9] hover:text-white"
                  >
                    <span>{t("home.viewBreakdown")}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>

                <DualProjectPanels
                  project={project}
                  archLabel={t("home.archFeatures")}
                  statusLabel={localizedStatus}
                />
              </motion.article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
