"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, X } from "lucide-react";
import { CONCEPT_PROJECTS, type ConceptProject } from "@/config/homepage";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

gsap.registerPlugin(ScrollTrigger, useGSAP);

function ProjectVisual({ layout }: { layout: ConceptProject["layout"] }) {
  return (
    <div
      className="relative h-60 w-full overflow-hidden rounded-xl border border-border bg-bg p-5 transition-transform duration-300 group-hover:scale-[1.01] sm:h-64"
      aria-hidden="true"
    >
      {layout === "featured" && (
        <div className="flex h-full flex-col justify-between rounded-lg border border-border bg-surface p-4">
          <div className="flex items-center justify-between border-b border-border pb-2.5">
            <span className="font-mono text-[10px] text-accent">
              REAL ESTATE // PROPERTY DISCOVERY
            </span>
            <span className="font-mono text-[10px] text-text-muted">HYDERABAD</span>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {["3 BHK · Jubilee", "4 BHK · Gachibowli", "Villa · Kokapet"].map(
              (unit) => (
                <div
                  key={unit}
                  className="rounded-md border border-border bg-bg p-2.5 space-y-2"
                >
                  <div className="h-12 rounded bg-surface-subtle" />
                  <p className="truncate font-heading text-[10px] font-semibold text-text-primary">
                    {unit}
                  </p>
                  <div className="h-1.5 w-1/2 rounded bg-accent" />
                </div>
              )
            )}
          </div>
        </div>
      )}

      {layout === "asymmetric" && (
        <div className="grid h-full grid-cols-12 gap-3">
          <div className="col-span-7 flex flex-col justify-between rounded-lg border border-border bg-surface p-4">
            <span className="font-mono text-[10px] text-accent">
              ADMISSIONS PORTAL
            </span>
            <div>
              <p className="font-display text-sm font-bold text-text-primary">
                2027 Foundation &amp; Rankers Batches
              </p>
              <p className="mt-1 text-[11px] text-text-muted">
                Clear syllabus, timings &amp; counselling flow
              </p>
            </div>
            <div className="inline-block w-fit rounded bg-accent px-2.5 py-1 text-[10px] font-medium text-white">
              Apply for Counselling
            </div>
          </div>
          <div className="col-span-5 flex flex-col justify-between rounded-lg border border-border bg-surface-subtle p-3.5">
            <span className="font-mono text-[10px] text-text-muted">SCHEDULES</span>
            <div className="space-y-2">
              {["Morning · 07:00", "Afternoon · 14:30", "Weekend · 09:00"].map(
                (slot) => (
                  <div
                    key={slot}
                    className="rounded border border-border bg-bg px-2.5 py-1.5 text-[10px] text-text-primary"
                  >
                    {slot}
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      )}

      {layout === "device" && (
        <div className="flex h-full items-center justify-center gap-4">
          <div className="flex h-full w-40 flex-col justify-between rounded-2xl border border-border-strong bg-surface p-3">
            <div className="mx-auto h-1 w-10 rounded bg-border-strong" />
            <div className="space-y-2">
              <div className="rounded border border-border bg-bg p-2">
                <p className="font-serif italic text-xs text-text-primary">
                  Seasonal Menu
                </p>
                <p className="mt-0.5 text-[9px] text-text-muted">
                  Starters · Mains · Drinks
                </p>
              </div>
              <div className="h-2 w-full rounded bg-surface-subtle" />
              <div className="h-2 w-2/3 rounded bg-surface-subtle" />
            </div>
            <div className="rounded bg-accent py-1 text-center text-[10px] font-medium text-white">
              Reserve Table
            </div>
          </div>
          <div className="hidden h-4/5 flex-1 flex-col justify-between rounded-lg border border-border bg-surface p-4 sm:flex">
            <span className="font-mono text-[10px] text-accent">
              LOCAL SEARCH &amp; DIRECT BOOKING
            </span>
            <p className="text-xs leading-relaxed text-text-secondary">
              Scannable mobile menu replacing zoomed-in PDFs.
            </p>
          </div>
        </div>
      )}

      {layout === "pipeline" && (
        <div className="grid h-full grid-cols-3 gap-2.5">
          {[
            { col: "Received", count: "04" },
            { col: "Discussion", count: "02" },
            { col: "Approved", count: "03" },
          ].map((stage, idx) => (
            <div
              key={stage.col}
              className="flex flex-col justify-between rounded-lg border border-border bg-surface p-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-text-muted">
                  {stage.col}
                </span>
                <span className="font-mono text-[10px] text-accent">
                  {stage.count}
                </span>
              </div>
              <div className="space-y-2">
                <div
                  className={cn(
                    "h-10 rounded border p-2",
                    idx === 2 ? "border-accent/50 bg-accent-soft/40" : "border-border bg-bg"
                  )}
                />
                <div className="h-10 rounded border border-border bg-bg" />
              </div>
            </div>
          ))}
        </div>
      )}

      {layout === "dashboard" && (
        <div className="flex h-full flex-col justify-between rounded-lg border border-border bg-surface p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] text-accent">
              EXECUTIVE BI // SAMPLE DATA
            </span>
            <span className="font-mono text-[10px] text-text-muted">Q4 VIEW</span>
          </div>
          <div className="flex h-28 items-end gap-2 pt-2">
            {[42, 60, 52, 76, 68, 92, 84].map((h, i) => (
              <div
                key={i}
                style={{ height: `${h}%` }}
                className={cn(
                  "flex-1 rounded-t-xs",
                  i === 5 ? "bg-accent" : "bg-surface-subtle border border-border"
                )}
              />
            ))}
          </div>
        </div>
      )}

      {layout === "assistant" && (
        <div className="flex h-full flex-col justify-between rounded-lg border border-border bg-surface p-4">
          <span className="font-mono text-[10px] text-accent">
            AI SUPPORT // GROUNDED IN DOCS
          </span>
          <div className="space-y-2 text-[11px]">
            <div className="w-4/5 rounded-lg border border-border bg-bg px-3 py-2 text-text-secondary">
              Do you offer weekend coaching batches?
            </div>
            <div className="ml-auto w-4/5 rounded-lg border border-accent/40 bg-accent-soft/50 px-3 py-2 text-text-primary">
              Yes — Saturday &amp; Sunday 09:00–13:00. Share your email to receive the
              syllabus.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function WorkSection() {
  const scopeRef = useRef<HTMLElement | null>(null);
  const [selectedProject, setSelectedProject] = useState<ConceptProject | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".work-item", {
          y: 28,
          opacity: 0,
          duration: 0.7,
          stagger: 0.1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: scopeRef.current,
            start: "top 75%",
            once: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: scopeRef }
  );

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedProject(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [selectedProject]);

  return (
    <section
      id="work"
      ref={scopeRef}
      className="section-dark-contrast scroll-mt-20 border-b border-border py-20 sm:py-28 lg:py-32"
    >
      <Container size="wide">
        <div className="flex flex-col justify-between gap-6 border-b border-border pb-10 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              Work &amp; Concept Demonstrations
            </p>
            <h2 className="text-chapter-title mt-3 text-text-primary">
              Six demonstrations of how we design and engineer solutions.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-text-secondary sm:text-base">
            Every project below is honestly labelled as a concept demonstration—built to
            show our architectural and UX thinking across key industries.
          </p>
        </div>

        {/* Varied Editorial Showcase Grid */}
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
              <article
                key={project.slug}
                className={cn(
                  "work-item group rounded-2xl border border-border bg-surface p-6 transition-colors hover:border-border-strong sm:p-8",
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
                      <Badge variant="outline">{project.label}</Badge>
                    </div>

                    <h3 className="font-display text-2xl font-bold text-text-primary">
                      {project.title}
                    </h3>

                    <p className="text-xs font-medium text-accent">
                      Target: {project.targetBusiness}
                    </p>

                    <p className="text-sm leading-relaxed text-text-secondary">
                      {project.solution}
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
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline cursor-pointer"
                      >
                        <span>Explore Case Study Concept</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </Container>

      {/* Concept Case Study Modal */}
      {selectedProject ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D10]/80 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={selectedProject.title}
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="section-dark-contrast max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <Badge variant="accent">{selectedProject.label}</Badge>
                <h3 className="mt-3 font-display text-2xl font-bold text-text-primary">
                  {selectedProject.title}
                </h3>
                <p className="mt-1 font-mono text-xs text-text-muted">
                  {selectedProject.targetBusiness} · {selectedProject.category}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close concept details"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border text-text-secondary hover:text-text-primary cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 space-y-5 text-sm leading-relaxed">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-accent">
                  1. Project Concept
                </p>
                <p className="mt-1 text-text-secondary">{selectedProject.concept}</p>
              </div>
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-accent">
                  2. Problem
                </p>
                <p className="mt-1 text-text-secondary">{selectedProject.problem}</p>
              </div>
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-accent">
                  3. Proposed Solution
                </p>
                <p className="mt-1 text-text-primary">{selectedProject.solution}</p>
              </div>
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-text-muted">
                  4. Important Features
                </p>
                <ul className="mt-2 space-y-1.5 text-text-secondary">
                  {selectedProject.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-accent shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-text-muted">
                  5. What This Demonstration Proves
                </p>
                <p className="mt-1 text-text-secondary">{selectedProject.whatItProves}</p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
              <Button href="#contact" onClick={() => setSelectedProject(null)}>
                <span>Discuss a Similar Project</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="text-sm text-text-secondary hover:text-text-primary cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
