import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Mail, MapPin, ShieldCheck } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Create Your Client Account",
    description:
      "Sign up with your email address and verify your account to unlock your dedicated STARKVEN workspace.",
  },
  {
    step: "02",
    title: "Configure Package & Custom Scope",
    description:
      "Choose STARKVEN Launch, Growth, or Gold, select additional Website, Marketing, AI Automation, or Data & BI capabilities, and set your advertising budget.",
  },
  {
    step: "03",
    title: "STARKVEN Reviews & Confirms Quotation",
    description:
      "Our engineering and growth team reviews your submitted scope, confirms any custom quotation items, and initiates project onboarding.",
  },
] as const;

export function ContactSection() {
  return (
    <section id="contact" className="scroll-mt-20 bg-white py-24 sm:py-32">
      <Container size="wide">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Left Column: Direct Contact & Location */}
          <div className="space-y-8 lg:col-span-5">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#6D28D9]">
                Contact STARKVEN
              </p>
              <h2 className="text-chapter-title mt-3 uppercase text-[#111018]">
                Let&apos;s Get in Touch
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#4A4958] sm:text-base">
                Ready to build your digital presence, scale performance marketing,
                or deploy AI business automation? Reach us directly by email or
                configure your project inside the STARKVEN Client Portal.
              </p>
            </div>

            <div className="space-y-4">
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="flex items-start gap-4 rounded-2xl border border-[#E6E4F0] bg-[#FAF9FE] p-5 transition-colors hover:border-[#6D28D9]"
              >
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4F0FF] text-[#6D28D9]">
                  <Mail className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#6D28D9]">
                    Official Email
                  </p>
                  <p className="mt-1 text-base font-semibold text-[#111018] break-all">
                    {SITE_CONFIG.email}
                  </p>
                  <p className="mt-1 text-xs text-[#4A4958]">
                    For general enquiries, partnerships, and enterprise consultations.
                  </p>
                </div>
              </a>

              <div className="flex items-start gap-4 rounded-2xl border border-[#E6E4F0] bg-[#FAF9FE] p-5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4F0FF] text-[#6D28D9]">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#6D28D9]">
                    Location
                  </p>
                  <p className="mt-1 text-base font-semibold text-[#111018]">
                    {SITE_CONFIG.location}
                  </p>
                  <p className="mt-1 text-xs text-[#4A4958]">
                    Remote-first delivery across India and international markets.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/packages"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D1CCE6] bg-white px-4 py-2 text-xs font-semibold text-[#111018] transition-colors hover:border-[#6D28D9] hover:text-[#6D28D9]"
              >
                <span>Compare Packages</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/services"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D1CCE6] bg-white px-4 py-2 text-xs font-semibold text-[#111018] transition-colors hover:border-[#6D28D9] hover:text-[#6D28D9]"
              >
                <span>Explore Services</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right Column: How STARKVEN Works & Portal CTAs */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#E6E4F0] bg-[#FAF9FE] p-6 sm:p-10">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E4F0] pb-5">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F0FF] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#6D28D9]">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Customer Onboarding Flow</span>
                  </span>
                  <h3 className="mt-3 font-display text-2xl font-bold text-[#111018]">
                    How STARKVEN Works With Customers
                  </h3>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                {WORKFLOW_STEPS.map((item) => (
                  <div
                    key={item.step}
                    className="flex gap-4 rounded-xl border border-[#E6E4F0] bg-white p-5"
                  >
                    <span className="font-mono text-xs font-bold text-[#6D28D9] pt-0.5">
                      {item.step}
                    </span>
                    <div>
                      <h4 className="font-display text-base font-semibold text-[#111018]">
                        {item.title}
                      </h4>
                      <p className="mt-1 text-sm leading-relaxed text-[#4A4958]">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-7 rounded-xl border border-[#6D28D9]/20 bg-[#F4F0FF] p-5">
                <div className="flex items-start gap-2.5 text-xs text-[#4A4958]">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#6D28D9]"
                    aria-hidden="true"
                  />
                  <span>
                    Detailed package configuration, custom feature selection, and formal
                    project submission take place inside your authenticated{" "}
                    <strong className="text-[#111018]">STARKVEN Customer Portal</strong>.
                  </span>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <Button href="/signup?next=/portal/request-project" size="md">
                    <span>Create Account</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    href="/login?next=/portal/request-project"
                    variant="outline"
                    size="md"
                  >
                    <span>Login to Portal</span>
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
