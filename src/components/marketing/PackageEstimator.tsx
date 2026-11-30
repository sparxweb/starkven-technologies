"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calculator,
  Check,
  RotateCcw,
} from "lucide-react";
import {
  AGENCY_PACKAGES,
  OPTIONAL_ESTIMATOR_EXTRAS,
} from "@/config/packages";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

type EstimatorStep = 1 | 2 | 3 | 4;

const STEP_LABELS: { step: EstimatorStep; title: string }[] = [
  { step: 1, title: "Package" },
  { step: 2, title: "Requirements" },
  { step: 3, title: "Ad Budget" },
  { step: 4, title: "Summary" },
];

function formatInr(amount: number): string {
  return `₹${Math.max(0, Math.round(amount)).toLocaleString("en-IN")}`;
}

export function PackageEstimator() {
  const [step, setStep] = useState<EstimatorStep>(1);
  const [selectedId, setSelectedId] = useState<string>("starkven-growth");
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
  const [additionalNotes, setAdditionalNotes] = useState<string>("");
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
  const unpricedItems = OPTIONAL_ESTIMATOR_EXTRAS.filter((extra) =>
    selectedExtras.includes(extra.id)
  );

  function toggleExtra(extraId: string) {
    setSelectedExtras((prev) =>
      prev.includes(extraId)
        ? prev.filter((id) => id !== extraId)
        : [...prev, extraId]
    );
  }

  function handleReset() {
    setStep(1);
    setSelectedId("starkven-growth");
    setSelectedExtras([]);
    setAdditionalNotes("");
    setIncludeAdTest(true);
    setDailyAdBudget(300);
    setAdDays(7);
    setDomainEstimate(0);
    setHostingEstimate(0);
    setExtraAutomationEstimate(0);
  }

  return (
    <div
      id="package-estimator"
      className="mt-14 rounded-3xl border border-[#E6E4F0] bg-white p-6 shadow-[0_12px_36px_rgba(17,16,24,0.05)] sm:p-8 lg:p-10"
    >
      {/* Header + Reset */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E6E4F0] pb-6 md:flex-row md:items-end">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
            <Calculator className="h-4 w-4" aria-hidden="true" />
            <span>Interactive Package Cost Estimator</span>
          </div>
          <h3 className="mt-2 font-display text-2xl font-bold uppercase text-[#111018]">
            Configure Your Package &amp; Scope
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded-full border border-[#D1CCE6] bg-[#FAF9FE] px-3.5 py-1.5 font-mono text-[11px] font-semibold text-[#4A4958]">
            Estimate Only — Confirmed in Written Quotation
          </span>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D1CCE6] bg-white px-3.5 py-1.5 font-mono text-[11px] font-semibold text-[#111018] transition-colors hover:border-[#6D28D9] hover:text-[#6D28D9] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Stepper Bar */}
      <nav aria-label="Estimator steps" className="mt-6">
        <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {STEP_LABELS.map((item) => {
            const active = step === item.step;
            const completed = step > item.step;
            return (
              <li key={item.step}>
                <button
                  type="button"
                  onClick={() => setStep(item.step)}
                  aria-current={active ? "step" : undefined}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer",
                    active
                      ? "border-[#6D28D9] bg-[#F4F0FF] text-[#111018]"
                      : completed
                        ? "border-[#D1CCE6] bg-white text-[#6D28D9]"
                        : "border-[#E6E4F0] bg-[#FAF9FE] text-[#717082] hover:border-[#D1CCE6]"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold",
                      active
                        ? "bg-[#6D28D9] text-white"
                        : completed
                          ? "bg-[#EDE7FF] text-[#6D28D9]"
                          : "bg-white text-[#717082] border border-[#E6E4F0]"
                    )}
                  >
                    {item.step}
                  </span>
                  <span className="font-display text-xs font-bold uppercase tracking-wide">
                    {item.title}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        {/* Left Interactive Multi-Step Panel */}
        <div className="flex flex-col justify-between space-y-6 lg:col-span-7">
          {step === 1 ? (
            <div className="space-y-4">
              <div>
                <p className="font-display text-base font-bold text-[#111018]">
                  Step 1 — Select a Package
                </p>
                <p className="mt-1 text-xs text-[#4A4958]">
                  All three packages include 30 social posts and 10 edited reels per
                  month.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {AGENCY_PACKAGES.map((pkg) => {
                  const active = pkg.id === selectedPkg.id;
                  const highlights = [
                    "30 posts + 10 reels / mo",
                    pkg.includedBlocks[2]?.items[0] ?? "",
                    pkg.automationExecutionLimit
                      ? `Up to ${pkg.automationExecutionLimit} automation runs/mo`
                      : "Instagram & YT Shorts organic",
                  ];

                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => setSelectedId(pkg.id)}
                      aria-pressed={active}
                      className={cn(
                        "flex flex-col justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer",
                        active
                          ? "border-2 border-[#6D28D9] bg-[#F4F0FF] shadow-[0_10px_24px_rgba(109,40,217,0.12)]"
                          : "border-[#E6E4F0] bg-[#FAF9FE] hover:border-[#D1CCE6]"
                      )}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] font-bold text-[#6D28D9]">
                            {pkg.code}
                          </span>
                          {pkg.recommended ? (
                            <span className="rounded-full bg-[#6D28D9] px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-white">
                              Popular
                            </span>
                          ) : null}
                        </div>

                        <p className="mt-2 font-display text-base font-bold text-[#111018]">
                          {pkg.name}
                        </p>

                        <div className="mt-3 space-y-0.5 border-y border-[#E6E4F0] py-2.5 text-xs">
                          <p className="text-[#4A4958]">
                            Setup:{" "}
                            <strong className="text-[#111018]">
                              {pkg.setupFeeLabel}
                            </strong>
                          </p>
                          <p className="text-[#4A4958]">
                            Monthly:{" "}
                            <strong className="text-[#6D28D9]">
                              {pkg.monthlyFeeLabel}/mo
                            </strong>
                          </p>
                        </div>

                        <ul className="mt-3 space-y-1.5">
                          {highlights.map((h) => (
                            <li
                              key={h}
                              className="flex items-start gap-1.5 text-[11px] text-[#4A4958]"
                            >
                              <Check
                                className="mt-0.5 h-3 w-3 shrink-0 text-[#6D28D9]"
                                aria-hidden="true"
                              />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-4 pt-2">
                        <span
                          className={cn(
                            "inline-flex w-full items-center justify-center rounded-full py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider",
                            active
                              ? "bg-[#6D28D9] text-white"
                              : "border border-[#D1CCE6] bg-white text-[#4A4958]"
                          )}
                        >
                          {active ? "Selected" : "Select Package"}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-5">
              <div>
                <p className="font-display text-base font-bold text-[#111018]">
                  Step 2 — Additional Requirements
                </p>
                <p className="mt-1 text-xs text-[#4A4958]">
                  Options without fixed approved pricing are marked{" "}
                  <strong>&ldquo;Requires quotation&rdquo;</strong> and kept separate
                  from package totals.
                </p>
              </div>

              <div className="space-y-2.5">
                {OPTIONAL_ESTIMATOR_EXTRAS.map((extra) => {
                  const checked = selectedExtras.includes(extra.id);
                  return (
                    <label
                      key={extra.id}
                      className={cn(
                        "flex items-start justify-between gap-4 rounded-2xl border p-4 transition-colors cursor-pointer",
                        checked
                          ? "border-[#6D28D9] bg-[#F4F0FF]"
                          : "border-[#E6E4F0] bg-[#FAF9FE] hover:border-[#D1CCE6]"
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleExtra(extra.id)}
                          className="mt-1 h-4 w-4 accent-[#6D28D9]"
                        />
                        <div>
                          <p className="text-sm font-semibold text-[#111018]">
                            {extra.label}
                          </p>
                          <p className="mt-0.5 text-xs text-[#4A4958]">
                            {extra.description}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full border border-[#D1CCE6] bg-white px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#6D28D9]">
                        Requires quotation
                      </span>
                    </label>
                  );
                })}
              </div>

              <div>
                <label
                  htmlFor="estimator-notes"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#717082]"
                >
                  Additional Requirement Notes (Optional)
                </label>
                <textarea
                  id="estimator-notes"
                  rows={3}
                  maxLength={500}
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                  placeholder="Describe extra pages, custom workflows, Power BI data sources, or domain needs..."
                  className="mt-2 w-full rounded-xl border border-[#D1CCE6] bg-[#FAF9FE] p-3 text-sm text-[#111018] placeholder:text-[#717082] focus:border-[#6D28D9] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="space-y-5">
              <div>
                <p className="font-display text-base font-bold text-[#111018]">
                  Step 3 — Customer-Paid Advertising &amp; Third-Party Budget
                </p>
                <p className="mt-1 text-xs text-[#4A4958]">
                  Meta ad spend is paid directly by you through your own ad account—it is
                  not included in STARKVEN&apos;s package fee or agency revenue.
                </p>
              </div>

              <div className="rounded-2xl border border-[#E6E4F0] bg-[#FAF9FE] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[#111018]">
                      Estimated Instagram Ad Budget
                    </p>
                    <p className="text-xs text-[#717082]">
                      Suggested starting test: ₹300/day for 7 days (supports ₹0).
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#111018] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeAdTest}
                      onChange={(e) => setIncludeAdTest(e.target.checked)}
                      className="h-4 w-4 accent-[#6D28D9]"
                    />
                    <span>Include Ad Estimate</span>
                  </label>
                </div>

                {includeAdTest ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="est-ad-daily"
                        className="block text-xs font-medium text-[#4A4958]"
                      >
                        Daily Ad Budget (₹ / day)
                      </label>
                      <input
                        id="est-ad-daily"
                        type="number"
                        min={0}
                        step={50}
                        value={dailyAdBudget}
                        onChange={(e) =>
                          setDailyAdBudget(Math.max(0, Number(e.target.value) || 0))
                        }
                        className="mt-1.5 w-full rounded-xl border border-[#D1CCE6] bg-white px-3 py-2 text-sm text-[#111018] focus:border-[#6D28D9] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="est-ad-days"
                        className="block text-xs font-medium text-[#4A4958]"
                      >
                        Campaign Days
                      </label>
                      <input
                        id="est-ad-days"
                        type="number"
                        min={0}
                        max={31}
                        value={adDays}
                        onChange={(e) =>
                          setAdDays(
                            Math.min(31, Math.max(0, Number(e.target.value) || 0))
                          )
                        }
                        className="mt-1.5 w-full rounded-xl border border-[#D1CCE6] bg-white px-3 py-2 text-sm text-[#111018] focus:border-[#6D28D9] focus:outline-none"
                      />
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="est-domain"
                    className="block text-xs font-medium text-[#4A4958]"
                  >
                    Known Domain Est. (₹)
                  </label>
                  <input
                    id="est-domain"
                    type="number"
                    min={0}
                    value={domainEstimate}
                    onChange={(e) =>
                      setDomainEstimate(Math.max(0, Number(e.target.value) || 0))
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#D1CCE6] bg-[#FAF9FE] px-3 py-2 text-sm text-[#111018] focus:border-[#6D28D9] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="est-hosting"
                    className="block text-xs font-medium text-[#4A4958]"
                  >
                    Hosting Est. (₹/mo)
                  </label>
                  <input
                    id="est-hosting"
                    type="number"
                    min={0}
                    value={hostingEstimate}
                    onChange={(e) =>
                      setHostingEstimate(Math.max(0, Number(e.target.value) || 0))
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#D1CCE6] bg-[#FAF9FE] px-3 py-2 text-sm text-[#111018] focus:border-[#6D28D9] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="est-automation"
                    className="block text-xs font-medium text-[#4A4958]"
                  >
                    API Extras (₹/mo)
                  </label>
                  <input
                    id="est-automation"
                    type="number"
                    min={0}
                    value={extraAutomationEstimate}
                    onChange={(e) =>
                      setExtraAutomationEstimate(
                        Math.max(0, Number(e.target.value) || 0)
                      )
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#D1CCE6] bg-[#FAF9FE] px-3 py-2 text-sm text-[#111018] focus:border-[#6D28D9] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>
          ) : null}

          {step === 4 ? (
            <div className="space-y-4 rounded-2xl border border-[#E6E4F0] bg-[#FAF9FE] p-6">
              <p className="font-display text-base font-bold text-[#111018]">
                Step 4 — Review Your Selections
              </p>
              <dl className="space-y-2.5 text-sm">
                <div className="flex justify-between border-b border-[#E6E4F0] pb-2">
                  <dt className="text-[#4A4958]">Selected Package</dt>
                  <dd className="font-bold text-[#111018]">{selectedPkg.name}</dd>
                </div>
                <div className="flex justify-between border-b border-[#E6E4F0] pb-2">
                  <dt className="text-[#4A4958]">Setup + Monthly</dt>
                  <dd className="font-mono font-semibold text-[#6D28D9]">
                    {selectedPkg.setupFeeLabel} + {selectedPkg.monthlyFeeLabel}/mo
                  </dd>
                </div>
                <div className="flex justify-between border-b border-[#E6E4F0] pb-2">
                  <dt className="text-[#4A4958]">Customer Ad Budget</dt>
                  <dd className="font-mono font-semibold text-[#111018]">
                    {formatInr(customerPaidAds)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#4A4958]">Items Requiring Quotation</dt>
                  <dd className="text-right text-xs font-semibold text-[#6D28D9]">
                    {unpricedItems.length > 0
                      ? unpricedItems.map((i) => i.label).join(", ")
                      : "None selected"}
                  </dd>
                </div>
              </dl>
              {additionalNotes.trim() ? (
                <div className="rounded-xl border border-[#E6E4F0] bg-white p-3 text-xs text-[#4A4958]">
                  <strong className="text-[#111018]">Notes: </strong>
                  {additionalNotes}
                </div>
              ) : null}
            </div>
          ) : null}

          {/* Back & Continue Controls */}
          <div className="flex items-center justify-between border-t border-[#E6E4F0] pt-5">
            <Button
              type="button"
              variant="outline"
              size="md"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1) as EstimatorStep)}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back</span>
            </Button>

            {step < 4 ? (
              <Button
                type="button"
                size="md"
                onClick={() => setStep((s) => Math.min(4, s + 1) as EstimatorStep)}
              >
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : (
              <Button href="/contact" size="md">
                <span>Request a Project Quotation</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>

        {/* Bright Purple Light Summary Panel (Dark #0A0A0C Panel Removed) */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#D1CCE6] bg-[#F4F0FF] p-6 text-[#111018] sm:p-8 lg:col-span-5">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#6D28D9]">
              Selected Summary · {selectedPkg.name}
            </p>

            <dl className="mt-6 space-y-3.5 text-sm">
              <div className="flex items-center justify-between border-b border-[#D1CCE6] pb-3">
                <dt className="text-[#4A4958]">One-time Setup Fee</dt>
                <dd className="font-mono font-bold text-[#111018]">
                  {selectedPkg.setupFeeLabel}
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-[#D1CCE6] pb-3">
                <dt className="text-[#4A4958]">Monthly Package Fee</dt>
                <dd className="font-mono font-bold text-[#6D28D9]">
                  {selectedPkg.monthlyFeeLabel}/mo
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-[#D1CCE6] pb-3">
                <dt className="text-[#4A4958]">Customer-Paid Meta Ad Budget</dt>
                <dd className="font-mono font-semibold text-[#111018]">
                  {formatInr(customerPaidAds)}
                </dd>
              </div>
              <div className="flex items-center justify-between border-b border-[#D1CCE6] pb-3">
                <dt className="text-[#4A4958]">Known Third-Party Extras</dt>
                <dd className="font-mono font-semibold text-[#111018]">
                  {formatInr(domainEstimate + hostingEstimate + extraAutomationEstimate)}
                </dd>
              </div>
            </dl>

            <div className="mt-5 rounded-xl border border-[#D1CCE6] bg-white p-4">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#717082]">
                Items Marked &ldquo;Requires Quotation&rdquo;
              </p>
              {unpricedItems.length > 0 ? (
                <ul className="mt-2 space-y-1 text-xs font-medium text-[#111018]">
                  {unpricedItems.map((item) => (
                    <li key={item.id}>• {item.label}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1.5 text-xs text-[#4A4958]">
                  No unpriced extras selected.
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 space-y-2.5">
            <Button href="/contact" size="lg" className="w-full justify-center">
              <span>Request a Project Quotation</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <p className="text-center text-[11px] text-[#4A4958]">
              Final totals are calculated in Phase 2C-C-C and confirmed in a written
              quotation. Applicable taxes extra.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
