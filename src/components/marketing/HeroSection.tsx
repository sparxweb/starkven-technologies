"use client";

import { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { ArrowDown, ArrowUpRight, CheckCircle2, Layers } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

export function HeroSection() {
  const prefersReducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement | null>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 20 });

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 14;
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative overflow-hidden border-b border-border bg-bg pt-10 pb-16 sm:pt-14 sm:pb-24 lg:pt-16 lg:pb-28"
    >
      <Container size="wide">
        {/* Top Agency Metadata Strip */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5"
        >
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-accent" aria-hidden="true" />
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-text-primary">
              {SITE_CONFIG.name} · Hyderabad &amp; Global
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#101014] px-3 py-1 font-mono text-[11px] font-semibold text-[#C8F542]">
              {SITE_CONFIG.tagline}
            </span>
          </div>
        </motion.div>

        <div className="mt-10 grid items-center gap-12 lg:mt-14 lg:grid-cols-12 lg:gap-10">
          {/* Left Typographic Hero */}
          <div className="min-w-0 lg:col-span-7">
            <motion.h1
              initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="text-hero-display text-text-primary"
            >
              Build Your{" "}
              <span className="text-accent">Digital Presence.</span>
              <br />
              Accelerate Your Business.
            </motion.h1>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.18 }}
              className="mt-7 max-w-[54ch] text-base leading-relaxed text-text-secondary sm:text-xl"
            >
              From premium websites and creative content to business automation and data
              intelligence, STARKVEN helps businesses build stronger digital foundations.
            </motion.p>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.26 }}
              className="mt-9 flex flex-wrap items-center gap-3.5"
            >
              <Button href="/services" size="lg">
                <span>Explore Our Services</span>
              </Button>
              <Button href="/packages" variant="secondary" size="lg">
                <span>Explore Packages</span>
              </Button>
              <Button href="/contact" variant="outline" size="lg">
                <span>Start a Project</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.35 }}
              className="mt-12 flex flex-wrap items-center gap-6 border-t border-border pt-6 text-xs text-text-muted"
            >
              <span>01 Web &amp; Digital Presence</span>
              <span>02 Digital Marketing &amp; Growth</span>
              <span>03 AI &amp; Business Automation</span>
              <span>04 Data &amp; Business Intelligence</span>
            </motion.div>
          </div>

          {/* Right Layered 2D Agency Studio Composition (No 3D) */}
          <div ref={stageRef} className="min-w-0 lg:col-span-5">
            <motion.div
              style={prefersReducedMotion ? undefined : { x: smoothX, y: smoothY }}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="relative rounded-2xl border border-border bg-[#111116] p-5 text-[#F6F5F1] shadow-xl sm:p-7"
            >
              <div className="flex items-center justify-between border-b border-[#2A2A35] pb-3.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#7357FF]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#C8F542]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#3C3C4B]" />
                </div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#85858F]">
                  STARKVEN // DIGITAL FOUNDATION
                </span>
              </div>

              <div className="mt-5 space-y-4">
                <div className="rounded-xl border border-[#2A2A35] bg-[#1C1C24] p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-[#7357FF]/20 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#C8F542]">
                      INTEGRATED DELIVERY
                    </span>
                    <Layers className="h-4 w-4 text-[#7357FF]" aria-hidden="true" />
                  </div>
                  <p className="mt-3 font-sora text-lg font-bold leading-snug">
                    Website + Content + Automation + BI
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#C8C8D2]">
                    Transparent starting packages from ₹4,999 with real enquiry capture
                    and upcoming client portal visibility.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    { title: "Organic Publishing", sub: "Instagram · YouTube · X" },
                    { title: "Paid Ads Scope", sub: "Instagram Campaigns Only" },
                    { title: "Workflow Limits", sub: "300 – 1,000 Runs / Mo" },
                    { title: "Client Ownership", sub: "Domain & Ad Account Yours" },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="flex items-start gap-2.5 rounded-xl border border-[#2A2A35] bg-[#16161D] p-3.5"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C8F542]"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-heading text-xs font-bold text-[#F6F5F1]">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#85858F]">{item.sub}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#2A2A35] pt-4 text-[11px] font-mono text-[#85858F]">
                <span>NO FAKE METRICS · TRANSPARENT SCOPE</span>
                <a
                  href="#divisions"
                  className="inline-flex items-center gap-1 text-[#C8F542] hover:underline"
                >
                  <span>Scroll</span>
                  <ArrowDown className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </motion.div>
          </div>
        </div>
      </Container>
    </section>
  );
}
