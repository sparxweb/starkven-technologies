"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, Mail } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { Container } from "@/components/ui/Container";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const SERVICE_INTERESTS = [
  "Web & Digital Presence",
  "Digital Marketing & Growth",
  "AI & Business Automation",
  "Data & Business Intelligence",
] as const;

export function ContactSection() {
  const scopeRef = useRef<HTMLElement | null>(null);
  const [selectedService, setSelectedService] = useState<string>(SERVICE_INTERESTS[0]);
  const [name, setName] = useState("");
  const [business, setBusiness] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".contact-reveal", {
          y: 24,
          opacity: 0,
          duration: 0.65,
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

  const mailtoSubject = encodeURIComponent(
    `Project Enquiry (${selectedService}) — ${SITE_CONFIG.name}`
  );
  const mailtoBody = encodeURIComponent(
    [
      `Name: ${name || "(Not provided)"}`,
      `Business: ${business || "(Not provided)"}`,
      `Email: ${email || "(Not provided)"}`,
      `Service Interest: ${selectedService}`,
      "",
      "Project Description:",
      message || "(Write your requirements here)",
    ].join("\n")
  );

  return (
    <section
      id="contact"
      ref={scopeRef}
      className="scroll-mt-20 bg-surface py-20 sm:py-28 lg:py-32"
    >
      <Container size="wide">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="contact-reveal font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent">
                Contact
              </p>
              <h2 className="contact-reveal text-hero-display mt-4 text-text-primary">
                Have a project in mind?
                <br />
                <span className="font-editorial-serif italic text-accent">
                  Let&apos;s make it happen.
                </span>
              </h2>
              <p className="contact-reveal mt-6 max-w-[46ch] text-base leading-relaxed text-text-secondary sm:text-lg">
                Tell us what you want to build, improve, or automate. We will review
                your goals and outline a practical path forward.
              </p>
            </div>

            <div className="contact-reveal mt-10 space-y-4 border-t border-border pt-7">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-text-muted">
                  Direct Email
                </p>
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="mt-1.5 inline-flex items-center gap-2 font-heading text-lg font-bold text-text-primary hover:text-accent transition-colors"
                >
                  <Mail className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>{SITE_CONFIG.email}</span>
                </a>
              </div>
              <p className="text-xs leading-relaxed text-text-muted">
                {SITE_CONFIG.location}
              </p>
              <div className="rounded-lg border border-border bg-bg p-4 text-xs leading-relaxed text-text-secondary">
                <strong className="text-text-primary">Next Steps:</strong> Share your
                project brief using the form to compose an email draft directly to our
                team. Direct database submission will be enabled in Phase 2.
              </div>
            </div>
          </div>

          <div className="contact-reveal lg:col-span-7">
            <div className="rounded-2xl border border-border bg-bg p-6 sm:p-8 lg:p-10">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
                <h3 className="font-heading text-lg font-bold text-text-primary">
                  Start a Project Brief
                </h3>
                <span className="rounded bg-accent-soft px-2.5 py-1 font-mono text-[11px] font-medium text-accent">
                  Awaiting Phase 2 Backend API
                </span>
              </div>

              <div className="mt-6 space-y-5">
                <div>
                  <p className="mb-2.5 text-sm font-medium text-text-primary">
                    Service Interest
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SERVICE_INTERESTS.map((service) => {
                      const active = selectedService === service;
                      return (
                        <button
                          key={service}
                          type="button"
                          onClick={() => setSelectedService(service)}
                          aria-pressed={active}
                          className={cn(
                            "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                            active
                              ? "border-accent bg-accent text-accent-foreground"
                              : "border-border bg-surface text-text-secondary hover:border-border-strong hover:text-text-primary"
                          )}
                        >
                          {service}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Your Name"
                    name="name"
                    placeholder="Full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                  <Input
                    label="Business Details"
                    name="business"
                    placeholder="Company / industry (optional)"
                    value={business}
                    onChange={(e) => setBusiness(e.target.value)}
                  />
                </div>

                <Input
                  label="Email Address"
                  name="email"
                  type="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />

                <Textarea
                  label="Project Description"
                  name="message"
                  placeholder="Describe your website, marketing, automation, or BI requirements..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />

                <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <Button
                    href={`mailto:${SITE_CONFIG.email}?subject=${mailtoSubject}&body=${mailtoBody}`}
                    size="lg"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    <span>Open Email Enquiry Draft</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <p className="text-xs text-text-muted">
                    No fake submission—opens your mail client with your brief pre-filled.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
