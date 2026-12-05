"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Loader2,
  Minus,
  Plus,
  Printer,
  RotateCcw,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import {
  AD_BUDGET_TIERS,
  AGENCY_PACKAGES,
  calculateProjectEstimate,
  CONFIGURATOR_CATEGORIES,
  CONFIGURATOR_REQUIREMENT_OPTIONS,
} from "@/config/configurator";
import { SUPPORTED_CURRENCIES, type SupportedCurrency } from "@/config/locale";
import { formatCanonicalInr } from "@/lib/currency/exchange-rates";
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
  defaultFullName?: string;
  defaultEmail?: string;
  defaultBusinessName?: string;
  defaultPhone?: string;
  defaultWebsiteUrl?: string;
}

const DRAFT_STORAGE_KEY = "starkven_configurator_draft_v1";

interface ConfiguratorDraft {
  step: number;
  selectedPackageId: string;
  selectedItemsMap: Record<string, number>;
  adBudgetInr: number;
  domainFeeInr: number;
  hostingMonthlyInr: number;
  adBudgetNote: string;
}

const DEFAULT_DRAFT: ConfiguratorDraft = {
  step: 1,
  selectedPackageId: "starkven-growth",
  selectedItemsMap: {},
  adBudgetInr: 0,
  domainFeeInr: 0,
  hostingMonthlyInr: 0,
  adBudgetNote: "",
};

let cachedDraft: ConfiguratorDraft | null = null;
const draftListeners = new Set<() => void>();

function readDraftFromStorage(): ConfiguratorDraft {
  if (cachedDraft) return cachedDraft;
  if (typeof window === "undefined") return DEFAULT_DRAFT;
  try {
    const raw = window.sessionStorage.getItem(DRAFT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ConfiguratorDraft>;
      cachedDraft = {
        step:
          typeof parsed.step === "number" && parsed.step >= 1 && parsed.step <= 5
            ? parsed.step
            : DEFAULT_DRAFT.step,
        selectedPackageId:
          typeof parsed.selectedPackageId === "string"
            ? parsed.selectedPackageId
            : DEFAULT_DRAFT.selectedPackageId,
        selectedItemsMap:
          parsed.selectedItemsMap && typeof parsed.selectedItemsMap === "object"
            ? parsed.selectedItemsMap
            : {},
        adBudgetInr:
          typeof parsed.adBudgetInr === "number" && parsed.adBudgetInr >= 0
            ? parsed.adBudgetInr
            : 0,
        domainFeeInr:
          typeof parsed.domainFeeInr === "number" && parsed.domainFeeInr >= 0
            ? parsed.domainFeeInr
            : 0,
        hostingMonthlyInr:
          typeof parsed.hostingMonthlyInr === "number" && parsed.hostingMonthlyInr >= 0
            ? parsed.hostingMonthlyInr
            : 0,
        adBudgetNote:
          typeof parsed.adBudgetNote === "string" ? parsed.adBudgetNote : "",
      };
      return cachedDraft;
    }
  } catch {
    // Ignore invalid sessionStorage draft
  }
  cachedDraft = { ...DEFAULT_DRAFT };
  return cachedDraft;
}

function updateConfiguratorDraft(
  updater: (prev: ConfiguratorDraft) => ConfiguratorDraft
) {
  const next = updater(readDraftFromStorage());
  cachedDraft = next;
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  for (const listener of draftListeners) {
    listener();
  }
}

function subscribeConfiguratorDraft(listener: () => void) {
  draftListeners.add(listener);
  return () => {
    draftListeners.delete(listener);
  };
}

