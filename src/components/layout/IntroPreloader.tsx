"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { SITE_CONFIG } from "@/config/site";

const emptySubscribe = () => () => { };

export function IntroPreloader() {
  const prefersReducedMotion = useReducedMotion();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [dismissed, setDismissed] = useState(false);
  const [shouldShow] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return !window.sessionStorage.getItem("starkven-intro-seen");
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!mounted || !shouldShow || prefersReducedMotion) return;
    try {
      window.sessionStorage.setItem("starkven-intro-seen", "1");
    } catch {
      // Ignore storage failures
    }
    const timer = window.setTimeout(() => setDismissed(true), 580);
    return () => window.clearTimeout(timer);
  }, [mounted, shouldShow, prefersReducedMotion]);

  const visible = mounted && shouldShow && !dismissed && !prefersReducedMotion;

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.25, ease: "easeOut" } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FAF9FE] text-[#111018] pointer-events-none"
          aria-hidden="true"
        >
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="flex items-center gap-3"
          >
            <span className="h-3 w-3 rounded-xs bg-[#F04432]" />
            <span className="font-display text-xl font-bold tracking-[0.18em] uppercase">
              {SITE_CONFIG.shortName}
            </span>
          </motion.div>
          <div className="mt-4 h-0.5 w-36 overflow-hidden rounded-full bg-[#2A2A2A]">
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: "0%" }}
              transition={{ duration: 0.48, ease: "easeInOut" }}
              className="h-full w-full bg-[#F04432]"
            />
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
