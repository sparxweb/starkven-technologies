"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import {
  ArrowUpRight,
  Bot,
  Clapperboard,
  Globe,
  Megaphone,
} from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import {
  AISupportMockup,
  BusinessIntelligenceMockup,
  PowerBIMockup,
} from "./ProjectVisuals";

export function HeroSection() {
  const prefersReducedMotion = useReducedMotion();
  const { language, t } = usePreferences();
  const isFr = language === "fr";

  const CAPABILITY_STRIP = [
    { label: t("home.capWebsites"), icon: Globe },
    { label: t("home.capContent"), icon: Clapperboard },
    { label: t("home.capXPosts"), icon: Bot },
    { label: t("home.capAds"), icon: Megaphone },
  ] as const;

  const GALLERY_ROW_ONE = [
    {
      kind: "image" as const,
      src: "/images/projects/web-digital-presence.jpg",
      alt: isFr
        ? "Site professionnel réactif affiché sur ordinateur et mobile"
        : "Responsive business website displayed on desktop and mobile screens",
      label: isFr ? "Web & Présence Digitale" : "Web & Digital Presence",
    },
    {
      kind: "image" as const,
      src: "/images/projects/content-reels-studio.jpg",
      alt: isFr
        ? "Studio de création de contenu social et montage vidéo court"
        : "Social media content creation and short-form video editing desk",
      label: isFr ? "Studio Contenu & Reels" : "Content & Reels Studio",
    },
    {
      kind: "image" as const,
      src: "/images/projects/ai-lead-automation.jpg",
      alt: isFr
        ? "Flux d'automatisation connectés et routage automatique des prospects"
        : "Connected automation workflow nodes and automated lead routing paths",
      label: isFr ? "Automatisation & Prospects" : "AI & Lead Automation",
    },
    {
      kind: "bi" as const,
      label: isFr ? "Intelligence Décisionnelle" : "Business Intelligence",
    },
    {
      kind: "image" as const,
      src: "/images/projects/instagram-growth.jpg",
      alt: isFr
        ? "Calendrier éditorial de croissance Instagram et grille analytique"
        : "Instagram growth campaign content calendar and analytics grid",
      label: isFr ? "Croissance Instagram" : "Instagram Growth",
    },
  ];

  const GALLERY_ROW_TWO = [
    {
      kind: "powerbi" as const,
      label: isFr ? "Reporting Mensuel" : "Monthly Campaign Reporting",
    },
    {
      kind: "image" as const,
      src: "/images/projects/workflow-orchestration.jpg",
      alt: isFr
        ? "Canevas d'orchestration de workflows par nœuds et conditions"
        : "Node-based workflow orchestration canvas with triggers and conditional actions",
      label: isFr ? "Orchestration de Flux" : "Workflow Orchestration",
    },
    {
      kind: "image" as const,
      src: "/images/projects/real-estate-architecture.jpg",
      alt: isFr
        ? "Architecture résidentielle moderne pour vitrine immobilière"
        : "Modern residential property architecture for real estate web showcase",
      label: isFr ? "Vitrine Immobilière" : "Real Estate Showcase",
    },
    {
      kind: "image" as const,
      src: "/images/projects/education-campus-learning.jpg",
      alt: isFr
        ? "Campus universitaire contemporain lumineux et espace d'apprentissage"
        : "Bright contemporary educational campus and student learning space",
      label: isFr ? "Portails Éducation" : "Education Portals",
    },
    {
      kind: "aisupport" as const,
      label: isFr ? "Support Client IA" : "AI Customer Support",
    },
  ];

  const { scrollY } = useScroll();
  const rowOneX = useTransform(scrollY, [0, 900], [0, -140]);
  const rowTwoX = useTransform(scrollY, [0, 900], [-120, 40]);
  const centerpieceY = useTransform(scrollY, [0, 600], [0, 32]);

  return (
    <section className="section-light-contrast relative overflow-hidden border-b border-[#E6E4F0] bg-white pt-6 pb-16 sm:pt-10 sm:pb-24">
      <Container size="wide">
        {/* Giant Official Brand Headline (Responsive, Zero Overflow) */}
        <motion.h1
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="text-center font-display text-[clamp(1.85rem,6.2vw,5.75rem)] font-bold uppercase leading-[0.92] tracking-[-0.035em] text-[#111018]"
        >
          STARKVEN TECHNOLOGIES
        </motion.h1>

        {/* 3-Column Centerpiece Stage: Left Bio | Center Crystal Prism | Right Purple Gradient Pill CTA */}
        <div className="relative mt-6 grid items-center gap-8 lg:mt-4 lg:grid-cols-12">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.12 }}
            className="order-2 space-y-3 text-center lg:order-1 lg:col-span-3 lg:text-start"
          >
            <p className="font-mono text-[11px] font-semibold uppercase leading-relaxed tracking-[0.14em] text-[#4A4958]">
              {t("home.heroBio")}
            </p>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6D28D9]">
              {t("home.heroLocation")}
            </p>
          </motion.div>

          <motion.div
            style={prefersReducedMotion ? undefined : { y: centerpieceY }}
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="relative order-1 flex justify-center lg:order-2 lg:col-span-6"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 m-auto h-64 w-64 rounded-full bg-[#7C3AED]/14 blur-3xl sm:h-80 sm:w-80"
            />
            <div className="relative h-[250px] w-[250px] sm:h-[320px] sm:w-[320px] lg:h-[370px] lg:w-[370px]">
              <Image
                src="/images/studio/hero-centerpiece-cutout.png"
                alt="STARKVEN Technologies purple 3D geometric crystal artwork"
                fill
                priority
                sizes="(max-width: 640px) 250px, (max-width: 1024px) 320px, 370px"
                className="object-contain drop-shadow-[0_18px_38px_rgba(109,40,217,0.22)] select-none"
              />
            </div>
          </motion.div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.16 }}
            className="order-3 flex flex-col items-center gap-3 lg:col-span-3 lg:items-end"
          >
            <Button href="/contact" size="lg">
              <span>{t("home.startProject")}</span>
            </Button>
            <Link
              href="/packages"
              className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4A4958] transition-colors hover:text-[#6D28D9]"
            >
              <span>{t("home.viewPackages")}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </motion.div>
        </div>

        {/* 5-Column Capability Strip */}
        <div className="mt-10 grid grid-cols-2 gap-4 border-t border-[#E6E4F0] pt-7 sm:grid-cols-3 lg:grid-cols-5">
          {CAPABILITY_STRIP.map(({ label, icon: Icon }) => (
            <div
              key={label}
              className="flex items-center justify-center gap-2.5 text-[#4A4958]"
            >
              <Icon className="h-4 w-4 shrink-0 text-[#6D28D9]" aria-hidden="true" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em]">
                {label}
              </span>
            </div>
          ))}
        </div>
      </Container>

      {/* Dual-Row Horizontal Showcase Gallery (Unique Industry-Accurate Visuals) */}
      <div className="mt-14 space-y-4 overflow-hidden">
        <motion.div
          style={prefersReducedMotion ? undefined : { x: rowOneX }}
          className="flex w-max gap-4 px-4"
        >
          {GALLERY_ROW_ONE.map((item) => (
            <div
              key={item.label}
              className="group relative aspect-[16/10] w-[260px] shrink-0 overflow-hidden rounded-2xl border border-[#E6E4F0] bg-[#FAF9FE] shadow-[0_8px_24px_rgba(17,16,24,0.05)] sm:w-[340px] lg:w-[400px]"
            >
              {item.kind === "image" ? (
                <>
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 640px) 260px, (max-width: 1024px) 340px, 400px"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111018]/75 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-4 rounded-full bg-white/92 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#111018] backdrop-blur-xs">
                    {item.label}
                  </span>
                </>
              ) : (
                <BusinessIntelligenceMockup />
              )}
            </div>
          ))}
        </motion.div>

        <motion.div
          style={prefersReducedMotion ? undefined : { x: rowTwoX }}
          className="flex w-max gap-4 px-4"
        >
          {GALLERY_ROW_TWO.map((item) => (
            <div
              key={item.label}
              className="group relative aspect-[16/10] w-[260px] shrink-0 overflow-hidden rounded-2xl border border-[#E6E4F0] bg-[#FAF9FE] shadow-[0_8px_24px_rgba(17,16,24,0.05)] sm:w-[340px] lg:w-[400px]"
            >
              {item.kind === "image" ? (
                <>
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 640px) 260px, (max-width: 1024px) 340px, 400px"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111018]/75 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-4 rounded-full bg-white/92 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#111018] backdrop-blur-xs">
                    {item.label}
                  </span>
                </>
              ) : item.kind === "powerbi" ? (
                <PowerBIMockup />
              ) : (
                <AISupportMockup />
              )}
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
