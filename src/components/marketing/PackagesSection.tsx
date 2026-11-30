"use client";

import { ArrowUpRight, Check, Info } from "lucide-react";
import { ACTIVE_PROMOTIONS, AGENCY_PACKAGES } from "@/config/packages";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

export function PackagesSection() {
  return (
    <section
      id="packages"
      className="scroll-mt-20 border-b border-border bg-surface py-20 sm:py-28 lg:py-32"
    >
      <Container size="wide">
        <div className="flex flex-col justify-between gap-6 border-b border-border pb-10 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              Packages &amp; Pricing
            </p>
            <h2 className="text-chapter-title mt-3 text-text-primary">
              Transparent starting offers with clearly defined scope.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-text-secondary sm:text-base">
            These are configurable initial agency offers—not rigid one-size-fits-all
            contracts. Third-party hosting, domain, and API costs are billed at actuals.
          </p>
        </div>

        {/* Genuine Promotional Offer Banner (renders only when active offers exist) */}
        {ACTIVE_PROMOTIONS.length > 0 ? (
          <div className="mt-8 rounded-xl border border-accent/40 bg-accent-soft p-5">
            {ACTIVE_PROMOTIONS.map((offer) => (
              <div key={offer.id} className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-medium text-text-primary">{offer.title}</p>
                {offer.couponCode ? (
                  <span className="rounded bg-surface px-2.5 py-1 font-mono text-xs font-semibold text-accent">
                    Code: {offer.couponCode}
                  </span>
                ) : null}
              </div>
            ))}
          </div>
        ) : null}

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {AGENCY_PACKAGES.map((pkg) => (
            <article
              key={pkg.id}
              className="flex flex-col justify-between rounded-2xl border border-border bg-bg p-6 sm:p-8"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
                  <span className="font-mono text-xs font-semibold text-accent">
                    {pkg.code}
                  </span>
                  <span className="rounded-full border border-border bg-surface px-3 py-1 text-[11px] font-medium text-text-muted">
                    Starting Price · Configurable Scope
                  </span>
                </div>

                <div className="mt-5 flex flex-wrap items-baseline justify-between gap-4">
                  <h3 className="font-display text-2xl font-bold text-text-primary">
                    {pkg.name}
                  </h3>
                  <p className="font-display text-2xl font-bold text-accent sm:text-3xl">
                    {pkg.priceLabel}
                  </p>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                  {pkg.summary}
                </p>

                <div className="mt-6">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-text-muted">
                    Core Deliverables
                  </p>
                  <ul className="mt-2.5 space-y-2">
                    {pkg.deliverables.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-xs leading-relaxed text-text-primary sm:text-sm"
                      >
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <dl className="mt-6 grid gap-3 rounded-xl border border-border bg-surface p-4 text-xs sm:grid-cols-2">
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                      Duration Estimate
                    </dt>
                    <dd className="mt-0.5 text-text-primary">{pkg.durationEstimate}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                      Revisions
                    </dt>
                    <dd className="mt-0.5 text-text-primary">{pkg.revisions}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                      Support
                    </dt>
                    <dd className="mt-0.5 text-text-primary">{pkg.support}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                      Payment Terms
                    </dt>
                    <dd className="mt-0.5 text-text-primary">{pkg.paymentTerms}</dd>
                  </div>
                  <div className="sm:col-span-2 border-t border-border pt-2.5">
                    <dt className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                      Exclusions &amp; Third-Party Charges
                    </dt>
                    <dd className="mt-0.5 text-text-secondary">
                      {pkg.exclusions}. {pkg.thirdPartyCharges}.
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
                <Button href={`/#contact?package=${pkg.id}`} variant="outline" size="md">
                  <span>Request This Package</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <span className="text-[11px] text-text-muted">{pkg.projectScope}</span>
              </div>
            </article>
          ))}
        </div>

        {/* Custom Quote & Offer Note */}
        <div className="mt-10 flex flex-col items-start justify-between gap-6 rounded-2xl border border-border bg-bg p-7 sm:flex-row sm:items-center sm:p-9">
          <div className="max-w-2xl space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent">
              <Info className="h-4 w-4" aria-hidden="true" />
              <span>Need a Custom Multi-System Scope?</span>
            </div>
            <p className="text-sm leading-relaxed text-text-secondary sm:text-base">
              For custom web applications, CRM portals, multi-channel automation, or
              combined packages, we prepare an itemized proposal after Discovery.
            </p>
          </div>
          <Button href="/#contact" size="lg" className="shrink-0">
            <span>Request Custom Quote</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </Container>
    </section>
  );
}
