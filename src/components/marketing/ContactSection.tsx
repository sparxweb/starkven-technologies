"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

const SERVICE_OPTIONS = [
  "Web & Digital Presence",
  "Digital Marketing & Growth",
  "AI & Business Automation",
  "Data & Business Intelligence",
  "STARKVEN Launch / Growth / Gold",
] as const;

export function ContactSection() {
  const [selectedService, setSelectedService] = useState<string>(SERVICE_OPTIONS[0]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const mailtoSubject = encodeURIComponent(
    `Project Enquiry (${selectedService}) — ${SITE_CONFIG.name}`
  );
  const mailtoBody = encodeURIComponent(
    [
      `Name: ${name || "(Not provided)"}`,
      `Phone: ${phone || "(Not provided)"}`,
      `Email: ${email || "(Not provided)"}`,
      `Required Service: ${selectedService}`,
      "",
      "Message:",
      message || "(Write your requirements here)",
    ].join("\n")
  );

  return (
    <section
      id="contact"
      className="section-light-contrast scroll-mt-20 py-24 sm:py-32"
    >
      <Container size="wide">
        {/* Reference 00:15-00:16 Split: Bold Stacked Title + Accent Email | Underline Inputs + Pill SEND */}
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <h2 className="text-chapter-title uppercase text-[#0A0A0C]">
                LET&apos;S GET
                <br />
                IN TOUCH
              </h2>
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="mt-5 inline-block font-display text-lg font-bold text-accent hover:underline sm:text-xl"
              >
                {SITE_CONFIG.email}
              </a>
            </div>

            <div className="mt-10 space-y-3 border-t border-[#D6D6DC] pt-6 text-xs leading-relaxed text-[#3A3A44]">
              <p>{SITE_CONFIG.location}</p>
              <p>
                <strong className="text-[#0A0A0C]">Phase 1 Notice:</strong> Database
                enquiry storage connects in Phase 3 (Supabase). Submitting below opens
                a pre-filled email draft directly to our team.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="space-y-6">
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
                        "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                        active
                          ? "border-accent bg-accent text-white"
                          : "border-[#D6D6DC] bg-white text-[#3A3A44] hover:border-[#0A0A0C]"
                      )}
                    >
                      {service}
                    </button>
                  );
                })}
              </div>

              {/* Minimal Underline Inputs matching Reference 00:15-00:16 */}
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#6E6E78]"
                  >
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    placeholder="Your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-2 w-full border-b border-[#C8C8D0] bg-transparent py-2.5 text-sm text-[#0A0A0C] placeholder:text-[#8E8E98] focus:border-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#6E6E78]"
                  >
                    Phone
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    placeholder="+91 ..."
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-2 w-full border-b border-[#C8C8D0] bg-transparent py-2.5 text-sm text-[#0A0A0C] placeholder:text-[#8E8E98] focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#6E6E78]"
                >
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-2 w-full border-b border-[#C8C8D0] bg-transparent py-2.5 text-sm text-[#0A0A0C] placeholder:text-[#8E8E98] focus:border-accent focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#6E6E78]"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={3}
                  placeholder="Tell us about your website, content, automation, or BI goals..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-2 w-full border-b border-[#C8C8D0] bg-transparent py-2.5 text-sm text-[#0A0A0C] placeholder:text-[#8E8E98] focus:border-accent focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <Button
                  href={`mailto:${SITE_CONFIG.email}?subject=${mailtoSubject}&body=${mailtoBody}`}
                  size="lg"
                  className="w-full justify-center"
                >
                  <span>Send</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
