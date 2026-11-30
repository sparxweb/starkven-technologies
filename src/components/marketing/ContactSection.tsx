"use client";

import { useState } from "react";
import { ArrowUpRight, Mail } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { Container } from "@/components/ui/Container";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

const SERVICE_OPTIONS = [
  "Web & Digital Presence",
  "Digital Marketing & Growth",
  "AI & Business Automation",
  "Data & Business Intelligence",
  "STARKVEN Launch / Growth / Gold Package",
] as const;

export function ContactSection() {
  const [selectedService, setSelectedService] = useState<string>(SERVICE_OPTIONS[0]);
  const [name, setName] = useState("");
  const [business, setBusiness] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [budget, setBudget] = useState("");
  const [message, setMessage] = useState("");

  const mailtoSubject = encodeURIComponent(
    `Project Enquiry (${selectedService}) — ${SITE_CONFIG.name}`
  );
  const mailtoBody = encodeURIComponent(
    [
      `Name: ${name || "(Not provided)"}`,
      `Business: ${business || "(Not provided)"}`,
      `Email: ${email || "(Not provided)"}`,
      `Phone: ${phone || "(Not provided)"}`,
      `Required Service: ${selectedService}`,
      `Budget Range: ${budget || "(Not provided)"}`,
      "",
      "Message:",
      message || "(Write your requirements here)",
    ].join("\n")
  );

  return (
    <section
      id="contact"
      className="scroll-mt-20 bg-surface py-20 sm:py-28 lg:py-32"
    >
      <Container size="wide">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent">
                Start a Project
              </p>
              <h2 className="text-hero-display mt-4 text-text-primary">
                Ready to build a stronger digital foundation?
              </h2>
              <p className="mt-6 max-w-[46ch] text-base leading-relaxed text-text-secondary sm:text-lg">
                Tell us about your business, selected package, or automation goals.
                We will review your brief and follow up with clear next steps.
              </p>
            </div>

            <div className="mt-10 space-y-4 border-t border-border pt-7">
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
              <div className="rounded-xl border border-border bg-bg p-4 text-xs leading-relaxed text-text-secondary">
                <strong className="text-text-primary">Honest Status:</strong> Database
                enquiry persistence and automated lead workflows connect in Phase 3
                (Supabase). In Phase 1, this form prepares a direct email draft to our
                team without faking server submission.
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-border bg-bg p-6 sm:p-8 lg:p-10">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
                <h3 className="font-sora text-lg font-bold text-text-primary">
                  Project Enquiry Form
                </h3>
                <span className="rounded bg-accent-soft px-2.5 py-1 font-mono text-[11px] font-semibold text-accent">
                  DB Persistence: Phase 3
                </span>
              </div>

              <div className="mt-6 space-y-4">
                <div>
                  <p className="mb-2 text-sm font-medium text-text-primary">
                    Required Service / Package
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SERVICE_OPTIONS.map((service) => {
                      const active = selectedService === service;
                      return (
                        <button
                          key={service}
                          type="button"
                          onClick={() => setSelectedService(service)}
                          aria-pressed={active}
                          className={cn(
                            "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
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
                    label="Business Name"
                    name="business"
                    placeholder="Company or brand"
                    value={business}
                    onChange={(e) => setBusiness(e.target.value)}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Email Address"
                    name="email"
                    type="email"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <Input
                    label="Phone / WhatsApp"
                    name="phone"
                    type="tel"
                    placeholder="+91 ..."
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>

                <Input
                  label="Estimated Budget Range"
                  name="budget"
                  placeholder="e.g. ₹10,000 – ₹25,000 or Monthly Package"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                />

                <Textarea
                  label="Message / Project Details"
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
                    <span>Open Pre-Filled Email Enquiry</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
