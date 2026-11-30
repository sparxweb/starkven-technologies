"use client";

import { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

export function HeroSection() {
  const prefersReducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement | null>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 22 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 22 });

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 10;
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
        {/* Top Editorial Studio Bar */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5"
        >
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-accent" aria-hidden="true" />
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-text-primary">
              {SITE_CONFIG.name} · Hyderabad, India
            </span>
          </div>
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-text-muted">
            {SITE_CONFIG.tagline}
          </span>
        </motion.div>

        <div className="mt-10 grid items-start gap-12 lg:mt-14 lg:grid-cols-12 lg:gap-10">
          {/* Left Typographic Hero */}
          <div className="min-w-0 lg:col-span-7">
            <motion.h1
              initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="text-hero-display text-text-primary"
            >
              Digital Experiences
              <br />
              That <span className="text-accent">Move</span> Businesses
              <br />
              Forward.
            </motion.h1>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.18 }}
              className="mt-7 max-w-[54ch] text-base leading-relaxed text-text-secondary sm:text-xl"
            >
              STARKVEN combines creative digital experiences, strategic content, business
              automation and technology to help businesses build stronger digital
              foundations.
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
                <span>View Our Packages</span>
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
              className="mt-12 grid max-w-2xl grid-cols-2 gap-6 border-t border-border pt-6 sm:grid-cols-4"
            >
              <div>
                <p className="font-mono text-[11px] font-bold text-accent">01</p>
                <p className="mt-1 text-xs font-semibold text-text-primary">
                  Web &amp; Presence
                </p>
              </div>
              <div>
                <p className="font-mono text-[11px] font-bold text-accent">02</p>
                <p className="mt-1 text-xs font-semibold text-text-primary">
                  Content &amp; IG Ads
                </p>
              </div>
              <div>
                <p className="font-mono text-[11px] font-bold text-accent">03</p>
                <p className="mt-1 text-xs font-semibold text-text-primary">
                  Automation
                </p>
              </div>
              <div>
                <p className="font-mono text-[11px] font-bold text-accent">04</p>
                <p className="mt-1 text-xs font-semibold text-text-primary">
                  Data &amp; BI
                </p>
              </div>
            </motion.div>
          </div>

          {/* Right Monochrome Editorial Agency Showcase */}
          <div ref={stageRef} className="min-w-0 lg:col-span-5">
            <motion.div
              style={prefersReducedMotion ? undefined : { x: smoothX, y: smoothY }}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-xl border border-border-strong bg-[#171717] p-5 text-[#F4F2EE] shadow-xl sm:p-7"
            >
              <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-3.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9A958E]">
                  STARKVEN // STUDIO ARCHITECTURE
                </span>
                <span className="h-2 w-2 rounded-full bg-[#F04432]" aria-hidden="true" />
              </div>

              {/* Editorial Browser Mockup */}
              <div className="mt-5 rounded-lg border border-[#2A2A2A] bg-[#111111] p-5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#F04432]">
                    Integrated Agency Delivery
                  </span>
                  <span className="font-mono text-[10px] text-[#9A958E]">
                    LAUNCH · GROWTH · GOLD
                  </span>
                </div>
                <p className="mt-3 font-display text-xl font-bold leading-snug text-[#F4F2EE]">
                  Websites, 30 Monthly Posts, 10 Reels &amp; Lead Automation
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#D4D1CB]">
                  Built with Next.js, structured SEO foundations, and transparent pricing
                  starting from ₹4,999 setup.
                </p>
              </div>

              {/* Asymmetric Capability Strip */}
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-[#2A2A2A] bg-[#1D1D1D] p-3.5">
                  <p className="font-mono text-[10px] text-[#F04432]">ORGANIC REACH</p>
                  <p className="mt-1 text-xs font-bold text-[#F4F2EE]">
                    Instagram · YouTube · X
                  </p>
                </div>
                <div className="rounded-lg border border-[#2A2A2A] bg-[#1D1D1D] p-3.5">
                  <p className="font-mono text-[10px] text-[#F04432]">PAID ADS SCOPE</p>
                  <p className="mt-1 text-xs font-bold text-[#F4F2EE]">
                    Instagram Campaigns Only
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#2A2A2A] pt-4 text-[11px] font-mono text-[#9A958E]">
                <span>NO FAKE CLAIMS · TRANSPARENT SCOPE</span>
                <a
                  href="#divisions"
                  className="inline-flex items-center gap-1 text-[#F04432] hover:underline"
                >
                  <span>Explore</span>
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
