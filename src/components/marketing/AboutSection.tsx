"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { HOW_WE_WORK_STEPS } from "@/config/growth";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

export function AboutSection() {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const floatUp = useTransform(scrollYProgress, [0, 1], [28, -36]);
  const floatDown = useTransform(scrollYProgress, [0, 1], [-28, 36]);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="section-lavender-contrast relative scroll-mt-20 overflow-hidden border-b border-[#E6E4F0] py-28 sm:py-36"
    >
      {/* 4 Floating Lavender Corner Accents */}
      <motion.div
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { y: floatUp }}
        className="pointer-events-none absolute top-12 left-6 hidden h-20 w-20 rounded-3xl border border-[#D1CCE6] bg-white/80 shadow-xs md:block lg:left-16 lg:h-24 lg:w-24"
      />
      <motion.div
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { y: floatDown }}
        className="pointer-events-none absolute top-14 right-6 hidden h-20 w-20 rounded-full border border-[#6D28D9]/25 bg-gradient-to-tr from-[#6D28D9]/18 to-[#A855F7]/15 md:block lg:right-16 lg:h-24 lg:w-24"
      />
      <motion.div
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { y: floatDown }}
        className="pointer-events-none absolute bottom-32 left-8 hidden h-16 w-24 rounded-full bg-gradient-to-r from-[#8B5CF6]/20 to-[#C084FC]/20 blur-[1px] md:block lg:left-20"
      />
      <motion.div
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { y: floatUp }}
        className="pointer-events-none absolute right-8 bottom-32 hidden h-20 w-20 rotate-12 rounded-2xl border border-[#D1CCE6] bg-[#F4F0FF] md:block lg:right-20"
      />

      <Container size="wide" className="relative z-10">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-3xl text-center"
        >
          <h2 className="text-chapter-title uppercase text-[#111018]">
            ABOUT STARKVEN
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#4A4958] sm:text-lg">
            STARKVEN Technologies is an emerging digital growth and technology partner
            based in Hyderabad. We unite web engineering, social content execution,
            business automation, and data intelligence—helping growing businesses build
            durable digital systems without fabricated claims.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button href="/contact" size="md">
              Contact Us
            </Button>
            <Button href="/about" variant="outline" size="md">
              Our Story &amp; Principles
            </Button>
          </div>
        </motion.div>

        {/* 5-Stage Process Strip */}
        <div className="mt-24 grid gap-4 border-t border-[#E6E4F0] pt-12 sm:grid-cols-2 lg:grid-cols-5">
          {HOW_WE_WORK_STEPS.slice(0, 5).map((stage, idx) => (
            <motion.div
              key={stage.step}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              className="rounded-2xl border border-[#E6E4F0] bg-white p-5 shadow-[0_6px_20px_rgba(17,16,24,0.03)]"
            >
              <span className="font-mono text-xs font-bold text-[#6D28D9]">
                {stage.step}
              </span>
              <h3 className="mt-3 font-display text-lg font-bold uppercase text-[#111018]">
                {stage.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4A4958]">
                {stage.description}
              </p>
            </motion.div>
          ))}
        </div>
      </Container>
    </section>
  );
}
