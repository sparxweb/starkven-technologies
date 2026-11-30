"use client";

import { useState } from "react";
import { ArrowUpRight, Calculator } from "lucide-react";
import { AGENCY_PACKAGES } from "@/config/packages";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

function formatInr(amount: number): string {
  return `₹${Math.max(0, Math.round(amount)).toLocaleString("en-IN")}`;
}

export function PackageEstimator() {
  const [selectedId, setSelectedId] = useState<string>("starkven-growth");
  const [includeAdTest, setIncludeAdTest] = useState<boolean>(true);
  const [dailyAdBudget, setDailyAdBudget] = useState<number>(300);
  const [adDays, setAdDays] = useState<number>(7);
  const [domainEstimate, setDomainEstimate] = useState<number>(0);
  const [hostingEstimate, setHostingEstimate] = useState<number>(0);
  const [extraAutomationEstimate, setExtraAutomationEstimate] = useState<number>(0);

  const selectedPkg =
    AGENCY_PACKAGES.find((p) => p.id === selectedId) ?? AGENCY_PACKAGES[1];

  const customerPaidAds = includeAdTest
    ? Math.max(0, dailyAdBudget) * Math.max(0, adDays)
    : 0;
  const thirdPartyRecurring = Math.max(0, hostingEstimate) + Math.max(0, extraAutomationEstimate);
  const thirdPartyTotal = Math.max(0, domainEstimate) + thirdPartyRecurring;
  const agencyFirstMonth = selectedPkg.setupFeeInr + selectedPkg.monthlyFeeInr;
  const totalFirstMonthEstimate = agencyFirstMonth + thirdPartyTotal;
  const recurringMonthlyEstimate = selectedPkg.monthlyFeeInr + thirdPartyRecurring;

  const quoteHref = `/contact?package=${encodeURIComponent(selectedPkg.id)}&estimate=${totalFirstMonthEstimate}`;

  return (
    <div className="mt-14 rounded-xl border border-border bg-surface p-6 sm:p-8 lg:p-10">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 md:flex-row md:items-end">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-accent">
            <Calculator className="h-4 w-4" aria-hidden="true" />
            <span>Interactive Package Cost Estimator</span>
          </div>
          <h3 className="mt-2 font-display text-2xl font-bold text-text-primary">
            Calculate Your First-Month &amp; Recurring Estimate
          </h3>
        </div>
        <span className="rounded border border-border bg-bg px-3 py-1 font-mono text-[11px] font-semibold text-text-secondary">
          Estimate Only — Confirmed in Written Quotation
        </span>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        {/* Left Controls */}
        <div className="space-y-6 lg:col-span-7">
          <div>
            <p className="mb-2.5 text-sm font-semibold text-text-primary">
              1. Select Package
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              {AGENCY_PACKAGES.map((pkg) => {
                const active = pkg.id === selectedPkg.id;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => setSelectedId(pkg.id)}
                    aria-pressed={active}
                    className={cn(
                      "rounded-lg border p-4 text-left transition-all cursor-pointer",
                      active
                        ? "border-accent bg-accent-soft/60"
                        : "border-border bg-bg hover:border-border-strong"
                    )}
                  >
                    <p className="font-mono text-[10px] font-semibold text-accent">
                      {pkg.code}
                    </p>
                    <p className="mt-1 font-display text-sm font-bold text-text-primary">
                      {pkg.name}
                    </p>
                    <p className="mt-1.5 text-xs text-text-secondary">
                      {pkg.setupFeeLabel} setup + {pkg.monthlyFeeLabel}/mo
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-lg border border-border bg-bg p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-text-primary">
                  2. Optional Instagram Advertising Budget (Paid Directly to Meta)
                </p>
                <p className="text-xs text-text-muted">
                  Suggested starting test: ₹300/day for 7 days (not a universal Meta
                  minimum or promise of leads).
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-text-primary cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeAdTest}
                  onChange={(e) => setIncludeAdTest(e.target.checked)}
                  className="h-4 w-4 accent-[#F04432]"
                />
                <span>Include Ad Test</span>
              </label>
            </div>

            {includeAdTest ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="est-ad-daily"
                    className="block text-xs font-medium text-text-secondary"
                  >
                    Daily Ad Budget (₹ / day)
                  </label>
                  <input
                    id="est-ad-daily"
                    type="number"
                    min={0}
                    step={50}
                    value={dailyAdBudget}
                    onChange={(e) => setDailyAdBudget(Number(e.target.value) || 0)}
                    className="mt-1.5 w-full rounded-md border border-border-strong bg-surface px-3 py-2 text-sm text-text-primary"
                  />
                </div>
                <div>
                  <label
                    htmlFor="est-ad-days"
                    className="block text-xs font-medium text-text-secondary"
                  >
                    Campaign Days
                  </label>
                  <input
                    id="est-ad-days"
                    type="number"
                    min={0}
                    max={31}
                    value={adDays}
                    onChange={(e) => setAdDays(Number(e.target.value) || 0)}
                    className="mt-1.5 w-full rounded-md border border-border-strong bg-surface px-3 py-2 text-sm text-text-primary"
                  />
                </div>
              </div>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="est-domain"
                className="block text-xs font-medium text-text-secondary"
              >
                Domain Estimate (₹, one-time)
              </label>
              <input
                id="est-domain"
                type="number"
                min={0}
                value={domainEstimate}
                onChange={(e) => setDomainEstimate(Number(e.target.value) || 0)}
                className="mt-1.5 w-full rounded-md border border-border-strong bg-bg px-3 py-2 text-sm text-text-primary"
              />
            </div>
            <div>
              <label
                htmlFor="est-hosting"
                className="block text-xs font-medium text-text-secondary"
              >
                Hosting Estimate (₹/mo)
              </label>
              <input
                id="est-hosting"
                type="number"
                min={0}
                value={hostingEstimate}
                onChange={(e) => setHostingEstimate(Number(e.target.value) || 0)}
                className="mt-1.5 w-full rounded-md border border-border-strong bg-bg px-3 py-2 text-sm text-text-primary"
              />
            </div>
            <div>
              <label
                htmlFor="est-automation"
                className="block text-xs font-medium text-text-secondary"
              >
                Automation / API Extras (₹/mo)
              </label>
              <input
                id="est-automation"
                type="number"
                min={0}
                value={extraAutomationEstimate}
                onChange={(e) => setExtraAutomationEstimate(Number(e.target.value) || 0)}
                className="mt-1.5 w-full rounded-md border border-border-strong bg-bg px-3 py-2 text-sm text-text-primary"
              />
            </div>
          </div>
        </div>

        {/* Right Breakdown Summary */}
        <div className="flex flex-col justify-between rounded-xl border border-[#2A2A2A] bg-[#171717] p-6 text-[#F4F2EE] sm:p-8 lg:col-span-5">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#F04432]">
              Estimate Breakdown · {selectedPkg.name}
            </p>

            <dl className="mt-6 space-y-3.5 text-sm">
              <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-3">
                <dt className="text-[#D4D1CB]">One-time Setup Fee</dt>
                <dd className="font-mono font-semibold">{selectedPkg.setupFeeLabel}</dd>
              </div>
              <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-3">
                <dt className="text-[#D4D1CB]">Monthly Service Fee</dt>
                <dd className="font-mono font-semibold">{selectedPkg.monthlyFeeLabel}</dd>
              </div>
              <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-3">
                <dt className="text-[#D4D1CB]">Third-Party Extras (Domain/Host/API)</dt>
                <dd className="font-mono font-semibold">{formatInr(thirdPartyTotal)}</dd>
              </div>
              <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-3">
                <dt className="text-[#D4D1CB]">
                  Recurring Monthly Estimate (Service + Extras)
                </dt>
                <dd className="font-mono font-semibold text-[#F4F2EE]">
                  {formatInr(recurringMonthlyEstimate)}/mo
                </dd>
              </div>
            </dl>

            <div className="mt-5 rounded-lg border border-[#2A2A2A] bg-[#111111] p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#9A958E]">
                First-Month Estimated Cost (Setup + Monthly + Extras)
              </p>
              <p className="mt-1 font-display text-3xl font-bold text-[#F4F2EE]">
                {formatInr(totalFirstMonthEstimate)}
              </p>
            </div>

            <div className="mt-3 rounded-lg border border-[#F04432]/35 bg-[#2D1815]/50 p-3.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#D4D1CB]">
                  Customer-Paid Meta Ad Budget (Separate)
                </span>
                <span className="font-mono font-bold text-[#F04432]">
                  {formatInr(customerPaidAds)}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-[#9A958E]">
                Paid directly to Meta by client — not included in STARKVEN agency
                revenue.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-2.5">
            <Button href={quoteHref} size="lg" className="w-full justify-center">
              <span>Request a Quote</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <p className="text-center text-[11px] text-[#9A958E]">
              All amounts are estimates until confirmed in a written quotation. Applicable
              taxes extra.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
