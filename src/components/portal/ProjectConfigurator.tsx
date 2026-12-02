"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import {
  AD_BUDGET_TIERS,
  AGENCY_PACKAGES,
  calculateProjectEstimate,
  CONFIGURATOR_CATEGORIES,
  CONFIGURATOR_REQUIREMENT_OPTIONS,
} from "@/config/configurator";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

const STEPS = [
  { id: 1, title: "Package Selection" },
  { id: 2, title: "Custom Requirements" },
  { id: 3, title: "Advertising Budget" },
  { id: 4, title: "Project Summary" },
  { id: 5, title: "Submit Request" },
] as const;

interface ProjectConfiguratorProps {
  initialPackageSlug?: string | null;
  defaultBusinessName?: string;
  defaultPhone?: string;
  defaultWebsiteUrl?: string;
}

export function ProjectConfigurator({
  initialPackageSlug = null,
  defaultBusinessName = "",
  defaultPhone = "",
  defaultWebsiteUrl = "",
}: ProjectConfiguratorProps) {
  const router = useRouter();
  const { formatPrice } = usePreferences();
  const formatInr = (amount: number) => formatPrice(amount).display;
  const matchedInitialPkg = initialPackageSlug
    ? AGENCY_PACKAGES.find(
        (p) =>
          p.slug === initialPackageSlug ||
          p.id === initialPackageSlug ||
          p.name.toLowerCase() === initialPackageSlug.toLowerCase()
      ) ?? null
    : AGENCY_PACKAGES[1];

  const [step, setStep] = useState<number>(1);
  const [selectedPackageId, setSelectedPackageId] = useState<string>(
    matchedInitialPkg ? matchedInitialPkg.id : "custom-only"
  );
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [adBudgetInr, setAdBudgetInr] = useState<number>(0);
  const [adBudgetNote, setAdBudgetNote] = useState<string>("");

  const [businessName, setBusinessName] = useState(defaultBusinessName);
  const [phone, setPhone] = useState(defaultPhone);
  const [websiteUrl, setWebsiteUrl] = useState(defaultWebsiteUrl);
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [submittedRequestId, setSubmittedRequestId] = useState<string | null>(null);

  const estimate = useMemo(
    () =>
      calculateProjectEstimate({
        packageId: selectedPackageId === "custom-only" ? null : selectedPackageId,
        requirementKeys: selectedKeys,
        adBudgetInr,
      }),
    [selectedPackageId, selectedKeys, adBudgetInr]
  );

  function toggleRequirement(key: string) {
    setSelectedKeys((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  }

  function handleReset() {
    setStep(1);
    setSelectedPackageId("starkven-growth");
    setSelectedKeys([]);
    setAdBudgetInr(0);
    setAdBudgetNote("");
    setNotes("");
    setErrorMessage("");
    setSubmittedRequestId(null);
  }

  async function submitProjectRequest(status: "draft" | "submitted") {
    setErrorMessage("");

    if (selectedPackageId === "custom-only" && selectedKeys.length === 0) {
      setErrorMessage("Select a base package or at least one custom requirement.");
      return;
    }

    if (status === "submitted" && businessName.trim().length < 2) {
      setErrorMessage("Please enter your business or brand name before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/portal/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId: selectedPackageId,
          requirementKeys: selectedKeys,
          adBudgetInr,
          adBudgetNote,
          businessName,
          phone,
          websiteUrl,
          notes,
          status,
        }),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        message?: string;
        errors?: Record<string, string>;
        request?: { id: string };
      };

      if (!response.ok || !payload.ok) {
        const firstFieldErr = payload.errors
          ? Object.values(payload.errors)[0]
          : undefined;
        setErrorMessage(
          firstFieldErr ||
            payload.message ||
            "Unable to save project request. Please review your details."
        );
        return;
      }

      setSubmittedRequestId(payload.request?.id ?? "saved");
      router.refresh();
    } catch {
      setErrorMessage("Network error while submitting request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedRequestId) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-white p-8 shadow-xs">
        <div className="flex items-center gap-2.5 text-emerald-700">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          <h2 className="font-display text-2xl font-bold text-[#111018]">
            Project Request Saved
          </h2>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-[#4A4958]">
          Your configured scope for <strong>{estimate.packageName}</strong> has been
          recorded in your STARKVEN workspace (Reference:{" "}
          <code className="font-mono text-xs">{submittedRequestId}</code>).
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button href="/portal/requests" size="md">
            View My Requests
          </Button>
          <Button type="button" variant="outline" size="md" onClick={handleReset}>
            Configure Another Project
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Stepper */}
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6E4F0] pb-4">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
              5-Step Project Configurator
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#111018]">
              Configure Your STARKVEN Project
            </h1>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D1CCE6] px-3.5 py-1.5 text-xs font-semibold text-[#4A4958] transition-colors hover:border-[#6D28D9] hover:text-[#6D28D9] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        <ol className="mt-5 grid gap-2 sm:grid-cols-5">
          {STEPS.map((item) => {
            const isCurrent = step === item.id;
            const isCompleted = step > item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => setStep(item.id)}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs transition-colors cursor-pointer",
                    isCurrent
                      ? "border-[#6D28D9] bg-[#F4F0FF] font-semibold text-[#6D28D9]"
                      : isCompleted
                        ? "border-[#D1CCE6] bg-[#FAF9FE] text-[#111018]"
                        : "border-[#E6E4F0] bg-white text-[#4A4958]"
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold",
                      isCurrent || isCompleted
                        ? "bg-[#6D28D9] text-white"
                        : "bg-[#F4F0FF] text-[#6D28D9]"
                    )}
                  >
                    {isCompleted ? <Check className="h-3 w-3" /> : item.id}
                  </span>
                  <span className="truncate">{item.title}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Main Content + Light Summary Sidebar */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 xl:col-span-8">
          {errorMessage ? (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-900"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          ) : null}

          {/* STEP 1: PACKAGE SELECTION */}
          {step === 1 ? (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-[#111018]">
                Step 1 — Select a Base Package
              </h2>
              <p className="text-sm text-[#4A4958]">
                All three STARKVEN packages include 30 social posts and 10 edited reels
                per month. You may also choose Custom Scope Only.
              </p>

              <div className="grid gap-4 md:grid-cols-3">
                {AGENCY_PACKAGES.map((pkg) => {
                  const selected = selectedPackageId === pkg.id;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => setSelectedPackageId(pkg.id)}
                      className={cn(
                        "flex flex-col justify-between rounded-2xl border p-5 text-left transition-all cursor-pointer",
                        selected
                          ? "border-2 border-[#6D28D9] bg-[#F4F0FF]"
                          : "border-[#E6E4F0] bg-[#FAF9FE] hover:border-[#6D28D9]/50"
                      )}
                    >
                      <div>
                        <span className="font-mono text-[11px] font-semibold text-[#6D28D9]">
                          {pkg.code}
                        </span>
                        <h3 className="mt-1 font-display text-lg font-bold text-[#111018]">
                          {pkg.name}
                        </h3>
                        <p className="mt-1 text-xs text-[#4A4958]">{pkg.target}</p>
                      </div>
                      <div className="mt-4 border-t border-[#E6E4F0] pt-3 text-xs">
                        <p className="font-semibold text-[#111018]">
                          Setup: {formatInr(pkg.setupFeeInr)}
                        </p>
                        <p className="font-semibold text-[#6D28D9]">
                          Monthly: {formatInr(pkg.monthlyFeeInr)}/mo
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setSelectedPackageId("custom-only")}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl border p-4 text-left text-sm transition-colors cursor-pointer",
                  selectedPackageId === "custom-only"
                    ? "border-2 border-[#6D28D9] bg-[#F4F0FF]"
                    : "border-[#E6E4F0] bg-[#FAF9FE] hover:border-[#6D28D9]/50"
                )}
              >
                <div>
                  <p className="font-semibold text-[#111018]">
                    Custom Scope Only (No Base Package)
                  </p>
                  <p className="text-xs text-[#4A4958]">
                    Configure custom Website, Automation, Marketing, or BI deliverables for
                    a STARKVEN quotation.
                  </p>
                </div>
                <span className="rounded-full bg-white px-3 py-1 font-mono text-[11px] font-semibold text-[#6D28D9]">
                  Requires quotation
                </span>
              </button>
            </div>
          ) : null}

          {/* STEP 2: CUSTOM REQUIREMENTS */}
          {step === 2 ? (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-[#111018]">
                  Step 2 — Custom Requirements
                </h2>
                <p className="mt-1 text-sm text-[#4A4958]">
                  Select any additional capabilities beyond your base package. Custom
                  items are scoped individually and marked{" "}
                  <strong>Requires STARKVEN quotation</strong>.
                </p>
              </div>

              {CONFIGURATOR_CATEGORIES.map((category) => {
                const items = CONFIGURATOR_REQUIREMENT_OPTIONS.filter(
                  (opt) => opt.category === category.id
                );
                return (
                  <div key={category.id} className="space-y-3">
                    <div className="border-b border-[#E6E4F0] pb-2">
                      <h3 className="font-display text-base font-bold text-[#111018]">
                        {category.label}
                      </h3>
                      <p className="text-xs text-[#4A4958]">{category.description}</p>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {items.map((item) => {
                        const checked = selectedKeys.includes(item.key);
                        return (
                          <button
                            key={item.key}
                            type="button"
                            onClick={() => toggleRequirement(item.key)}
                            className={cn(
                              "flex flex-col justify-between rounded-xl border p-4 text-left transition-colors cursor-pointer",
                              checked
                                ? "border-2 border-[#6D28D9] bg-[#F4F0FF]"
                                : "border-[#E6E4F0] bg-[#FAF9FE] hover:border-[#6D28D9]/45"
                            )}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-sm font-semibold text-[#111018]">
                                {item.label}
                              </span>
                              <span
                                className={cn(
                                  "mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border",
                                  checked
                                    ? "border-[#6D28D9] bg-[#6D28D9] text-white"
                                    : "border-[#D1CCE6] bg-white"
                                )}
                              >
                                {checked ? <Check className="h-3 w-3" /> : null}
                              </span>
                            </div>
                            <p className="mt-1.5 text-xs text-[#4A4958]">
                              {item.description}
                            </p>
                            <span className="mt-3 inline-block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6D28D9]">
                              Requires STARKVEN quotation
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}

          {/* STEP 3: ADVERTISING BUDGET */}
          {step === 3 ? (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-[#111018]">
                  Step 3 — Monthly Advertising Budget (Separate)
                </h2>
                <p className="mt-1 text-sm text-[#4A4958]">
                  Ad spend is paid directly to Meta, Google, or ad platforms and is always
                  kept separate from STARKVEN service fees.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {AD_BUDGET_TIERS.map((tier) => {
                  const active = adBudgetInr === tier.amountInr;
                  return (
                    <button
                      key={tier.label}
                      type="button"
                      onClick={() => setAdBudgetInr(tier.amountInr)}
                      className={cn(
                        "rounded-xl border p-4 text-left transition-colors cursor-pointer",
                        active
                          ? "border-2 border-[#6D28D9] bg-[#F4F0FF]"
                          : "border-[#E6E4F0] bg-[#FAF9FE] hover:border-[#6D28D9]/45"
                      )}
                    >
                      <p className="text-sm font-semibold text-[#111018]">{tier.label}</p>
                      <p className="mt-1 font-display text-lg font-bold text-[#6D28D9]">
                        {formatInr(tier.amountInr)} / mo
                      </p>
                      <p className="mt-1 text-xs text-[#4A4958]">{tier.note}</p>
                    </button>
                  );
                })}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Custom Monthly Ad Budget (INR)"
                  name="adBudgetInr"
                  type="number"
                  min={0}
                  step={1000}
                  value={String(adBudgetInr)}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setAdBudgetInr(Number.isFinite(val) && val >= 0 ? val : 0);
                  }}
                />
                <Input
                  label="Target Platforms / Markets (Optional)"
                  name="adBudgetNote"
                  placeholder="e.g. Meta Reels + Google Search (India)"
                  value={adBudgetNote}
                  onChange={(e) => setAdBudgetNote(e.target.value)}
                />
              </div>
            </div>
          ) : null}

          {/* STEP 4: PROJECT SUMMARY */}
          {step === 4 ? (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-[#111018]">
                  Step 4 — Review Project Summary
                </h2>
                <p className="mt-1 text-sm text-[#4A4958]">
                  Verify your selected package, custom requirements, and separated cost
                  breakdown before submitting.
                </p>
              </div>

              <div className="rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6E4F0] pb-3">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[#6D28D9]">
                      Selected Base Package
                    </p>
                    <p className="font-display text-lg font-bold text-[#111018]">
                      {estimate.packageName}
                    </p>
                  </div>
                  {estimate.requiresCustomQuotation ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F4F0FF] px-3 py-1 font-mono text-[11px] font-semibold text-[#6D28D9]">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Requires STARKVEN quotation</span>
                    </span>
                  ) : null}
                </div>

                <div className="grid gap-3 sm:grid-cols-3 text-sm">
                  <div className="rounded-lg border border-[#E6E4F0] bg-white p-3.5">
                    <p className="text-xs text-[#4A4958]">One-Time Setup Fee</p>
                    <p className="mt-1 font-display text-xl font-bold text-[#111018]">
                      {formatInr(estimate.setupFeeInr)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#E6E4F0] bg-white p-3.5">
                    <p className="text-xs text-[#4A4958]">Monthly Service Fee</p>
                    <p className="mt-1 font-display text-xl font-bold text-[#6D28D9]">
                      {formatInr(estimate.monthlyFeeInr)}/mo
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#E6E4F0] bg-white p-3.5">
                    <p className="text-xs text-[#4A4958]">Separate Ad Budget</p>
                    <p className="mt-1 font-display text-xl font-bold text-[#111018]">
                      {formatInr(estimate.adBudgetInr)}/mo
                    </p>
                  </div>
                </div>

                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#4A4958]">
                    Custom Requirements ({estimate.selectedItems.length})
                  </p>
                  {estimate.selectedItems.length === 0 ? (
                    <p className="mt-1 text-xs text-[#4A4958]">
                      No additional custom requirements selected.
                    </p>
                  ) : (
                    <ul className="mt-2 space-y-1.5 text-xs">
                      {estimate.selectedItems.map((item) => (
                        <li
                          key={item.key}
                          className="flex items-center justify-between rounded-lg border border-[#E6E4F0] bg-white px-3 py-2"
                        >
                          <span className="font-medium text-[#111018]">{item.label}</span>
                          <span className="font-mono text-[10px] font-semibold text-[#6D28D9]">
                            Requires STARKVEN quotation
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          ) : null}

          {/* STEP 5: SUBMIT */}
          {step === 5 ? (
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#111018]">
                  Step 5 — Business Context &amp; Submit
                </h2>
                <p className="mt-1 text-sm text-[#4A4958]">
                  Provide your business details and any notes so STARKVEN can review your
                  request and prepare your final scope.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Business / Brand Name"
                  name="businessName"
                  placeholder="Your company name"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  required
                />
                <Input
                  label="Phone / WhatsApp (Optional)"
                  name="phone"
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <Input
                label="Current Website URL (Optional)"
                name="websiteUrl"
                placeholder="https://yourcompany.com"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
              />

              <div className="space-y-1.5">
                <label
                  htmlFor="project-notes"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#4A4958]"
                >
                  Project Notes &amp; Goals (Optional)
                </label>
                <textarea
                  id="project-notes"
                  name="notes"
                  rows={4}
                  placeholder="Share your launch timeline, integrations, target audience, or custom workflow requirements..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-[#D1CCE6] bg-white px-4 py-3 text-sm text-[#111018] placeholder:text-[#717082] focus:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button
                  type="button"
                  size="md"
                  disabled={submitting}
                  onClick={() => submitProjectRequest("submitted")}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Submitting Request...</span>
                    </>
                  ) : (
                    <span>Submit Project Request</span>
                  )}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  disabled={submitting}
                  onClick={() => submitProjectRequest("draft")}
                >
                  Save as Draft
                </Button>
              </div>
            </div>
          ) : null}

          {/* Step Navigation Controls */}
          <div className="mt-8 flex items-center justify-between border-t border-[#E6E4F0] pt-5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back</span>
            </Button>

            {step < 5 ? (
              <Button
                type="button"
                size="sm"
                onClick={() => setStep((s) => Math.min(5, s + 1))}
              >
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : (
              <span className="font-mono text-[11px] text-[#4A4958]">
                Step 5 of 5
              </span>
            )}
          </div>
        </div>

        {/* Light Theme Live Summary Panel */}
        <aside className="rounded-2xl border border-[#E6E4F0] bg-white p-6 xl:col-span-4 h-fit">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
            Live Scope Summary
          </p>
          <h3 className="mt-1 font-display text-lg font-bold text-[#111018]">
            {estimate.packageName}
          </h3>

          <dl className="mt-5 space-y-3 border-t border-[#E6E4F0] pt-4 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-[#4A4958]">Setup Fee (One-Time)</dt>
              <dd className="font-semibold text-[#111018]">
                {formatInr(estimate.setupFeeInr)}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[#4A4958]">Monthly Service Fee</dt>
              <dd className="font-semibold text-[#6D28D9]">
                {formatInr(estimate.monthlyFeeInr)}/mo
              </dd>
            </div>
            <div className="flex items-center justify-between border-t border-[#E6E4F0] pt-3">
              <dt className="font-semibold text-[#111018]">First-Month STARKVEN</dt>
              <dd className="font-display text-lg font-bold text-[#111018]">
                {formatInr(estimate.firstMonthAgencyTotalInr)}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[#4A4958]">Ad Budget (Separate)</dt>
              <dd className="font-medium text-[#111018]">
                {formatInr(estimate.adBudgetInr)}/mo
              </dd>
            </div>
          </dl>

          <div className="mt-5 rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-4 text-xs text-[#4A4958]">
            <p className="font-semibold text-[#111018]">
              Custom Items Selected: {estimate.selectedItems.length}
            </p>
            <p className="mt-1">
              {estimate.requiresCustomQuotation
                ? "Includes custom scope items marked as Requires STARKVEN quotation."
                : "Standard package scope with transparent setup and monthly fees."}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
