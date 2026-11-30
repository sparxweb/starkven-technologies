"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, Check } from "lucide-react";
import { SERVICE_DIVISIONS, type ServiceDivisionDetail } from "@/config/homepage";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

gsap.registerPlugin(ScrollTrigger, useGSAP);

function BrowserDivisionVisual() {
  return (
    <div className="relative rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-6">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
          <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
          <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
        </div>
        <span className="font-mono text-[10px] text-text-muted">
          DESKTOP + MOBILE VIEWPORTS
        </span>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-12">
        <div className="rounded-xl border border-border bg-bg p-5 sm:col-span-8">
          <span className="rounded bg-accent-soft px-2 py-0.5 font-mono text-[10px] font-semibold text-accent">
            BUSINESS WEBSITE
          </span>
          <p className="mt-3 font-display text-lg font-bold text-text-primary">
            Clear Positioning &amp; Fast Conversion
          </p>
          <p className="mt-2 text-xs leading-relaxed text-text-secondary">
            Editorial layout, accessible navigation, and structured service pages built
            on Next.js App Router.
          </p>
          <div className="mt-4 flex gap-2">
            <span className="rounded bg-accent px-3 py-1.5 text-[11px] font-medium text-accent-foreground">
              Primary CTA
            </span>
            <span className="rounded border border-border-strong bg-surface px-3 py-1.5 text-[11px] font-medium text-text-primary">
              Explore Services
            </span>
          </div>
        </div>

        {/* Smaller Mobile Device Frame */}
        <div className="rounded-xl border border-border-strong bg-bg p-3.5 sm:col-span-4 flex flex-col justify-between">
          <div className="mx-auto h-1 w-8 rounded-full bg-border-strong" />
          <div className="my-3 space-y-2">
            <div className="h-2 w-12 rounded bg-accent" />
            <div className="h-2.5 w-full rounded bg-text-primary/80" />
            <div className="h-2 w-4/5 rounded bg-border-strong" />
          </div>
          <div className="rounded bg-accent py-1 text-center text-[10px] font-medium text-accent-foreground">
            Mobile Ready
          </div>
        </div>
      </div>
    </div>
  );
}

