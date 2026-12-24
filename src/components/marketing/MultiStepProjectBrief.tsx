"use client";

import { useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Paperclip,
  Send,
} from "lucide-react";
import { WORLD_COUNTRIES } from "@/config/locale";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { getLocalizedAddons, getLocalizedPackages } from "@/lib/i18n/catalog";
import { calculateBriefEstimateInr } from "@/lib/briefs/pricing";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

const STEPS = [
  "Contact & Region",
  "Package & Add-Ons",
  "Scope & Document",
  "Review & Submit",
] as const;

export function MultiStepProjectBrief({
  initialPackage,
  initialAddons,
}: {
  initialPackage?: string;
  initialAddons?: Record<string, number>;
}) {
  const { countryCode, language, currency, formatPrice } = usePreferences();
  const packages = getLocalizedPackages(language);
  const addons = getLocalizedAddons(language);

  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [fileUploaded, setFileUploaded] = useState(false);

  // Step 1
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [selectedCountry, setSelectedCountry] = useState(countryCode || "IN");
  const [targetMarket, setTargetMarket] = useState("");
  const [honeypot, setHoneypot] = useState("");

  // Step 2
  const validInitPkg = packages.some((p) => p.slug === initialPackage)
    ? (initialPackage as string)
    : "growth";
  const [packageSlug, setPackageSlug] = useState(validInitPkg);
  const [addonQty, setAddonQty] = useState<Record<string, number>>(initialAddons ?? {});

  // Step 3
  const [businessCategory, setBusinessCategory] = useState("");
  const [budgetRange, setBudgetRange] = useState("");
  const [timeline, setTimeline] = useState("2–4 weeks");
  const [projectDescription, setProjectDescription] = useState("");
  const [additionalRequirements, setAdditionalRequirements] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const estimate = useMemo(() => {
    const list = Object.entries(addonQty)
      .filter(([, q]) => q > 0)
      .map(([key, quantity]) => ({ key, quantity }));
    return calculateBriefEstimateInr(packageSlug, list);
  }, [packageSlug, addonQty]);

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    setErrorMsg(null);
    const chosen = e.target.files?.[0] ?? null;
    if (!chosen) {
      setFile(null);
      return;
    }
    const lower = chosen.name.toLowerCase();
    if (!lower.endsWith(".pdf") && !lower.endsWith(".docx")) {
      setErrorMsg("Only PDF and DOCX files are accepted.");
      e.target.value = "";
      return;
    }
    if (chosen.size > 10 * 1024 * 1024) {
      setErrorMsg("File must be 10 MB or smaller.");
      e.target.value = "";
      return;
    }
    setFile(chosen);
  }

  function validateStep(idx: number): string | null {
    if (idx === 0) {
      if (fullName.trim().length < 2) return "Please enter your full name.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
        return "Please enter a valid email address.";
      }
    }
    if (idx === 2) {
      if (projectDescription.trim().length < 15) {
        return "Please describe your project (at least 15 characters).";
      }
    }
    return null;
  }

  function handleNext() {
    const err = validateStep(step);
    if (err) {
      setErrorMsg(err);
      return;
    }
    setErrorMsg(null);
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    const err = validateStep(0) || validateStep(2);
    if (err) {
      setErrorMsg(err);
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const fd = new FormData();
      fd.set("fullName", fullName.trim());
      fd.set("email", email.trim());
      fd.set("companyName", companyName.trim());
      fd.set("countryCode", selectedCountry);
      fd.set("preferredLanguage", language);
      fd.set("displayCurrency", currency);
      fd.set("targetMarket", targetMarket.trim());
      fd.set("businessCategory", businessCategory.trim());
      fd.set("packageSlug", packageSlug);
      fd.set("budgetRange", budgetRange);
      fd.set("timeline", timeline);
      fd.set("projectDescription", projectDescription.trim());
      fd.set("additionalRequirements", additionalRequirements.trim());
      fd.set("companyWebsiteConfirm", honeypot);
      fd.set(
        "addonsJson",
        JSON.stringify(
          Object.entries(addonQty)
            .filter(([, q]) => q > 0)
            .map(([key, quantity]) => ({ key, quantity }))
        )
      );
      if (file) fd.set("attachment", file);

      const res = await fetch("/api/briefs", { method: "POST", body: fd });
      const json = (await res.json()) as {
        ok?: boolean;
        briefRef?: string;
        fileUploaded?: boolean;
        message?: string;
      };
      if (!res.ok || !json.ok || !json.briefRef) {
        setErrorMsg(json.message || "Unable to submit project brief right now.");
        return;
      }
      setSubmittedRef(json.briefRef);
      setFileUploaded(Boolean(json.fileUploaded));
    } catch {
      setErrorMsg("Network error submitting your brief. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedRef) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-emerald-950 space-y-4">
        <div className="flex items-center gap-2 font-display text-xl font-bold">
          <CheckCircle2 className="h-6 w-6 text-emerald-700" aria-hidden="true" />
          <span>Project Brief Submitted</span>
        </div>
        <p className="text-sm">
          Reference ID:{" "}
          <strong className="rounded bg-white px-2 py-0.5 font-mono text-emerald-900">
            {submittedRef}
          </strong>
        </p>
        <p className="text-xs leading-relaxed text-emerald-900">
          Your requirements have been saved securely and our team has been notified. Indicative totals will be confirmed after manual review.
          {fileUploaded ? " Your attached supporting document was stored privately." : ""}
        </p>
        <div className="pt-2">
          <Link
            href="/packages"
            className="inline-flex items-center gap-2 rounded-full bg-[#111018] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#6D28D9]"
          >
            Back to Packages
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mx-auto max-w-3xl space-y-6">
      {/* Progress Indicator */}
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {STEPS.map((label, idx) => (
          <li
            key={label}
            className={cn(
              "rounded-xl border px-3 py-2 text-[11px] font-semibold",
              idx === step
                ? "border-[#6D28D9] bg-[#F4F0FF] text-[#6D28D9]"
                : idx < step
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-[#E6E4F0] bg-white text-[#717082]"
            )}
          >
            <span className="font-mono">{idx + 1}.</span> {label}
          </li>
        ))}
      </ol>

      {errorMsg ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      ) : null}

      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 sm:p-8 space-y-5">
        {/* Honeypot */}
        <input
          type="text"
          name="companyWebsiteConfirm"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          className="hidden"
          aria-hidden="true"
        />

        {step === 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full Name *"
              name="fullName"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
            <Input
              label="Email Address *"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label="Company / Brand Name"
              name="companyName"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
            />
            <label className="block space-y-1.5 text-xs font-semibold text-[#111018]">
              <span>Country</span>
              <select
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                className="w-full rounded-xl border border-[#D1CCE6] bg-white px-3 py-2.5 text-sm font-normal text-[#111018]"
              >
                {WORLD_COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.flag} {c.name}
                  </option>
                ))}
              </select>
            </label>
            <Input
              label="Target Market / Regions"
              name="targetMarket"
              placeholder="e.g. India, UAE, Europe"
              value={targetMarket}
              onChange={(e) => setTargetMarket(e.target.value)}
            />
          </div>
        ) : null}

        {step === 1 ? (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-3">
              {packages.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPackageSlug(p.slug)}
                  className={cn(
                    "rounded-xl border p-4 text-left cursor-pointer",
                    packageSlug === p.slug
                      ? "border-2 border-[#6D28D9] bg-[#F4F0FF]"
                      : "border-[#E6E4F0] bg-[#FAF9FE]"
                  )}
                >
                  <p className="font-display text-sm font-bold text-[#111018]">{p.name}</p>
                  <p className="mt-1 font-mono text-xs text-[#6D28D9]">
                    {formatPrice(p.monthlyFeeInr).display}/mo
                  </p>
                </button>
              ))}
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {addons.map((a) => {
                const qty = addonQty[a.key] ?? 0;
                return (
                  <div
                    key={a.key}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#E6E4F0] px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#111018]">{a.label}</p>
                      <p className="font-mono text-[10px] text-[#6D28D9]">
                        {a.pricingStatus === "requires_quotation"
                          ? "Custom quote"
                          : formatPrice(a.unitPriceInr).display}
                      </p>
                    </div>
                    <input
                      type="number"
                      min={0}
                      max={a.maxQuantity}
                      value={qty}
                      aria-label={`Quantity for ${a.label}`}
                      onChange={(e) => {
                        const val = Math.max(0, Math.min(a.maxQuantity, Number(e.target.value) || 0));
                        setAddonQty((prev) => ({ ...prev, [a.key]: val }));
                      }}
                      className="w-16 rounded-lg border border-[#D1CCE6] px-2 py-1 text-center font-mono text-xs"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                label="Business Category"
                name="businessCategory"
                placeholder="e.g. Real Estate, SaaS"
                value={businessCategory}
                onChange={(e) => setBusinessCategory(e.target.value)}
              />
              <Input
                label="Budget Range"
                name="budgetRange"
                placeholder="e.g. ₹25,000–₹50,000"
                value={budgetRange}
                onChange={(e) => setBudgetRange(e.target.value)}
              />
              <Input
                label="Preferred Timeline"
                name="timeline"
                value={timeline}
                onChange={(e) => setTimeline(e.target.value)}
              />
            </div>
            <Textarea
              label="Project Description *"
              name="projectDescription"
              rows={4}
              placeholder="Share your goals, target audience, website/marketing needs, and any key deliverables..."
              value={projectDescription}
              onChange={(e) => setProjectDescription(e.target.value)}
              required
            />
            <Textarea
              label="Additional Requirements (Optional)"
              name="additionalRequirements"
              rows={2}
              value={additionalRequirements}
              onChange={(e) => setAdditionalRequirements(e.target.value)}
            />
            <label className="flex flex-col gap-2 rounded-xl border border-dashed border-[#D1CCE6] bg-[#FAF9FE] p-4 text-xs text-[#4A4958] cursor-pointer">
              <span className="inline-flex items-center gap-2 font-semibold text-[#111018]">
                <Paperclip className="h-4 w-4 text-[#6D28D9]" aria-hidden="true" />
                Supporting Document (PDF or DOCX, max 10 MB — stored privately)
              </span>
              <input
                type="file"
                accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={handleFileChange}
                className="text-xs"
              />
              {file ? (
                <span className="font-mono text-[11px] text-[#6D28D9]">
                  Selected: {file.name} ({Math.round(file.size / 1024)} KB)
                </span>
              ) : null}
            </label>
          </div>
        ) : null}

        {step === 3 && estimate ? (
          <div className="space-y-4 text-xs">
            <h3 className="font-display text-base font-bold text-[#111018]">
              Review Your Project Brief
            </h3>
            <div className="grid gap-3 rounded-xl bg-[#FAF9FE] p-4 sm:grid-cols-2">
              <p>
                <strong>Contact:</strong> {fullName} ({email})
              </p>
              <p>
                <strong>Region:</strong> {selectedCountry} · {currency} · {language.toUpperCase()}
              </p>
              <p>
                <strong>Package:</strong> {estimate.packageName}
              </p>
              <p>
                <strong>Attachment:</strong> {file ? file.name : "None"}
              </p>
            </div>
            <div className="rounded-xl border border-[#D1CCE6] bg-[#F4F0FF] p-4 space-y-1">
              <p className="font-mono text-xs text-[#6D28D9]">
                Indicative Setup: <strong>{formatPrice(estimate.setupTotalInr).display}</strong>
              </p>
              <p className="font-mono text-sm text-[#111018]">
                Indicative Monthly:{" "}
                <strong>{formatPrice(estimate.monthlyTotalInr).display}/mo</strong>
              </p>
              <p className="text-[11px] text-[#4A4958]">
                Final pricing is recalculated and verified server-side. Submitting a brief does not charge you.
              </p>
            </div>
          </div>
        ) : null}

        {/* Navigation Controls */}
        <div className="flex items-center justify-between border-t border-[#E6E4F0] pt-5">
          <Button
            type="button"
            variant="secondary"
            size="md"
            disabled={step === 0 || submitting}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Previous</span>
          </Button>

          {step < STEPS.length - 1 ? (
            <Button type="button" size="md" onClick={handleNext}>
              <span>Next Step</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          ) : (
            <Button type="submit" size="md" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Submit Project Brief</span>
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </form>
  );
}
