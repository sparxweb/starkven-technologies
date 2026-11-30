"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ABOUT_CONTENT } from "@/config/homepage";
import { Container } from "@/components/ui/Container";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function AboutSection() {
  const scopeRef = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".about-reveal", {
          y: 26,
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

  return (
    <section
      id="about"
      ref={scopeRef}
      className="scroll-mt-20 border-b border-border bg-surface py-20 sm:py-28 lg:py-32"
    >
      <Container size="wide">
        {/* Split Editorial Header */}
        <div className="grid gap-10 border-b border-border pb-14 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <p className="about-reveal font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              {ABOUT_CONTENT.eyebrow}
            </p>
            <h2 className="about-reveal text-chapter-title mt-4 text-text-primary">
              Good ideas deserve{" "}
              <span className="font-editorial-serif italic text-accent">
                better
              </span>{" "}
              execution.
            </h2>
          </div>

          <div className="flex flex-col justify-end lg:col-span-5">
            <p className="about-reveal text-base leading-relaxed text-text-secondary sm:text-lg">
              {ABOUT_CONTENT.intro}
            </p>
          </div>
        </div>

        {/* Why Design & Engineering Belong Together + Vision / Mission */}
        <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="about-reveal rounded-2xl border border-border bg-bg p-7 sm:p-10 lg:col-span-6">
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-accent">
              Philosophy
            </span>
            <h3 className="mt-3 font-display text-2xl font-bold text-text-primary">
              {ABOUT_CONTENT.whyTogetherTitle}
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-text-secondary sm:text-base">
              {ABOUT_CONTENT.whyTogetherBody}
            </p>
          </div>

          <div className="grid gap-6 lg:col-span-6">
            <div className="about-reveal rounded-2xl border border-border bg-bg p-7">
              <span className="font-mono text-xs uppercase tracking-[0.14em] text-accent">
                Our Vision
              </span>
              <p className="mt-2.5 font-heading text-lg font-semibold leading-snug text-text-primary">
                {ABOUT_CONTENT.vision}
              </p>
            </div>
            <div className="about-reveal rounded-2xl border border-border bg-bg p-7">
              <span className="font-mono text-xs uppercase tracking-[0.14em] text-accent">
                Our Mission
              </span>
              <p className="mt-2.5 font-heading text-lg font-semibold leading-snug text-text-primary">
                {ABOUT_CONTENT.mission}
              </p>
            </div>
          </div>
        </div>

        {/* Working Principles (Editorial Horizontal List) */}
        <div className="mt-16">
          <p className="about-reveal font-mono text-xs uppercase tracking-[0.16em] text-text-muted">
            Working Principles
          </p>
          <div className="mt-6 grid gap-8 border-t border-border pt-8 sm:grid-cols-2 lg:grid-cols-4">
            {ABOUT_CONTENT.principles.map((principle) => (
              <div key={principle.code} className="about-reveal space-y-2.5">
                <span className="font-mono text-xs font-semibold text-accent">
                  {principle.code}
                </span>
                <h3 className="font-heading text-lg font-bold text-text-primary">
                  {principle.title}
                </h3>
                <p className="text-sm leading-relaxed text-text-secondary">
                  {principle.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Process Narrative */}
        <div className="about-reveal mt-16 rounded-2xl border border-border bg-bg p-7 sm:p-10">
          <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 md:flex-row md:items-end">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.16em] text-accent">
                How We Approach Projects
              </span>
              <h3 className="mt-2 font-display text-2xl font-bold text-text-primary">
                From First Discovery to Production Refinement
              </h3>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-text-muted sm:text-sm">
              Every engagement follows a clear, collaborative sequence without bloated
              agency handoffs.
            </p>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {ABOUT_CONTENT.processNarrative.map((stage) => (
              <div key={stage.step} className="space-y-1.5">
                <span className="font-mono text-xs font-semibold text-accent">
                  {stage.step}
                </span>
                <p className="font-heading text-base font-bold text-text-primary">
                  {stage.title}
                </p>
                <p className="text-xs leading-relaxed text-text-secondary">
                  {stage.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
