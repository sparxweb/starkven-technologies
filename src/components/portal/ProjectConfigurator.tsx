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
  AGENCY_PACKAGES,
  calculateProjectEstimate,
  CONFIGURATOR_REQUIREMENT_OPTIONS,
} from "@/config/configurator";
import { SUPPORTED_CURRENCIES, type SupportedCurrency } from "@/config/locale";
import { formatCanonicalInr } from "@/lib/currency/exchange-rates";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import {
  getLocalizedAdBudgetTiers,
  getLocalizedAddons,
  getLocalizedConfiguratorCategories,
  getLocalizedPackages,
} from "@/lib/i18n/catalog";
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
  const { language, locale, currency, setCurrency, exchangeRates, formatPrice, t } =
    usePreferences();
  const formatInr = (amount: number) => formatPrice(amount).display;
  const localizedPackages = useMemo(() => getLocalizedPackages(language), [language]);
  const localizedCategories = useMemo(
    () => getLocalizedConfiguratorCategories(language),
    [language]
  );
  const localizedAddons = useMemo(() => getLocalizedAddons(language), [language]);
  const localizedAdBudgetTiers = useMemo(
    () => getLocalizedAdBudgetTiers(language),
    [language]
  );
  const localizedAddonByKey = useMemo(
    () => new Map(localizedAddons.map((item) => [item.key, item])),
    [localizedAddons]
  );
  const localizedPkgById = useMemo(
    () => new Map(localizedPackages.map((pkg) => [pkg.id, pkg])),
    [localizedPackages]
  );
  const stepTitles: Record<number, string> = {
    1: t("configurator.step1Tab"),
    2: t("configurator.step2Tab"),
    3: t("configurator.step3Tab"),
    4: t("configurator.step4Tab"),
    5: t("configurator.step5Tab"),
  };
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
      setErrorMessage(t("configurator.errSelectPackageOrAddon"));
      return;
    }

    if (status === "submitted") {
      if (fullName.trim().length < 2) {
        setErrorMessage(t("configurator.errEnterFullName"));
        return;
      }
      const normalizedEmail = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizedEmail)) {
        setErrorMessage(t("configurator.errEnterValidEmail"));
        return;
      }
      if (!confirmationAccepted) {
        setErrorMessage(t("configurator.errAcceptConfirmation"));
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
            t("configurator.errUnableToSave")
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
      setErrorMessage(t("configurator.errNetworkSubmit"));
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  const displayPackageName = estimate.packageId
    ? localizedPkgById.get(estimate.packageId)?.name ?? estimate.packageName
    : t("configurator.customScopeTitle");

  if (submittedResult) {
    const emailNotice =
      submittedResult.emailStatus?.client.status === "sent"
        ? `${t("configurator.emailSentNotice")} ${submittedResult.emailStatus.client.recipient}.`
        : submittedResult.emailStatus?.client.status === "skipped_unconfigured"
        ? t("configurator.emailSkippedNotice")
        : submittedResult.emailStatus?.client.status === "failed"
        ? `${t("configurator.emailFailedNotice")} (${submittedResult.emailStatus.client.error ?? "provider error"}).`
        : null;

    return (
      <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E6E4F0] pb-5">
          <div>
            <div className="flex items-center gap-2 text-emerald-700">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              <span className="font-mono text-xs font-semibold uppercase tracking-wider">
                {submittedResult.status === "draft"
                  ? t("configurator.draftSaved")
                  : t("configurator.requestSubmitted")}
              </span>
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#111018]">
              {t("configurator.quoteTitle")}
            </h2>
            <p className="mt-1 text-xs text-[#4A4958]">
              {submittedResult.quoteRef ? (
                <>
                  {t("portal.quotationRefPrefix")}:{" "}
                  <strong className="font-mono text-[#111018]">
                    {submittedResult.quoteRef}
                  </strong>{" "}
                  ·{" "}
                </>
              ) : null}
              Date:{" "}
              {new Date(submittedResult.submittedAt).toLocaleDateString(locale, {
                dateStyle: "medium",
              })}
            </p>
          </div>
          <span className="rounded-full border border-amber-300 bg-amber-50 px-3.5 py-1 font-mono text-xs font-bold uppercase text-amber-900">
            {t("configurator.paymentStatusUnpaid")}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-4 text-xs">
          <div className="space-y-1">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6D28D9]">
              {t("configurator.clientDetailsHeading")}
            </p>
            <p className="font-semibold text-[#111018]">
              {fullName || t("admin.customerFallback")}
            </p>
            <p className="text-[#4A4958]">{email}</p>
            {businessName ? <p className="text-[#4A4958]">{businessName}</p> : null}
            {phone ? (
              <p className="text-[#4A4958]">
                {t("admin.phoneLabel")}: {phone}
              </p>
            ) : null}
          </div>
          <div className="space-y-1">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6D28D9]">
              {t("configurator.selectedPackageHeading")}
            </p>
            <p className="font-semibold text-[#111018]">{displayPackageName}</p>
            <p className="text-[#4A4958]">
              {t("configurator.setupLabel")}: {formatInr(estimate.packageSetupFeeInr)} ·{" "}
              {t("configurator.monthlyLabel")}: {formatInr(estimate.packageMonthlyFeeInr)}/mo
            </p>
          </div>
        </div>

        {estimate.selectedItems.length > 0 ? (
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#4A4958]">
              {t("portal.itemizedAddonsHeading")}
            </p>
            <ul className="mt-2 space-y-1.5 text-xs">
              {estimate.selectedItems.map((item) => {
                const loc = localizedAddonByKey.get(item.key);
                return (
                  <li
                    key={item.key}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E6E4F0] px-3 py-2"
                  >
                    <span className="text-[#111018]">
                      <strong>{loc?.label ?? item.label}</strong> (
                      {loc?.billingLabel ?? item.billingLabel} × {item.quantity})
                    </span>
                    <span className="font-mono font-semibold text-[#6D28D9]">
                      {item.pricingStatus === "priced"
                        ? `${formatInr(item.lineTotalInr)}${
                            item.billingType === "monthly" ? "/mo" : ""
                          }`
                        : t("configurator.customQuotationLabel")}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}

        <div className="grid gap-3 sm:grid-cols-3 text-sm">
          <div className="rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-3.5">
            <p className="text-xs text-[#4A4958]">{t("portal.firstPaymentStarkven")}</p>
            <p className="mt-1 font-display text-xl font-bold text-[#111018]">
              {formatInr(estimate.firstPaymentTotalInr)}
            </p>
          </div>
          <div className="rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-3.5">
            <p className="text-xs text-[#4A4958]">{t("admin.recurringMonthlyLabel")}</p>
            <p className="mt-1 font-display text-xl font-bold text-[#6D28D9]">
              {formatInr(estimate.recurringMonthlyTotalInr)}/mo
            </p>
          </div>
          <div className="rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-3.5">
            <p className="text-xs text-[#4A4958]">{t("admin.adBudgetSeparate")}</p>
            <p className="mt-1 font-display text-xl font-bold text-[#111018]">
              {formatInr(estimate.adBudgetInr)}/mo
            </p>
          </div>
        </div>

        <p className="text-xs text-[#4A4958]">{t("configurator.taxReviewNote")}</p>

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
              <span>{t("admin.downloadQuotationPdf")}</span>
            </a>
          ) : null}
          <Button href="/portal/requests" size="md">
            {t("configurator.viewMyRequests")}
          </Button>
          {submittedResult.quotationId ? (
            <Button
              href={`/portal/requests/${submittedResult.quotationId}`}
              variant="outline"
              size="md"
            >
              {t("configurator.viewQuotationDetails")}
            </Button>
          ) : null}
          <Button type="button" variant="outline" size="md" onClick={handleReset}>
            {t("configurator.configureAnother")}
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
              {t("configurator.eyebrow")}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#111018]">
              {t("configurator.title")}
            </h1>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D1CCE6] px-3.5 py-1.5 text-xs font-semibold text-[#4A4958] transition-colors hover:border-[#6D28D9] hover:text-[#6D28D9] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("configurator.reset")}</span>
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
                  <span className="truncate">{stepTitles[item.id] ?? item.title}</span>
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
                {t("configurator.step1Heading")}
              </h2>
              <p className="text-sm text-[#4A4958]">{t("configurator.step1Desc")}</p>

              <div className="grid gap-4 md:grid-cols-3">
                {localizedPackages.map((pkg) => {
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
                          {t("configurator.setupLabel")}: {formatInr(pkg.setupFeeInr)}
                        </p>
                        <p className="font-semibold text-[#6D28D9]">
                          {t("configurator.monthlyLabel")}: {formatInr(pkg.monthlyFeeInr)}/mo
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
                    {t("configurator.customScopeTitle")}
                  </p>
                  <p className="text-xs text-[#4A4958]">
                    {t("configurator.customScopeDesc")}
                  </p>
                </div>
                <span className="rounded-full bg-white px-3 py-1 font-mono text-[11px] font-semibold text-[#6D28D9]">
                  {t("configurator.customQuoteBadge")}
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
                    {t("configurator.step2Heading")}
                  </h2>
                  <p className="mt-1 text-sm text-[#4A4958]">
                    {t("configurator.step2Desc")}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D1CCE6] bg-[#F4F0FF] px-3 py-1 font-mono text-xs font-semibold text-[#6D28D9]">
                  <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {estimate.selectedItems.length}{" "}
                    {estimate.selectedItems.length === 1
                      ? t("configurator.itemSingular")
                      : t("configurator.itemPlural")}{" "}
                    {t("configurator.inCart")}
                  </span>
                </span>
              </div>

              {localizedCategories.map((category) => {
                const items = localizedAddons.filter(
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
                                        {t("configurator.selectedBadge")}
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
                                      : t("configurator.customQuotationLabel")}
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
                                    {t("configurator.subtotalLabel")}: {formatInr(subtotalInr)}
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
                                      ? t("configurator.quotedBeforeWork")
                                      : t("configurator.selectToSetQty")}
                                  </span>
                                )}

                                {inCart ? (
                                  <button
                                    type="button"
                                    onClick={() => removeFromCart(item.key)}
                                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50 cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>{t("configurator.removeBtn")}</span>
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => addToCart(item.key)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-[#6D28D9] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#5B21B6] cursor-pointer"
                                  >
                                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>{t("configurator.addToCartBtn")}</span>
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
                  {t("configurator.step3Heading")}
                </h2>
                <p className="mt-1 text-sm text-[#4A4958]">
                  {t("configurator.step3Desc")}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {localizedAdBudgetTiers.map((tier) => {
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
                  label={t("configurator.customAdBudgetLabel")}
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
                  label={t("configurator.targetPlatformsLabel")}
                  name="adBudgetNote"
                  placeholder={t("configurator.targetPlatformsPlaceholder")}
                  value={adBudgetNote}
                  onChange={(e) => setAdBudgetNote(e.target.value)}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2 border-t border-[#E6E4F0] pt-4">
                <Input
                  label={t("configurator.domainFeeLabel")}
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
                  label={t("configurator.hostingFeeLabel")}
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
                  {t("configurator.step4Heading")}
                </h2>
                <p className="mt-1 text-sm text-[#4A4958]">
                  {t("configurator.step4Desc")}
                </p>
              </div>

              <div className="rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6E4F0] pb-3">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[#6D28D9]">
                      {t("configurator.selectedScopeLabel")}
                    </p>
                    <p className="font-display text-lg font-bold text-[#111018]">
                      {displayPackageName}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#F4F0FF] px-3 py-1 font-mono text-[11px] font-semibold text-[#6D28D9]">
                    {currency} (
                    {exchangeRates?.available
                      ? t("configurator.liveRate")
                      : t("configurator.canonicalInr")}
                    )
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-3 text-sm">
                  <div className="rounded-lg border border-[#E6E4F0] bg-white p-3.5">
                    <p className="text-xs text-[#4A4958]">
                      {t("configurator.starkvenFirstPayment")}
                    </p>
                    <p className="mt-1 font-display text-xl font-bold text-[#111018]">
                      {formatInr(estimate.firstPaymentTotalInr)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#717082]">
                      {t("configurator.setupLabel")} ({formatInr(estimate.packageSetupFeeInr)}) +{" "}
                      {formatInr(estimate.packageMonthlyFeeInr)}
                      {estimate.addonsOneTimeInr > 0
                        ? ` + ${formatInr(estimate.addonsOneTimeInr)}`
                        : ""}
                      {estimate.addonsMonthlyInr > 0
                        ? ` + ${formatInr(estimate.addonsMonthlyInr)}`
                        : ""}
                    </p>
                    {currency !== "INR" ? (
                      <p className="mt-0.5 text-[11px] text-[#717082]">
                        Base: {formatCanonicalInr(estimate.firstPaymentTotalInr, locale)}
                      </p>
                    ) : null}
                  </div>
                  <div className="rounded-lg border border-[#E6E4F0] bg-white p-3.5">
                    <p className="text-xs text-[#4A4958]">
                      {t("configurator.starkvenRecurringMonthly")}
                    </p>
                    <p className="mt-1 font-display text-xl font-bold text-[#6D28D9]">
                      {formatInr(estimate.recurringMonthlyTotalInr)}/mo
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#717082]">
                      {t("admin.thPackage")} ({formatInr(estimate.packageMonthlyFeeInr)})
                      {estimate.addonsMonthlyInr > 0
                        ? ` + ${formatInr(estimate.addonsMonthlyInr)}`
                        : ""}
                    </p>
                    {currency !== "INR" ? (
                      <p className="mt-0.5 text-[11px] text-[#717082]">
                        Base: {formatCanonicalInr(estimate.recurringMonthlyTotalInr, locale)}/mo
                      </p>
                    ) : null}
                  </div>
                  <div className="rounded-lg border border-[#E6E4F0] bg-white p-3.5">
                    <p className="text-xs text-[#4A4958]">
                      {t("admin.adBudgetSeparate")}
                    </p>
                    <p className="mt-1 font-display text-xl font-bold text-[#111018]">
                      {formatInr(estimate.adBudgetInr)}/mo
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#717082]">
                      {t("configurator.adBudgetPaidToMeta")}
                    </p>
                  </div>
                </div>

                {(estimate.domainFeeInr > 0 || estimate.hostingMonthlyInr > 0) ? (
                  <div className="rounded-lg border border-[#E6E4F0] bg-white px-4 py-3 text-xs text-[#4A4958]">
                    <span className="font-semibold text-[#111018]">
                      {t("configurator.thirdPartyExpenses")}:{" "}
                    </span>
                    {estimate.domainFeeInr > 0
                      ? `${t("configurator.domainOneTime")} ${formatInr(estimate.domainFeeInr)}`
                      : ""}
                    {estimate.domainFeeInr > 0 && estimate.hostingMonthlyInr > 0 ? " · " : ""}
                    {estimate.hostingMonthlyInr > 0
                      ? `${t("configurator.hostingMonthly")} ${formatInr(estimate.hostingMonthlyInr)}/mo`
                      : ""}
                  </div>
                ) : null}

                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#4A4958]">
                    {t("configurator.selectedAddonsCart")} ({estimate.selectedItems.length})
                  </p>
                  {estimate.selectedItems.length === 0 ? (
                    <p className="mt-1 text-xs text-[#4A4958]">
                      {t("configurator.noAddonsSelected")}
                    </p>
                  ) : (
                    <ul className="mt-2 space-y-1.5 text-xs">
                      {estimate.selectedItems.map((item) => {
                        const loc = localizedAddonByKey.get(item.key);
                        return (
                          <li
                            key={item.key}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E6E4F0] bg-white px-3 py-2"
                          >
                            <div>
                              <span className="font-medium text-[#111018]">
                                {loc?.label ?? item.label}
                              </span>
                              <span className="ml-2 font-mono text-[11px] text-[#717082]">
                                ({loc?.billingLabel ?? item.billingLabel}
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
                                : t("configurator.customQuotationLabel")}
                            </span>
                          </li>
                        );
                      })}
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
                  {t("configurator.step5Heading")}
                </h2>
                <p className="mt-1 text-sm text-[#4A4958]">
                  {t("configurator.step5Desc")}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label={t("configurator.fullNameLabel")}
                  name="fullName"
                  placeholder={t("configurator.fullNamePlaceholder")}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
                <Input
                  label={t("configurator.emailLabel")}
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
                  label={t("configurator.businessNameLabel")}
                  name="businessName"
                  placeholder={t("configurator.businessNamePlaceholder")}
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                />
                <Input
                  label={t("configurator.phoneLabel")}
                  name="phone"
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <Input
                label={t("configurator.websiteLabel")}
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
                  {t("configurator.notesLabel")}
                </label>
                <textarea
                  id="project-notes"
                  name="notes"
                  rows={4}
                  placeholder={t("configurator.notesPlaceholder")}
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
                <span>{t("configurator.confirmUnpaidNotice")}</span>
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
                      <span>{t("configurator.submittingBtn")}</span>
                    </>
                  ) : (
                    <span>{t("configurator.submitBtn")}</span>
                  )}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  disabled={submitting}
                  onClick={() => submitProjectRequest("draft")}
                >
                  {t("configurator.saveDraftBtn")}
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
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              <span>{t("configurator.backBtn")}</span>
            </Button>

            {step < 5 ? (
              <Button
                type="button"
                size="sm"
                onClick={() => setStep((s) => Math.min(5, s + 1))}
              >
                <span>{t("configurator.continueBtn")}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </Button>
            ) : (
              <span className="font-mono text-[11px] text-[#4A4958]">
                {t("configurator.stepCounter")}
              </span>
            )}
          </div>
        </div>

        {/* Light Theme Live Cart & Scope Summary Panel */}
        <aside className="rounded-2xl border border-[#E6E4F0] bg-white p-6 xl:col-span-4 h-fit">
          <div className="flex items-center justify-between gap-2">
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
              <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {t("configurator.liveCart")} ({estimate.selectedItems.length})
              </span>
            </p>
            <select
              aria-label={t("configurator.displayCurrencyAria")}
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
            {displayPackageName}
          </h3>
          {estimate.packageId ? (
            <p className="mt-0.5 text-[11px] text-[#4A4958]">
              {t("configurator.includesBanner")}
            </p>
          ) : null}

          {/* Cart Items */}
          <div className="mt-4 border-t border-[#E6E4F0] pt-4">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#4A4958]">
              {t("configurator.selectedAddonsCart")}
            </p>
            {estimate.selectedItems.length === 0 ? (
              <p className="mt-2 text-xs text-[#717082]">
                {t("configurator.noCartItems")}
              </p>
            ) : (
              <ul className="mt-2 space-y-2">
                {estimate.selectedItems.map((item) => {
                  const loc = localizedAddonByKey.get(item.key);
                  return (
                    <li
                      key={item.key}
                      className="rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-2.5 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-[#111018]">
                            {loc?.label ?? item.label}
                          </p>
                          <p className="text-[11px] text-[#717082]">
                            {loc?.billingLabel ?? item.billingLabel}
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
                            : t("portal.asQuoted")}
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
                          <span className="text-[10px] text-[#717082]">
                            {t("configurator.customQuoteBadge")}
                          </span>
                        )}
                        <button
                          type="button"
                          aria-label={`Remove ${item.label} from cart`}
                          onClick={() => removeFromCart(item.key)}
                          className="text-[11px] font-medium text-red-700 hover:underline cursor-pointer"
                        >
                          {t("configurator.removeBtn")}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <dl className="mt-4 space-y-2.5 border-t border-[#E6E4F0] pt-4 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-[#4A4958]">{t("configurator.packageSetupOneTime")}</dt>
              <dd className="font-semibold text-[#111018]">
                {formatInr(estimate.packageSetupFeeInr)}
              </dd>
            </div>
            {estimate.addonsOneTimeInr > 0 ? (
              <div className="flex items-center justify-between">
                <dt className="text-[#4A4958]">{t("configurator.oneTimeAddons")}</dt>
                <dd className="font-semibold text-[#111018]">
                  {formatInr(estimate.addonsOneTimeInr)}
                </dd>
              </div>
            ) : null}
            <div className="flex items-center justify-between">
              <dt className="text-[#4A4958]">{t("admin.packageMonthly")}</dt>
              <dd className="font-semibold text-[#6D28D9]">
                {formatInr(estimate.packageMonthlyFeeInr)}/mo
              </dd>
            </div>
            {estimate.addonsMonthlyInr > 0 ? (
              <div className="flex items-center justify-between">
                <dt className="text-[#4A4958]">{t("configurator.recurringAddons")}</dt>
                <dd className="font-semibold text-[#6D28D9]">
                  {formatInr(estimate.addonsMonthlyInr)}/mo
                </dd>
              </div>
            ) : null}

            <div className="flex items-center justify-between border-t border-[#E6E4F0] pt-3">
              <dt className="font-semibold text-[#111018]">
                {t("portal.firstPaymentStarkven")}
              </dt>
              <dd className="font-display text-lg font-bold text-[#111018]">
                {formatInr(estimate.firstPaymentTotalInr)}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="font-semibold text-[#4A4958]">
                {t("admin.recurringMonthlyLabel")}
              </dt>
              <dd className="font-semibold text-[#6D28D9]">
                {formatInr(estimate.recurringMonthlyTotalInr)}/mo
              </dd>
            </div>
          </dl>

          <div className="mt-4 rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-3.5 text-xs space-y-1.5">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#4A4958]">
              {t("configurator.separateExpensesHeading")}
            </p>
            <div className="flex items-center justify-between text-[#4A4958]">
              <span>{t("configurator.metaAdBudget")}</span>
              <span className="font-semibold text-[#111018]">
                {formatInr(estimate.adBudgetInr)}/mo
              </span>
            </div>
            {estimate.domainFeeInr > 0 ? (
              <div className="flex items-center justify-between text-[#4A4958]">
                <span>{t("configurator.domainRow")}</span>
                <span className="font-semibold text-[#111018]">
                  {formatInr(estimate.domainFeeInr)}
                </span>
              </div>
            ) : null}
            {estimate.hostingMonthlyInr > 0 ? (
              <div className="flex items-center justify-between text-[#4A4958]">
                <span>{t("configurator.hostingRow")}</span>
                <span className="font-semibold text-[#111018]">
                  {formatInr(estimate.hostingMonthlyInr)}/mo
                </span>
              </div>
            ) : null}
          </div>

          <div className="mt-4 rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-3.5 text-xs text-[#4A4958]">
            <p>
              {currency !== "INR" && exchangeRates?.available
                ? `(${currency}) ${exchangeRates.source} (${exchangeRates.updatedAt ?? "cached"})`
                : currency !== "INR"
                ? t("configurator.ratesUnavailable")
                : t("configurator.canonicalFooterNote")}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
