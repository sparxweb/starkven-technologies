"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowDownRight, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

gsap.registerPlugin(useGSAP);

export function HeroSection() {
  const scopeRef = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

        tl.from(".hero-wordmark", {
          y: 16,
          opacity: 0,
          duration: 0.55,
        })
          .from(
            ".hero-line",
            {
              y: 36,
              opacity: 0,
              duration: 0.72,
              stagger: 0.1,
            },
            "-=0.25"
          )
          .from(
            ".hero-sub",
            {
              y: 18,
              opacity: 0,
              duration: 0.6,
            },
            "-=0.35"
          )
          .from(
            ".hero-cta",
            {
              y: 14,
              opacity: 0,
              duration: 0.5,
            },
            "-=0.3"
          )
          .from(
            ".hero-visual-mask",
            {
              clipPath: "inset(8% 0% 8% 0% round 12px)",
              opacity: 0,
              y: 22,
              duration: 0.85,
            },
            "-=0.45"
          )
          .from(
            ".hero-float-card",
            {
              y: 18,
              opacity: 0,
              duration: 0.55,
            },
            "-=0.4"
          );
      });

      return () => mm.revert();
    },
    { scope: scopeRef }
  );

  return (
    <section
      id="home"
      ref={scopeRef}
      className="scroll-mt-20 relative border-b border-border bg-bg pt-10 pb-16 sm:pt-14 sm:pb-24 lg:pt-16 lg:pb-28"
    >
      <Container size="wide">
        {/* Top Editorial Wordmark & Capability Strip */}
        <div className="hero-wordmark flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
            <span className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-text-secondary">
              {SITE_CONFIG.name} · {SITE_CONFIG.tagline}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {["Web Engineering", "Digital Growth", "AI Automation", "Data & BI"].map(
              (cap) => (
                <span
                  key={cap}
                  className="rounded-full border border-border bg-surface px-3 py-1 text-[11px] font-medium text-text-secondary"
                >
                  {cap}
                </span>
              )
            )}
          </div>
        </div>

        {/* Main Typographic Hero Composition */}
        <div className="mt-10 grid items-start gap-12 lg:mt-14 lg:grid-cols-12 lg:gap-10">
          <div className="min-w-0 lg:col-span-7">
            <h1 className="text-hero-display text-text-primary">
              <span className="hero-line block">Your Business Deserves</span>
              <span className="hero-line block">
                A{" "}
                <span className="font-editorial-serif italic text-accent">
                  Stronger
                </span>{" "}
                Digital Future.
              </span>
            </h1>

            <p className="hero-sub mt-7 max-w-[54ch] text-base leading-relaxed text-text-secondary sm:text-xl">
              We design digital experiences, build intelligent systems and create
              growth-focused solutions that help businesses move forward.
            </p>

            <div className="hero-cta mt-9 flex flex-wrap items-center gap-4">
              <Button href="#contact" size="lg">
                <span>Start a Project</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button href="#services" variant="secondary" size="lg">
                <span>Explore Our Services</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>

            <div className="hero-sub mt-12 grid max-w-xl grid-cols-2 gap-6 border-t border-border pt-6 sm:grid-cols-3">
              <div>
                <p className="font-heading text-xs font-bold uppercase tracking-[0.12em] text-text-primary">
                  Digital Presence
                </p>
                <p className="mt-1 text-xs text-text-muted">
                  Fast, search-ready websites
                </p>
              </div>
              <div>
                <p className="font-heading text-xs font-bold uppercase tracking-[0.12em] text-text-primary">
                  Workflow Systems
                </p>
                <p className="mt-1 text-xs text-text-muted">
                  Lead capture &amp; AI automation
                </p>
              </div>
              <div>
                <p className="font-heading text-xs font-bold uppercase tracking-[0.12em] text-text-primary">
                  Decision Clarity
                </p>
                <p className="mt-1 text-xs text-text-muted">
                  Power BI &amp; automated reporting
                </p>
              </div>
            </div>
          </div>

          {/* Sophisticated 2D Editorial Browser & Interface Composition (No 3D) */}
          <div className="min-w-0 lg:col-span-5">
            <div className="hero-visual-mask relative rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-6">
              {/* Browser Chrome */}
              <div className="flex items-center justify-between border-b border-border pb-3.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
                  <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
                  <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
                </div>
                <span className="rounded bg-surface-subtle px-2.5 py-0.5 font-mono text-[10px] text-text-muted">
                  starkven.studio / architecture
                </span>
              </div>

              {/* Editorial Interface Preview */}
              <div className="mt-4 space-y-4">
                <div className="rounded-xl border border-border bg-bg p-5">
                  <span className="inline-block rounded-sm bg-accent-soft px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                    Digital Growth Platform
                  </span>
                  <p className="mt-3 font-display text-lg font-bold leading-snug text-text-primary sm:text-xl">
                    Connected Web, Automation &amp; Intelligence
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">
                    Designed as one cohesive digital system—from first visitor impression
                    to automated enquiry routing.
                  </p>

                  <div className="mt-4 grid grid-cols-3 gap-2.5">
                    <div className="rounded-md border border-border bg-surface p-2.5">
                      <p className="font-mono text-[10px] text-text-muted">01 / WEB</p>
                      <p className="mt-1 font-heading text-xs font-bold text-text-primary">
                        Next.js SSR
                      </p>
                    </div>
                    <div className="rounded-md border border-border bg-surface p-2.5">
                      <p className="font-mono text-[10px] text-text-muted">02 / FLOW</p>
                      <p className="mt-1 font-heading text-xs font-bold text-text-primary">
                        AI Triage
                      </p>
                    </div>
                    <div className="rounded-md border border-border bg-surface p-2.5">
                      <p className="font-mono text-[10px] text-text-muted">03 / DATA</p>
                      <p className="mt-1 font-heading text-xs font-bold text-text-primary">
                        Power BI
                      </p>
                    </div>
                  </div>
                </div>

                {/* Overlapping 2D System Verification Card */}
                <div className="hero-float-card rounded-xl border border-border bg-surface-subtle p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-heading text-xs font-bold text-text-primary">
                      Engineering Checklist
                    </span>
                    <span className="font-mono text-[10px] text-accent">
                      CONCEPT PREVIEW
                    </span>
                  </div>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {[
                      "Semantic HTML & SEO",
                      "Mobile-First Responsive",
                      "Automated Lead Intake",
                      "Decision-Ready BI",
                    ].map((item) => (
                      <div
                        key={item}
                        className="flex items-center gap-2 rounded bg-surface px-2.5 py-1.5 text-[11px] text-text-secondary"
                      >
                        <CheckCircle2
                          className="h-3.5 w-3.5 shrink-0 text-accent"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
