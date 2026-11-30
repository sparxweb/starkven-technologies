"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { HOW_WE_WORK_STEPS } from "@/config/growth";
import { SERVICE_DIVISIONS } from "@/config/homepage";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import Link from "next/link";

export function AboutSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="divisions"
      className="scroll-mt-20 border-b border-border bg-bg py-20 sm:py-28 lg:py-32"
    >
      <Container size="wide">
        {/* Agency Introduction */}
        <div className="grid gap-10 border-b border-border pb-14 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              Agency Introduction
            </p>
            <h2 className="text-chapter-title mt-3 text-text-primary">
              One emerging studio uniting design, growth, automation &amp; data.
            </h2>
          </div>

          <div className="flex flex-col justify-between gap-6 lg:col-span-6">
            <p className="text-base leading-relaxed text-text-secondary sm:text-lg">
              STARKVEN Technologies is an emerging digital growth and technology agency
              based in Hyderabad, serving businesses across India and internationally. We
              replace fragmented vendors with four connected divisions—without invented
              awards, fake client counts, or unrealistic promises.
            </p>
            <div>
              <Button href="/about" variant="outline" size="md">
                <span>Read Our Story &amp; Principles</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>

        {/* Four Business Divisions Overview */}
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICE_DIVISIONS.map((div, idx) => (
            <motion.div
              key={div.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-6 transition-colors hover:border-accent"
            >
              <div>
                <span className="font-mono text-xs font-bold text-accent">
                  {div.number}
                </span>
                <h3 className="mt-2.5 font-sora text-lg font-bold text-text-primary">
                  {div.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                  {div.tagline}
                </p>
              </div>
              <Link
                href={`/services/${div.slug}`}
                className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
              >
                <span>Explore division</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </motion.div>
          ))}
        </div>

        {/* How We Work: 6-Stage Timeline */}
        <div className="mt-16 rounded-2xl border border-border bg-surface p-7 sm:p-10">
          <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent">
                How We Work
              </p>
              <h3 className="mt-2 font-sora text-2xl font-bold text-text-primary">
                Discovery -&gt; Planning -&gt; Design -&gt; Development -&gt; Launch -&gt; Improvement
              </h3>
            </div>
            <p className="max-w-sm text-xs leading-relaxed text-text-muted">
              Structured milestones from initial brief to post-launch reporting.
            </p>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            {HOW_WE_WORK_STEPS.map((stage) => (
              <div
                key={stage.step}
                className="rounded-xl border border-border bg-bg p-4"
              >
                <span className="font-mono text-xs font-bold text-accent">
                  {stage.step}
                </span>
                <p className="mt-2 font-heading text-sm font-bold text-text-primary">
                  {stage.title}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">
                  {stage.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