export function ProjectConfigurator({
  initialPackageSlug = null,
  defaultFullName = "",
  defaultEmail = "",
  defaultBusinessName = "",
  defaultPhone = "",
  defaultWebsiteUrl = "",
}: ProjectConfiguratorProps) {
  const router = useRouter();
  const { currency, setCurrency, exchangeRates, formatPrice } = usePreferences();
  const formatInr = (amount: number) => formatPrice(amount).display;
  const matchedInitialPkg = initialPackageSlug
    ? AGENCY_PACKAGES.find(
        (p) =>
          p.slug === initialPackageSlug ||
          p.id === initialPackageSlug ||
          p.name.toLowerCase() === initialPackageSlug.toLowerCase()
      ) ?? null
    : AGENCY_PACKAGES[1];

  const serverDraft = useMemo<ConfiguratorDraft>(
    () => ({
      step: 1,
      selectedPackageId: matchedInitialPkg ? matchedInitialPkg.id : "custom-only",
      selectedItemsMap: {},
      adBudgetInr: 0,
      domainFeeInr: 0,
      hostingMonthlyInr: 0,
      adBudgetNote: "",
    }),
    [matchedInitialPkg]
  );

  const storedDraft = useSyncExternalStore(
    subscribeConfiguratorDraft,
    readDraftFromStorage,
    () => serverDraft
  );

  const [overridePackageId, setOverridePackageId] = useState<string | null>(
    initialPackageSlug ? (matchedInitialPkg ? matchedInitialPkg.id : "custom-only") : null
  );

  const step = storedDraft.step;
  const selectedPackageId = overridePackageId ?? storedDraft.selectedPackageId;
  const selectedItemsMap = storedDraft.selectedItemsMap;
  const adBudgetInr = storedDraft.adBudgetInr;
  const domainFeeInr = storedDraft.domainFeeInr;
  const hostingMonthlyInr = storedDraft.hostingMonthlyInr;
  const adBudgetNote = storedDraft.adBudgetNote;

  const setStep = (next: number | ((prev: number) => number)) => {
    updateConfiguratorDraft((prev) => ({
      ...prev,
      step: typeof next === "function" ? next(prev.step) : next,
    }));
  };
  const setSelectedPackageId = (nextId: string) => {
    setOverridePackageId(null);
    updateConfiguratorDraft((prev) => ({ ...prev, selectedPackageId: nextId }));
  };
  const setAdBudgetInr = (amount: number) => {
    updateConfiguratorDraft((prev) => ({ ...prev, adBudgetInr: amount }));
  };
  const setDomainFeeInr = (amount: number) => {
    updateConfiguratorDraft((prev) => ({ ...prev, domainFeeInr: amount }));
  };
  const setHostingMonthlyInr = (amount: number) => {
    updateConfiguratorDraft((prev) => ({ ...prev, hostingMonthlyInr: amount }));
  };
  const setAdBudgetNote = (note: string) => {
    updateConfiguratorDraft((prev) => ({ ...prev, adBudgetNote: note }));
  };

  const [fullName, setFullName] = useState(defaultFullName);
  const [email, setEmail] = useState(defaultEmail);
  const [businessName, setBusinessName] = useState(defaultBusinessName);
  const [phone, setPhone] = useState(defaultPhone);
  const [websiteUrl, setWebsiteUrl] = useState(defaultWebsiteUrl);
  const [notes, setNotes] = useState("");
  const [confirmationAccepted, setConfirmationAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const idempotencyKeyRef = useRef<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [submittedResult, setSubmittedResult] = useState<{
    requestId: string;
    quotationId: string | null;
    quoteRef: string | null;
    submittedAt: string;
    status: "draft" | "submitted";
    emailStatus?: {
      manager: { status: string; recipient: string; error: string | null };
      client: { status: string; recipient: string; error: string | null };
    } | null;
  } | null>(null);

  const requirementItems = useMemo(
    () =>
      Object.entries(selectedItemsMap).map(([key, quantity]) => ({
        key,
        quantity,
      })),
    [selectedItemsMap]
  );

  const estimate = useMemo(
    () =>
      calculateProjectEstimate({
        packageId: selectedPackageId === "custom-only" ? null : selectedPackageId,
        requirementItems,
        adBudgetInr,
        domainFeeInr,
        hostingMonthlyInr,
      }),
    [selectedPackageId, requirementItems, adBudgetInr, domainFeeInr, hostingMonthlyInr]
  );

  function addToCart(key: string) {
    const opt = CONFIGURATOR_REQUIREMENT_OPTIONS.find((o) => o.key === key);
    if (!opt) return;
    updateConfiguratorDraft((prev) => {
      const nextMap = { ...prev.selectedItemsMap };
      if (key in nextMap) {
        if (opt.allowQuantity) {
          nextMap[key] = Math.min(opt.maxQuantity, (nextMap[key] ?? 1) + 1);
        }
      } else {
        nextMap[key] = 1;
      }
      return { ...prev, selectedItemsMap: nextMap };
    });
  }

  function removeFromCart(key: string) {
    updateConfiguratorDraft((prev) => {
      if (!(key in prev.selectedItemsMap)) return prev;
      const nextMap = { ...prev.selectedItemsMap };
      delete nextMap[key];
      return { ...prev, selectedItemsMap: nextMap };
    });
  }

  function updateQuantity(key: string, delta: number, maxQuantity: number) {
    updateConfiguratorDraft((prev) => {
      const current = prev.selectedItemsMap[key] ?? 1;
      const nextQty = current + delta;
      const nextMap = { ...prev.selectedItemsMap };
      if (nextQty <= 0) {
        delete nextMap[key];
      } else {
        nextMap[key] = Math.min(maxQuantity, nextQty);
      }
      return { ...prev, selectedItemsMap: nextMap };
    });
  }

  function handleReset() {
    setOverridePackageId(null);
    updateConfiguratorDraft(() => ({ ...DEFAULT_DRAFT }));
    setNotes("");
    setConfirmationAccepted(false);
    setErrorMessage("");
    setSubmittedResult(null);
    idempotencyKeyRef.current = null;
    try {
      sessionStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }

  async function submitProjectRequest(status: "draft" | "submitted") {
    if (submittingRef.current) return;
    setErrorMessage("");

    if (selectedPackageId === "custom-only" && requirementItems.length === 0) {
      setErrorMessage("Select a base package or at least one custom requirement.");
      return;
    }

    if (status === "submitted") {
      if (fullName.trim().length < 2) {
        setErrorMessage("Please enter your full name before submitting.");
        return;
      }
      const normalizedEmail = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizedEmail)) {
        setErrorMessage(
          "Please enter a valid Gmail or email address so we can send payment instructions and receipts."
        );
        return;
      }
      if (!confirmationAccepted) {
        setErrorMessage(
          "Please confirm that this is an unpaid quotation request for review, not a payment receipt."
        );
        return;
      }
    }

    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `req_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    }

    submittingRef.current = true;
    setSubmitting(true);
    try {
      const response = await fetch("/api/portal/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId: selectedPackageId,
          requirementItems,
          adBudgetInr,
          domainFeeInr,
          hostingMonthlyInr,
          adBudgetNote,
          fullName,
          email,
          businessName,
          phone,
          websiteUrl,
          notes,
          confirmationAccepted,
          idempotencyKey: idempotencyKeyRef.current,
          status,
        }),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        message?: string;
        errors?: Record<string, string>;
        request?: { id: string; created_at?: string };
        quotation?: { id: string; quote_ref: string; created_at?: string } | null;
        emailStatus?: {
          manager: { status: string; recipient: string; error: string | null };
          client: { status: string; recipient: string; error: string | null };
        } | null;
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

      setSubmittedResult({
        requestId: payload.request?.id ?? payload.quotation?.id ?? "saved",
        quotationId: payload.quotation?.id ?? null,
        quoteRef: payload.quotation?.quote_ref ?? null,
        submittedAt:
          payload.quotation?.created_at ??
          payload.request?.created_at ??
          new Date().toISOString(),
        status,
        emailStatus: payload.emailStatus ?? null,
      });
      idempotencyKeyRef.current = null;
      router.refresh();
    } catch {
      setErrorMessage("Network error while submitting request. Please try again.");
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  if (submittedResult) {
    const emailNotice =
      submittedResult.emailStatus?.client.status === "sent"
        ? `Quotation saved. Acknowledgement email accepted by Resend for ${submittedResult.emailStatus.client.recipient}.`
        : submittedResult.emailStatus?.client.status === "skipped_unconfigured"
        ? "Quotation saved successfully. Email delivery is pending configuration."
        : submittedResult.emailStatus?.client.status === "failed"
        ? `Quotation saved successfully, but email delivery failed (${submittedResult.emailStatus.client.error ?? "provider error"}).`
        : null;

    return (
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E6E4F0] pb-5">
          <div>
            <div className="flex items-center gap-2 text-emerald-700">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              <span className="font-mono text-xs font-semibold uppercase tracking-wider">
                {submittedResult.status === "draft"
                  ? "Draft Saved"
                  : "Quotation Request Submitted"}
              </span>
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#111018]">
              STARKVEN Technologies — Quotation
            </h2>
            <p className="mt-1 text-xs text-[#4A4958]">
              {submittedResult.quoteRef ? (
                <>
                  Quotation Ref:{" "}
                  <strong className="font-mono text-[#111018]">
                    {submittedResult.quoteRef}
                  </strong>{" "}
                  ·{" "}
                </>
              ) : null}
              Date:{" "}
              {new Date(submittedResult.submittedAt).toLocaleDateString("en-IN", {
                dateStyle: "medium",
              })}
            </p>
          </div>
          <span className="rounded-full border border-amber-300 bg-amber-50 px-3.5 py-1 font-mono text-xs font-bold uppercase text-amber-900">
            Payment Status: UNPAID
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-4 text-xs">
          <div className="space-y-1">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6D28D9]">
              Client Details
            </p>
            <p className="font-semibold text-[#111018]">{fullName || "Customer"}</p>
            <p className="text-[#4A4958]">{email}</p>
            {businessName ? <p className="text-[#4A4958]">{businessName}</p> : null}
            {phone ? <p className="text-[#4A4958]">WhatsApp/Phone: {phone}</p> : null}
          </div>
          <div className="space-y-1">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6D28D9]">
              Selected Package
            </p>
            <p className="font-semibold text-[#111018]">{estimate.packageName}</p>
            <p className="text-[#4A4958]">
              Setup: {formatInr(estimate.packageSetupFeeInr)} · Monthly:{" "}
              {formatInr(estimate.packageMonthlyFeeInr)}/mo
            </p>
          </div>
        </div>

        {estimate.selectedItems.length > 0 ? (
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#4A4958]">
              Itemized Add-Ons
            </p>
            <ul className="mt-2 space-y-1.5 text-xs">
              {estimate.selectedItems.map((item) => (
                <li
                  key={item.key}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E6E4F0] px-3 py-2"
                >
                  <span className="text-[#111018]">
                    <strong>{item.label}</strong> ({item.billingLabel} × {item.quantity})
                  </span>
                  <span className="font-mono font-semibold text-[#6D28D9]">
                    {item.pricingStatus === "priced"
                      ? `${formatInr(item.lineTotalInr)}${
                          item.billingType === "monthly" ? "/mo" : ""
                        }`
                      : "Custom quotation"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="grid gap-3 sm:grid-cols-3 text-sm">
          <div className="rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-3.5">
            <p className="text-xs text-[#4A4958]">First Payment (STARKVEN)</p>
            <p className="mt-1 font-display text-xl font-bold text-[#111018]">
              {formatInr(estimate.firstPaymentTotalInr)}
            </p>
          </div>
          <div className="rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-3.5">
            <p className="text-xs text-[#4A4958]">Recurring Monthly</p>
            <p className="mt-1 font-display text-xl font-bold text-[#6D28D9]">
              {formatInr(estimate.recurringMonthlyTotalInr)}/mo
            </p>
          </div>
          <div className="rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-3.5">
            <p className="text-xs text-[#4A4958]">Meta Ad Budget (Separate)</p>
            <p className="mt-1 font-display text-xl font-bold text-[#111018]">
              {formatInr(estimate.adBudgetInr)}/mo
            </p>
          </div>
        </div>

        <p className="text-xs text-[#4A4958]">
          Applicable taxes will be handled according to tax requirements. STARKVEN will
          review your quotation and send manual payment instructions before billing begins.
        </p>

        {emailNotice ? (
          <div className="rounded-xl border border-[#D1CCE6] bg-[#F4F0FF] p-3.5 text-xs text-[#111018]">
            {emailNotice}
          </div>
        ) : null}

        <div className="flex flex-wrap gap-3">
          {submittedResult.quotationId ? (
            <a
              href={`/api/portal/quotations/${submittedResult.quotationId}/pdf`}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#D1CCE6] bg-white px-5 py-2.5 text-sm font-semibold text-[#111018] transition-colors hover:border-[#6D28D9] hover:text-[#6D28D9]"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>Download Quotation PDF</span>
            </a>
          ) : null}
          <Button href="/portal/requests" size="md">
            View My Requests
          </Button>
          {submittedResult.quotationId ? (
            <Button
              href={`/portal/requests/${submittedResult.quotationId}`}
              variant="outline"
              size="md"
            >
              View Quotation Details
            </Button>
          ) : null}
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
                All three STARKVEN packages include 12 Instagram posts, 5 unique Reels
                (republished as 5 YouTube Shorts), and 12 X posts per month. You may also
                choose Custom Scope Only.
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
                    Select custom website, Instagram Reels/Shorts, or ad campaign add-ons
                    for a tailored quotation.
                  </p>
                </div>
                <span className="rounded-full bg-white px-3 py-1 font-mono text-[11px] font-semibold text-[#6D28D9]">
                  Custom quote
                </span>
              </button>
            </div>
          ) : null}

          {/* STEP 2: PRICED ADD-ON CART */}
          {step === 2 ? (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#111018]">
                    Step 2 — Add-On Cart &amp; Custom Services
                  </h2>
                  <p className="mt-1 text-sm text-[#4A4958]">
                    Add extra posts, Reel or YouTube Shorts editing, website pages, or ad
                    campaigns. One-time/per-item charges apply to your first payment only;
                    only monthly add-ons recur.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D1CCE6] bg-[#F4F0FF] px-3 py-1 font-mono text-xs font-semibold text-[#6D28D9]">
                  <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {estimate.selectedItems.length}{" "}
                    {estimate.selectedItems.length === 1 ? "item" : "items"} in cart
                  </span>
                </span>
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
                        const inCart = item.key in selectedItemsMap;
                        const qty = inCart ? selectedItemsMap[item.key] ?? 1 : 1;
                        const subtotalInr =
                          item.pricingStatus === "priced" ? item.unitPriceInr * qty : 0;

                        return (
                          <div
                            key={item.key}
                            className={cn(
                              "flex flex-col justify-between rounded-xl border p-4 text-left transition-colors",
                              inCart
                                ? "border-2 border-[#6D28D9] bg-[#F4F0FF]"
                                : "border-[#E6E4F0] bg-[#FAF9FE]"
                            )}
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <span className="text-sm font-semibold text-[#111018]">
                                    {item.label}
                                  </span>
                                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                    <span className="rounded-full border border-[#E6E4F0] bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-[#6D28D9]">
                                      {item.billingLabel}
                                    </span>
                                    {inCart ? (
                                      <span className="inline-flex items-center gap-1 rounded-full bg-[#6D28D9] px-2 py-0.5 font-mono text-[10px] font-semibold text-white">
                                        <Check className="h-2.5 w-2.5" aria-hidden="true" />
                                        Selected
                                      </span>
                                    ) : null}
                                  </div>
                                </div>
                              </div>
                              <p className="mt-2 text-xs text-[#4A4958]">
                                {item.description}
                              </p>
                            </div>

                            <div className="mt-3 space-y-3 border-t border-[#E6E4F0]/80 pt-3">
                              <div className="flex items-center justify-between gap-2">
                                <div>
                                  <span className="font-mono text-sm font-bold text-[#111018]">
                                    {item.pricingStatus === "priced"
                                      ? formatInr(item.unitPriceInr)
                                      : "Custom quotation"}
                                    {item.billingType === "monthly" ? "/mo" : ""}
                                  </span>
                                  {item.pricingStatus === "priced" ? (
                                    <span className="ml-1 text-[11px] text-[#717082]">
                                      / {item.unitLabel}
                                    </span>
                                  ) : null}
                                </div>
                                {inCart && item.pricingStatus === "priced" ? (
                                  <span className="font-mono text-xs font-semibold text-[#6D28D9]">
                                    Subtotal: {formatInr(subtotalInr)}
                                    {item.billingType === "monthly" ? "/mo" : ""}
                                  </span>
                                ) : null}
                              </div>

                              <div className="flex flex-wrap items-center justify-between gap-2">
                                {inCart && item.allowQuantity ? (
                                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#D1CCE6] bg-white px-1.5 py-0.5">
                                    <button
                                      type="button"
                                      aria-label={`Decrease ${item.label} quantity`}
                                      onClick={() =>
                                        updateQuantity(item.key, -1, item.maxQuantity)
                                      }
                                      className="rounded p-1 text-[#4A4958] hover:bg-[#F4F0FF] cursor-pointer"
                                    >
                                      <Minus className="h-3 w-3" />
                                    </button>
                                    <span className="min-w-[1.5rem] text-center font-mono text-xs font-semibold text-[#111018]">
                                      {qty}
                                    </span>
                                    <button
                                      type="button"
                                      aria-label={`Increase ${item.label} quantity`}
                                      onClick={() =>
                                        updateQuantity(item.key, 1, item.maxQuantity)
                                      }
                                      className="rounded p-1 text-[#4A4958] hover:bg-[#F4F0FF] cursor-pointer"
                                    >
                                      <Plus className="h-3 w-3" />
                                    </button>
                                  </div>
                                ) : (
                                  <span className="text-[11px] text-[#717082]">
                                    {item.pricingStatus === "requires_quotation"
                                      ? "Quoted before work begins"
                                      : "Select to set quantity"}
                                  </span>
                                )}

                                {inCart ? (
                                  <button
                                    type="button"
                                    onClick={() => removeFromCart(item.key)}
                                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50 cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Remove</span>
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => addToCart(item.key)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-[#6D28D9] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#5B21B6] cursor-pointer"
                                  >
                                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Add to Cart</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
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
                  Step 3 — Ad Budget &amp; Third-Party Costs (Separate)
                </h2>
                <p className="mt-1 text-sm text-[#4A4958]">
                  Ad spend, domain registration, and hosting fees are paid directly to
                  platforms/providers and are always kept separate from STARKVEN service fees.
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
                  placeholder="e.g. Instagram Reels + Local Reach (India)"
                  value={adBudgetNote}
                  onChange={(e) => setAdBudgetNote(e.target.value)}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2 border-t border-[#E6E4F0] pt-4">
                <Input
                  label="Domain Registration Fee (One-Time INR, Optional)"
                  name="domainFeeInr"
                  type="number"
                  min={0}
                  step={100}
                  value={String(domainFeeInr)}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setDomainFeeInr(Number.isFinite(val) && val >= 0 ? val : 0);
                  }}
                />
                <Input
                  label="Hosting Fee (Monthly INR, Optional)"
                  name="hostingMonthlyInr"
                  type="number"
                  min={0}
                  step={100}
                  value={String(hostingMonthlyInr)}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setHostingMonthlyInr(Number.isFinite(val) && val >= 0 ? val : 0);
                  }}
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
                      Selected Scope
                    </p>
                    <p className="font-display text-lg font-bold text-[#111018]">
                      {estimate.packageName}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#F4F0FF] px-3 py-1 font-mono text-[11px] font-semibold text-[#6D28D9]">
                    {currency} ({exchangeRates?.available ? "Live rate" : "Canonical INR"})
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-3 text-sm">
                  <div className="rounded-lg border border-[#E6E4F0] bg-white p-3.5">
                    <p className="text-xs text-[#4A4958]">STARKVEN First Payment</p>
                    <p className="mt-1 font-display text-xl font-bold text-[#111018]">
                      {formatInr(estimate.firstPaymentTotalInr)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#717082]">
                      Setup ({formatInr(estimate.packageSetupFeeInr)}) + Month 1 (
                      {formatInr(estimate.packageMonthlyFeeInr)})
                      {estimate.addonsOneTimeInr > 0
                        ? ` + One-time add-ons (${formatInr(estimate.addonsOneTimeInr)})`
                        : ""}
                      {estimate.addonsMonthlyInr > 0
                        ? ` + Monthly add-ons (${formatInr(estimate.addonsMonthlyInr)})`
                        : ""}
                    </p>
                    {currency !== "INR" ? (
                      <p className="mt-0.5 text-[11px] text-[#717082]">
                        Base: {formatCanonicalInr(estimate.firstPaymentTotalInr)}
                      </p>
                    ) : null}
                  </div>
                  <div className="rounded-lg border border-[#E6E4F0] bg-white p-3.5">
                    <p className="text-xs text-[#4A4958]">STARKVEN Recurring Monthly</p>
                    <p className="mt-1 font-display text-xl font-bold text-[#6D28D9]">
                      {formatInr(estimate.recurringMonthlyTotalInr)}/mo
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#717082]">
                      Package ({formatInr(estimate.packageMonthlyFeeInr)})
                      {estimate.addonsMonthlyInr > 0
                        ? ` + Monthly add-ons (${formatInr(estimate.addonsMonthlyInr)})`
                        : ""}
                    </p>
                    {currency !== "INR" ? (
                      <p className="mt-0.5 text-[11px] text-[#717082]">
                        Base: {formatCanonicalInr(estimate.recurringMonthlyTotalInr)}/mo
                      </p>
                    ) : null}
                  </div>
                  <div className="rounded-lg border border-[#E6E4F0] bg-white p-3.5">
                    <p className="text-xs text-[#4A4958]">Ad Budget (Separate)</p>
                    <p className="mt-1 font-display text-xl font-bold text-[#111018]">
                      {formatInr(estimate.adBudgetInr)}/mo
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#717082]">
                      Paid directly to Meta (not STARKVEN revenue)
                    </p>
                  </div>
                </div>

                {(estimate.domainFeeInr > 0 || estimate.hostingMonthlyInr > 0) ? (
                  <div className="rounded-lg border border-[#E6E4F0] bg-white px-4 py-3 text-xs text-[#4A4958]">
                    <span className="font-semibold text-[#111018]">
                      Third-Party Expenses (Separate):{" "}
                    </span>
                    {estimate.domainFeeInr > 0
                      ? `Domain ${formatInr(estimate.domainFeeInr)} one-time`
                      : ""}
                    {estimate.domainFeeInr > 0 && estimate.hostingMonthlyInr > 0 ? " · " : ""}
                    {estimate.hostingMonthlyInr > 0
                      ? `Hosting ${formatInr(estimate.hostingMonthlyInr)}/mo`
                      : ""}
                  </div>
                ) : null}

                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#4A4958]">
                    Selected Add-Ons Cart ({estimate.selectedItems.length})
                  </p>
                  {estimate.selectedItems.length === 0 ? (
                    <p className="mt-1 text-xs text-[#4A4958]">
                      No add-ons selected.
                    </p>
                  ) : (
                    <ul className="mt-2 space-y-1.5 text-xs">
                      {estimate.selectedItems.map((item) => (
                        <li
                          key={item.key}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E6E4F0] bg-white px-3 py-2"
                        >
                          <div>
                            <span className="font-medium text-[#111018]">
                              {item.label}
                            </span>
                            <span className="ml-2 font-mono text-[11px] text-[#717082]">
                              ({item.billingLabel}
                              {item.pricingStatus === "priced"
                                ? ` · ${formatInr(item.unitPriceInr)} × ${item.quantity}`
                                : ""}
                              )
                            </span>
                          </div>
                          <span className="font-mono text-xs font-semibold text-[#6D28D9]">
                            {item.pricingStatus === "priced"
                              ? `${formatInr(item.lineTotalInr)}${
                                  item.billingType === "monthly" ? "/mo" : ""
                                }`
                              : "Custom quotation"}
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
                  Step 5 — Client Details &amp; Submit Quotation Request
                </h2>
                <p className="mt-1 text-sm text-[#4A4958]">
                  Provide your name and email address so STARKVEN can send your
                  acknowledgement, payment instructions, and paid receipt.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Full Name"
                  name="fullName"
                  placeholder="Your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
                <Input
                  label="Gmail / Email Address"
                  name="email"
                  type="email"
                  placeholder="you@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Business / Brand Name (Optional)"
                  name="businessName"
                  placeholder="Your company name"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                />
                <Input
                  label="WhatsApp / Phone Number (Optional)"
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

              <label className="flex items-start gap-3 rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-3.5 text-xs text-[#111018] cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmationAccepted}
                  onChange={(e) => setConfirmationAccepted(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-[#D1CCE6] text-[#6D28D9] focus:ring-[#6D28D9]"
                />
                <span>
                  I understand this submission creates an <strong>unpaid quotation</strong>{" "}
                  for STARKVEN review, not a payment receipt. Payment instructions will be
                  sent separately to my email address.
                </span>
              </label>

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
                      <span>Submitting Quotation...</span>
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

        {/* Light Theme Live Cart & Scope Summary Panel */}
        <aside className="rounded-2xl border border-[#E6E4F0] bg-white p-6 xl:col-span-4 h-fit">
          <div className="flex items-center justify-between gap-2">
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
              <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Live Cart ({estimate.selectedItems.length})</span>
            </p>
            <select
              aria-label="Display currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as SupportedCurrency)}
              className="rounded-lg border border-[#D1CCE6] bg-[#FAF9FE] px-2.5 py-1 font-mono text-xs font-semibold text-[#111018] focus:border-[#6D28D9] focus:outline-none"
            >
              {SUPPORTED_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code}
                </option>
              ))}
            </select>
          </div>
          <h3 className="mt-1 font-display text-lg font-bold text-[#111018]">
            {estimate.packageName}
          </h3>
          {estimate.packageId ? (
            <p className="mt-0.5 text-[11px] text-[#4A4958]">
              Includes 12 IG posts · 5 Reels/Shorts · 12 X posts/mo
            </p>
          ) : null}

          {/* Cart Items */}
          <div className="mt-4 border-t border-[#E6E4F0] pt-4">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#4A4958]">
              Selected Add-Ons
            </p>
            {estimate.selectedItems.length === 0 ? (
              <p className="mt-2 text-xs text-[#717082]">
                No add-ons in cart yet.
              </p>
            ) : (
              <ul className="mt-2 space-y-2">
                {estimate.selectedItems.map((item) => (
                  <li
                    key={item.key}
                    className="rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-2.5 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-[#111018]">{item.label}</p>
                        <p className="text-[11px] text-[#717082]">
                          {item.billingLabel}
                          {item.pricingStatus === "priced"
                            ? ` · ${formatInr(item.unitPriceInr)} × ${item.quantity}`
                            : ""}
                        </p>
                      </div>
                      <span className="font-mono font-bold text-[#6D28D9]">
                        {item.pricingStatus === "priced"
                          ? `${formatInr(item.lineTotalInr)}${
                              item.billingType === "monthly" ? "/mo" : ""
                            }`
                          : "As quoted"}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      {item.allowQuantity ? (
                        <div className="inline-flex items-center gap-1 rounded-md border border-[#D1CCE6] bg-white px-1 py-0.5">
                          <button
                            type="button"
                            aria-label={`Decrease ${item.label} in cart`}
                            onClick={() => updateQuantity(item.key, -1, item.maxQuantity)}
                            className="rounded p-0.5 text-[#4A4958] hover:bg-[#F4F0FF] cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-[1.25rem] text-center font-mono text-[11px] font-semibold text-[#111018]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase ${item.label} in cart`}
                            onClick={() => updateQuantity(item.key, 1, item.maxQuantity)}
                            className="rounded p-0.5 text-[#4A4958] hover:bg-[#F4F0FF] cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-[10px] text-[#717082]">Custom quote</span>
                      )}
                      <button
                        type="button"
                        aria-label={`Remove ${item.label} from cart`}
                        onClick={() => removeFromCart(item.key)}
                        className="text-[11px] font-medium text-red-700 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <dl className="mt-4 space-y-2.5 border-t border-[#E6E4F0] pt-4 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-[#4A4958]">Package Setup (One-Time)</dt>
              <dd className="font-semibold text-[#111018]">
                {formatInr(estimate.packageSetupFeeInr)}
              </dd>
            </div>
            {estimate.addonsOneTimeInr > 0 ? (
              <div className="flex items-center justify-between">
                <dt className="text-[#4A4958]">One-Time / Per-Item Add-Ons</dt>
                <dd className="font-semibold text-[#111018]">
                  {formatInr(estimate.addonsOneTimeInr)}
                </dd>
              </div>
            ) : null}
            <div className="flex items-center justify-between">
              <dt className="text-[#4A4958]">Package Monthly</dt>
              <dd className="font-semibold text-[#6D28D9]">
                {formatInr(estimate.packageMonthlyFeeInr)}/mo
              </dd>
            </div>
            {estimate.addonsMonthlyInr > 0 ? (
              <div className="flex items-center justify-between">
                <dt className="text-[#4A4958]">Recurring Monthly Add-Ons</dt>
                <dd className="font-semibold text-[#6D28D9]">
                  {formatInr(estimate.addonsMonthlyInr)}/mo
                </dd>
              </div>
            ) : null}

            <div className="flex items-center justify-between border-t border-[#E6E4F0] pt-3">
              <dt className="font-semibold text-[#111018]">First Payment (STARKVEN)</dt>
              <dd className="font-display text-lg font-bold text-[#111018]">
                {formatInr(estimate.firstPaymentTotalInr)}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="font-semibold text-[#4A4958]">Recurring Monthly</dt>
              <dd className="font-semibold text-[#6D28D9]">
                {formatInr(estimate.recurringMonthlyTotalInr)}/mo
              </dd>
            </div>
          </dl>

          <div className="mt-4 rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-3.5 text-xs space-y-1.5">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#4A4958]">
              Separate Client Expenses (Not STARKVEN Revenue)
            </p>
            <div className="flex items-center justify-between text-[#4A4958]">
              <span>Meta Ad Budget</span>
              <span className="font-semibold text-[#111018]">
                {formatInr(estimate.adBudgetInr)}/mo
              </span>
            </div>
            {estimate.domainFeeInr > 0 ? (
              <div className="flex items-center justify-between text-[#4A4958]">
                <span>Domain (One-Time)</span>
                <span className="font-semibold text-[#111018]">
                  {formatInr(estimate.domainFeeInr)}
                </span>
              </div>
            ) : null}
            {estimate.hostingMonthlyInr > 0 ? (
              <div className="flex items-center justify-between text-[#4A4958]">
                <span>Hosting (Monthly)</span>
                <span className="font-semibold text-[#111018]">
                  {formatInr(estimate.hostingMonthlyInr)}/mo
                </span>
              </div>
            ) : null}
          </div>

          <div className="mt-4 rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-3.5 text-xs text-[#4A4958]">
            <p>
              {currency !== "INR" && exchangeRates?.available
                ? `Converted from canonical INR via ${exchangeRates.source} (${exchangeRates.updatedAt ?? "cached"}).`
                : currency !== "INR"
                ? "Live exchange rates unavailable — displaying canonical INR."
                : "Canonical INR pricing. One-time charges are excluded from recurring monthly totals."}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