function CampaignBoardVisual() {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-6">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
          CAMPAIGN BOARD // CONTENT SYSTEM
        </span>
        <span className="font-mono text-[10px] text-text-muted">WEEKLY CADENCE</span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {[
          { day: "MON", type: "Editorial Post", status: "Scheduled" },
          { day: "WED", type: "Short-Form Reel", status: "Creative Ready" },
          { day: "FRI", type: "Local SEO Update", status: "Published" },
        ].map((slot) => (
          <div key={slot.day} className="rounded-xl border border-border bg-bg p-3.5">
            <span className="font-mono text-[10px] font-semibold text-accent">
              {slot.day}
            </span>
            <p className="mt-1.5 font-heading text-xs font-bold text-text-primary">
              {slot.type}
            </p>
            <p className="mt-2 inline-block rounded bg-surface px-2 py-0.5 text-[10px] text-text-secondary border border-border">
              {slot.status}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between rounded-xl border border-border bg-bg px-4 py-3 text-xs text-text-secondary">
        <span>Campaign Landing Page + Creative Graphics + Monthly Report</span>
        <span className="font-mono text-[10px] font-semibold text-accent">ALIGNED</span>
      </div>
    </div>
  );
}

function WorkflowSvgVisual() {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-6">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
          2D AUTOMATION PIPELINE
        </span>
        <span className="font-mono text-[10px] text-text-muted">
          SVG WORKFLOW DIAGRAM
        </span>
      </div>

      <div className="mt-5">
        <svg
          viewBox="0 0 540 120"
          className="w-full h-auto"
          role="img"
          aria-label="2D workflow diagram showing an enquiry moving from capture to AI triage, CRM logging, and team notification"
        >
          {/* Connecting Path */}
          <line
            x1="75"
            y1="52"
            x2="465"
            y2="52"
            stroke="currentColor"
            className="text-border-strong"
            strokeWidth="2"
          />
          <line
            x1="75"
            y1="52"
            x2="465"
            y2="52"
            stroke="currentColor"
            className="text-accent workflow-flow-line"
            strokeWidth="2"
            strokeDasharray="6 6"
          />

          {[
            { x: 65, num: "01", label: "Enquiry" },
            { x: 200, num: "02", label: "AI Triage" },
            { x: 335, num: "03", label: "Sheet / CRM" },
            { x: 470, num: "04", label: "Notify Team" },
          ].map((node) => (
            <g key={node.num} transform={`translate(${node.x}, 52)`}>
              <rect
                x="-52"
                y="-30"
                width="104"
                height="60"
                rx="10"
                className="fill-bg stroke-border-strong"
                strokeWidth="1.5"
              />
              <circle cx="-34" cy="-12" r="4" className="fill-accent" />
              <text
                x="-24"
                y="-8"
                className="fill-text-muted text-[10px] font-mono"
              >
                {node.num}
              </text>
              <text
                x="0"
                y="14"
                textAnchor="middle"
                className="fill-text-primary text-[12px] font-semibold"
              >
                {node.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

function AnalyticsDashboardVisual() {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-6">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
          POWER BI &amp; KPI WORKSPACE
        </span>
        <span className="rounded bg-accent-soft px-2 py-0.5 font-mono text-[10px] font-semibold text-accent">
          DEMONSTRATION DATA
        </span>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2.5">
        {[
          { label: "Sample Leads", value: "148" },
          { label: "Sample Pipeline", value: "₹18.4L" },
          { label: "Report Sync", value: "Automated" },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-xl border border-border bg-bg p-3">
            <p className="text-[10px] text-text-muted">{kpi.label}</p>
            <p className="mt-1 font-display text-sm font-bold text-text-primary sm:text-base">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-12">
        <div className="flex h-28 items-end gap-2 rounded-xl border border-border bg-bg p-3.5 sm:col-span-7">
          {[42, 58, 50, 74, 68, 90, 82].map((h, i) => (
            <div
              key={i}
              style={{ height: `${h}%` }}
              className={cn(
                "flex-1 rounded-t-sm",
                i === 5 ? "bg-accent" : "bg-surface-subtle border border-border"
              )}
            />
          ))}
        </div>

        <div className="space-y-2 rounded-xl border border-border bg-bg p-3.5 text-[11px] sm:col-span-5">
          <div className="flex justify-between border-b border-border pb-1.5 text-text-muted">
            <span>Channel</span>
            <span>Share</span>
          </div>
          <div className="flex justify-between text-text-primary">
            <span>Organic Web</span>
            <span className="font-mono font-semibold text-accent">44%</span>
          </div>
          <div className="flex justify-between text-text-primary">
            <span>Direct / Local</span>
            <span className="font-mono font-semibold">34%</span>
          </div>
          <div className="flex justify-between text-text-primary">
            <span>Campaigns</span>
            <span className="font-mono font-semibold">22%</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function renderDivisionVisual(type: ServiceDivisionDetail["visualType"]) {
  switch (type) {
    case "browser":
      return <BrowserDivisionVisual />;
    case "campaign":
      return <CampaignBoardVisual />;
    case "workflow":
      return <WorkflowSvgVisual />;
    case "analytics":
      return <AnalyticsDashboardVisual />;
  }
}

export function ServicesSection() {
  const scopeRef = useRef<HTMLElement | null>(null);
  const [activeId, setActiveId] = useState<string>(SERVICE_DIVISIONS[0].id);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.to(".workflow-flow-line", {
          strokeDashoffset: -24,
          duration: 1.4,
          repeat: -1,
          ease: "none",
        });

        gsap.from(".service-chapter", {
          y: 28,
          opacity: 0,
          duration: 0.7,
          stagger: 0.12,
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

  return (
    <section
      id="services"
      ref={scopeRef}
      className="scroll-mt-20 border-b border-border bg-bg py-20 sm:py-28 lg:py-32"
    >
      <Container size="wide">
        <div className="flex flex-col justify-between gap-6 border-b border-border pb-10 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              Services
            </p>
            <h2 className="text-chapter-title mt-3 text-text-primary">
              Four specialized divisions engineered to work together.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-text-secondary sm:text-base">
            Each service division solves a distinct business bottleneck—without bloated
            retainers or guaranteed-ranking gimmicks.
          </p>
        </div>

        {/* Interactive Active Service Jump Bar */}
        <div
          className="mt-8 flex flex-wrap gap-2"
          role="tablist"
          aria-label="Jump to service division"
        >
          {SERVICE_DIVISIONS.map((div) => {
            const active = div.id === activeId;
            return (
              <a
                key={div.id}
                href={`#${div.id}`}
                onClick={() => setActiveId(div.id)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm",
                  active
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-border bg-surface text-text-secondary hover:border-border-strong hover:text-text-primary"
                )}
              >
                <span className="font-mono text-[11px]">{div.number}</span>
                <span>{div.title}</span>
              </a>
            );
          })}
        </div>

        {/* Four Distinct Service Presentations (Alternating Asymmetric Layouts) */}
        <div className="mt-12 space-y-16">
          {SERVICE_DIVISIONS.map((division, idx) => {
            const reversed = idx % 2 === 1;

            return (
              <article
                id={division.id}
                key={division.id}
                className="service-chapter scroll-mt-24 border-t border-border pt-12"
              >
                <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
                  <div
                    className={cn(
                      "space-y-6 lg:col-span-6",
                      reversed && "lg:order-2"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-sm font-bold text-accent">
                        {division.number}
                      </span>
                      <span className="h-px w-8 bg-border-strong" aria-hidden="true" />
                      <h3 className="font-display text-2xl font-bold text-text-primary sm:text-3xl">
                        {division.title}
                      </h3>
                    </div>

                    <p className="text-base leading-relaxed text-text-secondary">
                      {division.description}
                    </p>

                    <div className="grid gap-4 rounded-xl border border-border bg-surface p-5 sm:grid-cols-2">
                      <div>
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
                          Business Problem
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">
                          {division.businessProblem}
                        </p>
                      </div>
                      <div>
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-text-primary">
                          Proposed Solution
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">
                          {division.proposedSolution}
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="mb-2.5 font-mono text-[11px] uppercase tracking-wider text-text-muted">
                        Deliverables
                      </p>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {division.deliverables.map((item) => (
                          <div
                            key={item}
                            className="flex items-center gap-2 text-xs font-medium text-text-primary"
                          >
                            <Check
                              className="h-3.5 w-3.5 shrink-0 text-accent"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2">
                      <Button href="#contact" variant="outline">
                        <span>{division.ctaLabel}</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>

                  <div
                    className={cn(
                      "lg:col-span-6",
                      reversed && "lg:order-1"
                    )}
                  >
                    {renderDivisionVisual(division.visualType)}
                    <p className="mt-3 text-xs text-text-muted">
                      {division.whyItMatters}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
