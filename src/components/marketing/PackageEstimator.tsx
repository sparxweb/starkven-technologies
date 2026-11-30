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
  const thirdPartyExpenses =
    Math.max(0, domainEstimate) +
    Math.max(0, hostingEstimate) +
    Math.max(0, extraAutomationEstimate);
  const agencyFirstMonth = selectedPkg.setupFeeInr + selectedPkg.monthlyFeeInr;
  const totalFirstMonthEstimate =
    agencyFirstMonth + customerPaidAds + thirdPartyExpenses;

  const quoteHref = `/contact?package=${encodeURIComponent(selectedPkg.id)}&estimate=${totalFirstMonthEstimate}`;

  return (
    <div className="mt-14 rounded-2xl border border-border bg-surface p-6 sm:p-8 lg:p-10">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 md:flex-row md:items-end">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-accent">
            <Calculator className="h-4 w-4" aria-hidden="true" />
            <span>Interactive Package Estimator</span>
          </div>
          <h3 className="mt-2 font-sora text-2xl font-bold text-text-primary">
            Estimate Your First-Month &amp; Recurring Investment
          </h3>
        </div>
        <span className="rounded-full bg-accent-soft px-3 py-1 font-mono text-[11px] font-semibold text-accent">
          Estimate Only — Not a Final Invoice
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
                      "rounded-xl border p-4 text-left transition-all cursor-pointer",
                      active
                        ? "border-accent bg-accent-soft/60 shadow-xs"
                        : "border-border bg-bg hover:border-border-strong"
                    )}
                  >
                    <p className="font-mono text-[10px] font-semibold text-accent">
                      {pkg.code}
                    </p>
                    <p className="mt-1 font-heading text-sm font-bold text-text-primary">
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

          <div className="rounded-xl border border-border bg-bg p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-text-primary">
                  2. Optional Instagram Advertising Budget (Paid to Meta)
                </p>
                <p className="text-xs text-text-muted">
                  Suggested initial test: ₹300/day for 7 days (not a guaranteed platform minimum).
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-text-primary cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeAdTest}
                  onChange={(e) => setIncludeAdTest(e.target.checked)}
                  className="h-4 w-4 accent-[#7357FF]"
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
                    Daily Budget (₹ / day)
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
                Domain Estimate (₹, optional)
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
                Hosting Estimate (₹/mo, optional)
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
                Extra Automation / API (₹, optional)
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
        <div className="flex flex-col justify-between rounded-2xl border border-border bg-[#111116] p-6 text-[#F6F5F1] sm:p-8 lg:col-span-5">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#C8F542]">
              Estimate Breakdown · {selectedPkg.name}
            </p>

            <dl className="mt-6 space-y-4 text-sm">
              <div className="flex items-center justify-between border-b border-[#2A2A35] pb-3">
                <dt className="text-[#C8C8D2]">One-time Setup Fee</dt>
                <dd className="font-mono font-semibold">{selectedPkg.setupFeeLabel}</dd>
              </div>
              <div className="flex items-center justify-between border-b border-[#2A2A35] pb-3">
                <dt className="text-[#C8C8D2]">B. Recurring Monthly Service Cost</dt>
                <dd className="font-mono font-semibold text-[#C8F542]">
                  {selectedPkg.monthlyFeeLabel} / mo
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-[#2A2A35] pb-3">
                <dt className="text-[#C8C8D2]">C. Customer-Paid Ad Budget (Meta)</dt>
                <dd className="font-mono font-semibold">{formatInr(customerPaidAds)}</dd>
              </div>
              <div className="flex items-center justify-between border-b border-[#2A2A35] pb-3">
                <dt className="text-[#C8C8D2]">D. Third-Party Expenses (Domain/Host/API)</dt>
                <dd className="font-mono font-semibold">{formatInr(thirdPartyExpenses)}</dd>
              </div>
            </dl>

            <div className="mt-6 rounded-xl bg-[#1C1C24] p-4">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#85858F]">
                A. First-Month Estimated Total (Before Applicable GST)
              </p>
              <p className="mt-1 font-display text-3xl font-bold text-[#F6F5F1]">
                {formatInr(totalFirstMonthEstimate)}
              </p>
              <p className="mt-1 text-xs text-[#C8C8D2]">
                Agency fees ({formatInr(agencyFirstMonth)}) + Third-party &amp; ad estimates (
                {formatInr(customerPaidAds + thirdPartyExpenses)})
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <Button href={quoteHref} size="lg" className="w-full justify-center">
              <span>Request a Quote</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <p className="text-center text-[11px] text-[#85858F]">
              Domain &amp; API values are user-entered estimates. Final scope is confirmed
              in a written proposal.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
