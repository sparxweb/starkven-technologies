"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { CONCEPT_PROJECTS, type ConceptProject } from "@/config/homepage";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

function ProjectVisual({ layout }: { layout: ConceptProject["layout"] }) {
  return (
    <div
      className="relative h-56 w-full overflow-hidden rounded-xl border border-border bg-bg p-5 transition-transform duration-300 group-hover:scale-[1.01] sm:h-60"
      aria-hidden="true"
    >
      {layout === "featured" && (
        <div className="flex h-full flex-col justify-between rounded-lg border border-border bg-surface p-4">
          <div className="flex items-center justify-between border-b border-border pb-2.5">
            <span className="font-mono text-[10px] text-accent-lime">
              REAL ESTATE // PROPERTY SHOWCASE
            </span>
            <span className="font-mono text-[10px] text-text-muted">HYDERABAD</span>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {["3 BHK", "4 BHK", "Villa"].map((unit) => (
              <div key={unit} className="rounded border border-border bg-bg p-2.5 space-y-2">
                <div className="h-10 rounded bg-surface-subtle" />
                <p className="font-heading text-[10px] font-bold text-text-primary">
                  {unit}
                </p>
                <div className="h-1.5 w-1/2 rounded bg-accent" />
              </div>
            ))}
          </div>
        </div>
      )}

      {layout === "asymmetric" && (
        <div className="grid h-full grid-cols-12 gap-3">
          <div className="col-span-7 flex flex-col justify-between rounded-lg border border-border bg-surface p-4">
            <span className="font-mono text-[10px] text-accent-lime">ADMISSIONS</span>
            <p className="font-sora text-sm font-bold text-text-primary">
              Course &amp; Batch Discovery
            </p>
            <div className="inline-block w-fit rounded bg-accent px-2.5 py-1 text-[10px] font-medium text-white">
              Counselling Form
            </div>
          </div>
          <div className="col-span-5 flex flex-col justify-between rounded-lg border border-border bg-surface-subtle p-3">
            <span className="font-mono text-[10px] text-text-muted">BATCHES</span>
            <div className="space-y-1.5">
              {["Morning", "Afternoon", "Weekend"].map((s) => (
                <div
                  key={s}
                  className="rounded border border-border bg-bg px-2 py-1 text-[10px] text-text-primary"
                >
                  {s}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {layout === "device" && (
        <div className="flex h-full items-center justify-center gap-4">
          <div className="flex h-full w-36 flex-col justify-between rounded-2xl border border-border-strong bg-surface p-3">
            <div className="mx-auto h-1 w-8 rounded bg-border-strong" />
            <div className="rounded border border-border bg-bg p-2">
              <p className="font-sora text-[11px] font-bold text-text-primary">
                Digital Menu
              </p>
              <p className="text-[9px] text-text-muted">Mobile-first layout</p>
            </div>
            <div className="rounded bg-accent py-1 text-center text-[10px] font-medium text-white">
              Book Table
            </div>
          </div>
        </div>
      )}

      {layout === "pipeline" && (
        <div className="grid h-full grid-cols-3 gap-2.5">
          {["Received", "Discussion", "Approved"].map((col, idx) => (
            <div
              key={col}
              className="flex flex-col justify-between rounded-lg border border-border bg-surface p-3"
            >
              <span className="font-mono text-[10px] text-text-muted">{col}</span>
              <div
                className={cn(
                  "h-12 rounded border",
                  idx === 2
                    ? "border-accent-lime/50 bg-accent-lime/10"
                    : "border-border bg-bg"
                )}
              />
            </div>
          ))}
        </div>
      )}

      {layout === "dashboard" && (
        <div className="flex h-full flex-col justify-between rounded-lg border border-border bg-surface p-4">
          <span className="font-mono text-[10px] text-accent-lime">
            POWER BI // SAMPLE VIEW
          </span>
          <div className="flex h-24 items-end gap-2">
            {[42, 60, 52, 76, 68, 92, 84].map((h, i) => (
              <div
                key={i}
                style={{ height: `${h}%` }}
                className={cn(
                  "flex-1 rounded-t-xs",
                  i === 5
                    ? "bg-accent"
                    : i === 6
                      ? "bg-accent-lime"
                      : "bg-surface-subtle border border-border"
                )}
              />
            ))}
          </div>
        </div>
      )}

      {layout === "assistant" && (
        <div className="flex h-full flex-col justify-between rounded-lg border border-border bg-surface p-4">
          <span className="font-mono text-[10px] text-accent-lime">
            GROUNDED FAQ ASSISTANT
          </span>
          <div className="space-y-2 text-[11px]">
            <div className="w-4/5 rounded-lg border border-border bg-bg px-3 py-2 text-text-secondary">
              What are your batch timings?
            </div>
            <div className="ml-auto w-4/5 rounded-lg border border-accent/40 bg-accent-soft px-3 py-2 text-text-primary">
              Weekend batches run 09:00–13:00. Share your email for the syllabus.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function WorkSection({ showViewAll = true }: { showViewAll?: boolean }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="work"
      className="section-dark-studio scroll-mt-20 border-b border-border py-20 sm:py-28 lg:py-32"
    >
      <Container size="wide">
        <div className="flex flex-col justify-between gap-6 border-b border-border pb-10 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent-lime">
              Selected Work &amp; Concept Demonstrations
            </p>
            <h2 className="text-chapter-title mt-3 text-text-primary">
              Honest demonstrations of what STARKVEN builds.
            </h2>
          </div>
          {showViewAll ? (
            <Button href="/work" variant="outline" className="border-border-strong text-text-primary">
              <span>View Full Portfolio</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          ) : null}
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {CONCEPT_PROJECTS.map((project, index) => {
            const colSpan =
              index === 0
                ? "lg:col-span-12"
                : index === 1 || index === 2
                  ? "lg:col-span-6"
                  : index === 3
                    ? "lg:col-span-5"
                    : index === 4
                      ? "lg:col-span-7"
                      : "lg:col-span-12";

            return (
              <motion.article
                key={project.slug}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.45, delay: index * 0.05 }}
                className={cn(
                  "group rounded-2xl border border-border bg-surface p-6 transition-colors hover:border-accent sm:p-8",
                  colSpan
                )}
              >
                <div
                  className={cn(
                    "grid gap-6",
                    index === 0 || index === 5
                      ? "lg:grid-cols-12 lg:items-center lg:gap-10"
                      : "grid-cols-1"
                  )}
                >
                  <div className={cn(index === 0 || index === 5 ? "lg:col-span-6" : "")}>
                    <ProjectVisual layout={project.layout} />
                  </div>

                  <div
                    className={cn(
                      "flex flex-col justify-between space-y-4",
                      index === 0 || index === 5 ? "lg:col-span-6" : ""
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs text-text-muted">
                        {project.index} · {project.category}
                      </span>
                      <Badge variant="outline">{project.statusLabel}</Badge>
                    </div>

                    <h3 className="font-sora text-2xl font-bold text-text-primary">
                      {project.title}
                    </h3>

                    <p className="text-sm leading-relaxed text-text-secondary">
                      {project.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {project.techApproach.map((tech) => (
                        <span
                          key={tech}
                          className="rounded border border-border bg-bg px-2.5 py-1 text-[11px] text-text-secondary"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="pt-2">
                      <Link
                        href={`/work/${project.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-lime hover:underline"
                      >
                        <span>Inspect Project Case Study</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
