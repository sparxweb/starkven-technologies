"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import {
  BUDGET_OPTIONS,
  CONTACT_SERVICE_OPTIONS,
  PACKAGE_INTEREST_OPTIONS,
  PREFERRED_CONTACT_METHODS,
  validateContactPayload,
  type ContactFieldErrors,
} from "@/lib/validation/contact";

interface ContactFormProps {
  sourcePage?: string;
  defaultFullName?: string;
  defaultEmail?: string;
}

export function ContactForm({
  sourcePage = "/contact",
  defaultFullName = "",
  defaultEmail = "",
}: ContactFormProps) {
  const { language, t } = usePreferences();

  const [fullName, setFullName] = useState(defaultFullName);
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState(defaultEmail);
  const [phone, setPhone] = useState("");
  const [service, setService] = useState<string>(CONTACT_SERVICE_OPTIONS[0]);
  const [packageInterested, setPackageInterested] = useState<string>(
    PACKAGE_INTEREST_OPTIONS[0]
  );
  const [estimatedBudget, setEstimatedBudget] = useState<string>(BUDGET_OPTIONS[1]);
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [preferredContact, setPreferredContact] = useState<string>(
    PREFERRED_CONTACT_METHODS[0]
  );
  const [message, setMessage] = useState("");
  const [privacyAccepted, setPrivacyAccepted] = useState(true);
  const [honeypot, setHoneypot] = useState("");

  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError("");

    const check = validateContactPayload({
      fullName,
      businessName,
      email,
      phone,
      service,
      packageInterested,
      estimatedBudget,
      websiteUrl,
      preferredContact,
      message,
      privacyAccepted,
      companyWebsiteConfirm: honeypot,
    });

    if (!check.valid) {
      setFieldErrors(check.errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...check.sanitized,
          sourcePage,
          preferredLanguage: language,
          companyWebsiteConfirm: honeypot,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        enquiryId?: string;
        message?: string;
        errors?: ContactFieldErrors;
      };

      if (!res.ok || !json.ok) {
        if (json.errors) setFieldErrors(json.errors);
        setServerError(json.message || t("contactForm.serverError"));
      } else {
        setSubmittedRef(json.enquiryId || "OK");
      }
    } catch {
      setServerError(t("contactForm.networkError"));
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedRef) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 space-y-3 text-emerald-950">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-emerald-700" aria-hidden="true" />
          <h3 className="font-display text-lg font-bold">{t("contactForm.successTitle")}</h3>
        </div>
        <p className="text-sm">{t("contactForm.successBody")}</p>
        <p className="font-mono text-xs text-emerald-800">Ref: {submittedRef}</p>
        <button
          type="button"
          onClick={() => {
            setSubmittedRef(null);
            setMessage("");
          }}
          className="rounded-full bg-[#111018] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2a273a] cursor-pointer"
        >
          {t("contactForm.sendAnotherBtn")}
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#E6E4F0] bg-[#FAF9FE] p-6 sm:p-8 space-y-4 text-xs"
      noValidate
    >
      <div>
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6D28D9]">
          {t("contactForm.eyebrow")}
        </p>
        <h3 className="mt-1 font-display text-xl font-bold text-[#111018]">
          {t("contactForm.title")}
        </h3>
        <p className="mt-1 text-xs text-[#4A4958]">{t("contactForm.subtitle")}</p>
      </div>

      {/* Honeypot anti-spam trap */}
      <input
        type="text"
        name="companyWebsiteConfirm"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      {serverError ? (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-red-900">
          {serverError}
        </div>
      ) : null}

      <div className="grid gap-3.5 sm:grid-cols-2">
        <div>
          <label className="mb-1 block font-semibold text-[#111018]">
            {t("contactForm.fullNameLabel")} *
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-xl border border-[#D1CCE6] bg-white px-3.5 py-2.5 text-sm text-[#111018] focus:border-[#6D28D9] focus:outline-none"
          />
          {fieldErrors.fullName ? (
            <p className="mt-1 text-[11px] text-red-700">{fieldErrors.fullName}</p>
          ) : null}
        </div>

        <div>
          <label className="mb-1 block font-semibold text-[#111018]">
            {t("contactForm.businessNameLabel")}
          </label>
          <input
            type="text"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            className="w-full rounded-xl border border-[#D1CCE6] bg-white px-3.5 py-2.5 text-sm text-[#111018] focus:border-[#6D28D9] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block font-semibold text-[#111018]">
            {t("contactForm.emailLabel")} *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-[#D1CCE6] bg-white px-3.5 py-2.5 text-sm text-[#111018] focus:border-[#6D28D9] focus:outline-none"
          />
          {fieldErrors.email ? (
            <p className="mt-1 text-[11px] text-red-700">{fieldErrors.email}</p>
          ) : null}
        </div>

        <div>
          <label className="mb-1 block font-semibold text-[#111018]">
            {t("contactForm.phoneLabel")} *
          </label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
            className="w-full rounded-xl border border-[#D1CCE6] bg-white px-3.5 py-2.5 text-sm text-[#111018] focus:border-[#6D28D9] focus:outline-none"
          />
          {fieldErrors.phone ? (
            <p className="mt-1 text-[11px] text-red-700">{fieldErrors.phone}</p>
          ) : null}
        </div>

        <div>
          <label className="mb-1 block font-semibold text-[#111018]">
            {t("contactForm.serviceLabel")}
          </label>
          <select
            value={service}
            onChange={(e) => setService(e.target.value)}
            className="w-full rounded-xl border border-[#D1CCE6] bg-white px-3.5 py-2.5 text-sm text-[#111018] focus:border-[#6D28D9] focus:outline-none"
          >
            {CONTACT_SERVICE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block font-semibold text-[#111018]">
            {t("contactForm.budgetLabel")}
          </label>
          <select
            value={estimatedBudget}
            onChange={(e) => setEstimatedBudget(e.target.value)}
            className="w-full rounded-xl border border-[#D1CCE6] bg-white px-3.5 py-2.5 text-sm text-[#111018] focus:border-[#6D28D9] focus:outline-none"
          >
            {BUDGET_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block font-semibold text-[#111018]">
            {t("contactForm.packageLabel")}
          </label>
          <select
            value={packageInterested}
            onChange={(e) => setPackageInterested(e.target.value)}
            className="w-full rounded-xl border border-[#D1CCE6] bg-white px-3.5 py-2.5 text-sm text-[#111018] focus:border-[#6D28D9] focus:outline-none"
          >
            {PACKAGE_INTEREST_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block font-semibold text-[#111018]">
            {t("contactForm.preferredContactLabel")}
          </label>
          <select
            value={preferredContact}
            onChange={(e) => setPreferredContact(e.target.value)}
            className="w-full rounded-xl border border-[#D1CCE6] bg-white px-3.5 py-2.5 text-sm text-[#111018] focus:border-[#6D28D9] focus:outline-none"
          >
            {PREFERRED_CONTACT_METHODS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block font-semibold text-[#111018]">
            {t("contactForm.websiteLabel")}
          </label>
          <input
            type="url"
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
            placeholder="https://example.com"
            className="w-full rounded-xl border border-[#D1CCE6] bg-white px-3.5 py-2.5 text-sm text-[#111018] focus:border-[#6D28D9] focus:outline-none"
          />
          {fieldErrors.websiteUrl ? (
            <p className="mt-1 text-[11px] text-red-700">{fieldErrors.websiteUrl}</p>
          ) : null}
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block font-semibold text-[#111018]">
            {t("contactForm.messageLabel")} *
          </label>
          <textarea
            required
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full rounded-xl border border-[#D1CCE6] bg-white px-3.5 py-2.5 text-sm text-[#111018] focus:border-[#6D28D9] focus:outline-none"
          />
          {fieldErrors.message ? (
            <p className="mt-1 text-[11px] text-red-700">{fieldErrors.message}</p>
          ) : null}
        </div>
      </div>

      <label className="flex items-start gap-2 text-xs text-[#4A4958] cursor-pointer">
        <input
          type="checkbox"
          checked={privacyAccepted}
          onChange={(e) => setPrivacyAccepted(e.target.checked)}
          className="mt-0.5 h-3.5 w-3.5 rounded border-[#D1CCE6]"
        />
        <span>
          {t("contactForm.privacyConsentPrefix")}{" "}
          <a href="/privacy" className="text-[#6D28D9] underline">
            {t("legal.privacyTitle")}
          </a>
        </span>
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 rounded-full bg-[#6D28D9] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#5B21B6] disabled:opacity-50 cursor-pointer"
      >
        {submitting ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
        ) : (
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        <span>
          {submitting ? t("contactForm.submittingBtn") : t("contactForm.submitBtn")}
        </span>
      </button>
    </form>
  );
}
