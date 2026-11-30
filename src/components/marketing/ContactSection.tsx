"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Loader2,
  Mail,
  RotateCcw,
} from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { AGENCY_PACKAGES, type AgencyPackage } from "@/config/packages";
import {
  BUDGET_OPTIONS,
  CONTACT_SERVICE_OPTIONS,
  PACKAGE_INTEREST_OPTIONS,
  PREFERRED_CONTACT_METHODS,
  validateContactPayload,
  type ContactFieldErrors,
} from "@/lib/validation/contact";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

interface ContactSectionProps {
  initialPackage?: AgencyPackage | null;
}

type SubmissionState =
  | { kind: "idle" }
  | { kind: "submitting" }
  | {
    kind: "success";
    referenceId?: string;
    service: string;
    packageName?: string;
  }
  | {
    kind: "backend_unconfigured";
    message: string;
  }
  | { kind: "error"; message: string };

export function ContactSection({ initialPackage = null }: ContactSectionProps) {
  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [service, setService] = useState<string>(
    initialPackage ? "Multiple Services" : CONTACT_SERVICE_OPTIONS[0]
  );
  const [estimatedBudget, setEstimatedBudget] = useState<string>("");
  const [packageInterested, setPackageInterested] = useState<string>(
    initialPackage ? initialPackage.name : "Not decided"
  );
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [preferredContact, setPreferredContact] = useState<string>("Email");
  const [message, setMessage] = useState("");
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [companyWebsiteConfirm, setCompanyWebsiteConfirm] = useState("");
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});
  const [status, setStatus] = useState<SubmissionState>({ kind: "idle" });

  const activePackage =
    packageInterested !== "Not decided"
      ? AGENCY_PACKAGES.find((p) => p.name === packageInterested) ?? null
      : null;

  const mailtoSubject = encodeURIComponent(
    `Project Enquiry (${service}) — ${businessName || SITE_CONFIG.name}`
  );
  const mailtoBody = encodeURIComponent(
    [
      `Full Name: ${fullName || "(Not provided)"}`,
      `Business Name: ${businessName || "(Not provided)"}`,
      `Email: ${email || "(Not provided)"}`,
      `Phone: ${phone || "(Not provided)"}`,
      `Service: ${service}`,
      `Package Interested In: ${packageInterested}`,
      `Estimated Budget: ${estimatedBudget || "(Not selected)"}`,
      websiteUrl ? `Website URL: ${websiteUrl}` : null,
      `Preferred Contact: ${preferredContact}`,
      "",
      "Project Description:",
      message || "(Write your requirements here)",
    ]
      .filter(Boolean)
      .join("\n")
  );

  async function submitEnquiry() {
    if (status.kind === "submitting") return;

    const validation = validateContactPayload({
      fullName,
      businessName,
      email,
      phone,
      service,
      estimatedBudget,
      packageInterested,
      websiteUrl,
      preferredContact,
      message,
      privacyAccepted,
      companyWebsiteConfirm,
    });

    if (!validation.valid) {
      setFieldErrors(validation.errors);
      setStatus({
        kind: "error",
        message: "Please review the highlighted fields below.",
      });
      return;
    }

    setFieldErrors({});
    setStatus({ kind: "submitting" });

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validation.sanitized),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        code?: string;
        message?: string;
        referenceId?: string;
        errors?: ContactFieldErrors;
      };

      if (response.ok && data.ok) {
        setStatus({
          kind: "success",
          referenceId: data.referenceId,
          service: validation.sanitized.service,
          packageName: activePackage?.name,
        });
        return;
      }

      if (response.status === 400 && data.errors) {
        setFieldErrors(data.errors);
        setStatus({
          kind: "error",
          message: data.message ?? "Please check the highlighted fields.",
        });
        return;
      }

      if (response.status === 503 && data.code === "BACKEND_NOT_CONFIGURED") {
        setStatus({
          kind: "backend_unconfigured",
          message:
            data.message ??
            "Live database submission requires backend configuration.",
        });
        return;
      }

      setStatus({
        kind: "error",
        message:
          data.message ??
          "Unable to send your enquiry right now. Your entered information has been preserved.",
      });
    } catch {
      setStatus({
        kind: "error",
        message:
          "Network error while submitting your enquiry. Your form data has been preserved—please retry.",
      });
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitEnquiry();
  }

  return (
    <section
      id="contact"
      className="section-light-contrast scroll-mt-20 bg-white py-24 sm:py-32"
    >
      <Container size="wide">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <h2 className="text-chapter-title uppercase text-[#111018]">
                LET&apos;S GET
                <br />
                IN TOUCH
              </h2>

              <div className="mt-6 rounded-2xl border border-[#D1CCE6] bg-[#FAF9FE] p-5">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6D28D9]">
                  Direct Email Contact
                </p>
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="mt-1.5 inline-flex items-center gap-2 font-display text-base font-bold text-[#111018] hover:text-[#6D28D9] hover:underline sm:text-lg break-all"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#6D28D9]" aria-hidden="true" />
                  <span>{SITE_CONFIG.email}</span>
                </a>
                <p className="mt-2 text-xs text-[#4A4958]">
                  Prefer the structured form on the right so our team receives your
                  service, package preference, and approximate budget together.
                </p>
              </div>
            </div>

            <div className="mt-10 space-y-3 border-t border-[#E6E4F0] pt-6 text-xs leading-relaxed text-[#4A4958]">
              <p>{SITE_CONFIG.location}</p>
              <p>
                <strong className="text-[#111018]">Direct Agency Process:</strong> No
                account creation is required. After you submit your enquiry, STARKVEN
                reviews your requirements personally and confirms final scope and
                quotation directly with you.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            {activePackage ? (
              <div className="mb-6 rounded-2xl border border-[#D1CCE6] bg-[#F4F0FF] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#6D28D9]">
                    Selected Package · {activePackage.name}
                  </p>
                  <button
                    type="button"
                    onClick={() => setPackageInterested("Not decided")}
                    className="text-xs font-semibold text-[#4A4958] underline hover:text-[#111018] cursor-pointer"
                  >
                    Change to Not Decided
                  </button>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-x-6 gap-y-1 text-xs text-[#111018]">
                  <span>
                    Setup: <strong>{activePackage.setupFeeLabel}</strong>
                  </span>
                  <span>
                    Monthly: <strong className="text-[#6D28D9]">{activePackage.monthlyFeeLabel}/mo</strong>
                  </span>
                  <span>Includes 30 posts &amp; 10 reels / month</span>
                </div>
              </div>
            ) : null}

            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              {/* Honeypot anti-spam field */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="companyWebsiteConfirm">Leave this field empty</label>
                <input
                  id="companyWebsiteConfirm"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={companyWebsiteConfirm}
                  onChange={(e) => setCompanyWebsiteConfirm(e.target.value)}
                />
              </div>

              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-[#717082]">
                  Service Interested In *
                </span>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {CONTACT_SERVICE_OPTIONS.map((option) => {
                    const active = service === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setService(option)}
                        aria-pressed={active}
                        className={cn(
                          "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                          active
                            ? "border-[#6D28D9] bg-[#6D28D9] text-white"
                            : "border-[#D1CCE6] bg-white text-[#4A4958] hover:border-[#6D28D9]"
                        )}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
                {fieldErrors.service ? (
                  <p className="mt-1.5 text-xs text-red-600" role="alert">
                    {fieldErrors.service}
                  </p>
                ) : null}
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-full-name"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#717082]"
                  >
                    Full Name *
                  </label>
                  <input
                    id="contact-full-name"
                    type="text"
                    required
                    aria-invalid={Boolean(fieldErrors.fullName)}
                    aria-describedby={
                      fieldErrors.fullName ? "err-full-name" : undefined
                    }
                    placeholder="Your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="mt-2 w-full border-b border-[#D1CCE6] bg-transparent py-2.5 text-sm text-[#111018] placeholder:text-[#717082]/70 focus:border-[#6D28D9] focus:outline-none"
                  />
                  {fieldErrors.fullName ? (
                    <p
                      id="err-full-name"
                      className="mt-1.5 text-xs text-red-600"
                      role="alert"
                    >
                      {fieldErrors.fullName}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="contact-business-name"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#717082]"
                  >
                    Business Name *
                  </label>
                  <input
                    id="contact-business-name"
                    type="text"
                    required
                    aria-invalid={Boolean(fieldErrors.businessName)}
                    aria-describedby={
                      fieldErrors.businessName ? "err-business-name" : undefined
                    }
                    placeholder="Company or brand name"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="mt-2 w-full border-b border-[#D1CCE6] bg-transparent py-2.5 text-sm text-[#111018] placeholder:text-[#717082]/70 focus:border-[#6D28D9] focus:outline-none"
                  />
                  {fieldErrors.businessName ? (
                    <p
                      id="err-business-name"
                      className="mt-1.5 text-xs text-red-600"
                      role="alert"
                    >
                      {fieldErrors.businessName}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#717082]"
                  >
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={fieldErrors.email ? "err-email" : undefined}
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-2 w-full border-b border-[#D1CCE6] bg-transparent py-2.5 text-sm text-[#111018] placeholder:text-[#717082]/70 focus:border-[#6D28D9] focus:outline-none"
                  />
                  {fieldErrors.email ? (
                    <p id="err-email" className="mt-1.5 text-xs text-red-600" role="alert">
                      {fieldErrors.email}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#717082]"
                  >
                    Phone Number *
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    required
                    aria-invalid={Boolean(fieldErrors.phone)}
                    aria-describedby={fieldErrors.phone ? "err-phone" : undefined}
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-2 w-full border-b border-[#D1CCE6] bg-transparent py-2.5 text-sm text-[#111018] placeholder:text-[#717082]/70 focus:border-[#6D28D9] focus:outline-none"
                  />
                  {fieldErrors.phone ? (
                    <p id="err-phone" className="mt-1.5 text-xs text-red-600" role="alert">
                      {fieldErrors.phone}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-budget"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#717082]"
                  >
                    Estimated Budget *
                  </label>
                  <select
                    id="contact-budget"
                    value={estimatedBudget}
                    onChange={(e) => setEstimatedBudget(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.estimatedBudget)}
                    aria-describedby={
                      fieldErrors.estimatedBudget ? "err-budget" : undefined
                    }
                    className="mt-2 w-full border-b border-[#D1CCE6] bg-white py-2.5 text-sm text-[#111018] focus:border-[#6D28D9] focus:outline-none"
                  >
                    <option value="">Select your approximate budget</option>
                    {BUDGET_OPTIONS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.estimatedBudget ? (
                    <p id="err-budget" className="mt-1.5 text-xs text-red-600" role="alert">
                      {fieldErrors.estimatedBudget}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="contact-package-interest"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#717082]"
                  >
                    Package Interested In (Optional)
                  </label>
                  <select
                    id="contact-package-interest"
                    value={packageInterested}
                    onChange={(e) => setPackageInterested(e.target.value)}
                    className="mt-2 w-full border-b border-[#D1CCE6] bg-white py-2.5 text-sm text-[#111018] focus:border-[#6D28D9] focus:outline-none"
                  >
                    {PACKAGE_INTEREST_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-website"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#717082]"
                  >
                    Website URL (Optional)
                  </label>
                  <input
                    id="contact-website"
                    type="url"
                    aria-invalid={Boolean(fieldErrors.websiteUrl)}
                    aria-describedby={
                      fieldErrors.websiteUrl ? "err-website" : undefined
                    }
                    placeholder="https://yourcompany.com"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    className="mt-2 w-full border-b border-[#D1CCE6] bg-transparent py-2.5 text-sm text-[#111018] placeholder:text-[#717082]/70 focus:border-[#6D28D9] focus:outline-none"
                  />
                  {fieldErrors.websiteUrl ? (
                    <p
                      id="err-website"
                      className="mt-1.5 text-xs text-red-600"
                      role="alert"
                    >
                      {fieldErrors.websiteUrl}
                    </p>
                  ) : null}
                </div>

                <div>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-[#717082]">
                    Preferred Contact Method (Optional)
                  </span>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {PREFERRED_CONTACT_METHODS.map((method) => {
                      const active = preferredContact === method;
                      return (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setPreferredContact(method)}
                          aria-pressed={active}
                          className={cn(
                            "rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
                            active
                              ? "border-[#6D28D9] bg-[#F4F0FF] text-[#6D28D9]"
                              : "border-[#E6E4F0] bg-white text-[#4A4958]"
                          )}
                        >
                          {method}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#717082]"
                >
                  Project Description *
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  aria-invalid={Boolean(fieldErrors.message)}
                  aria-describedby={fieldErrors.message ? "err-message" : undefined}
                  placeholder="Describe your website, 30 posts + 10 reels goals, automation, or BI requirements (min 20 characters)..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-2 w-full border-b border-[#D1CCE6] bg-transparent py-2.5 text-sm text-[#111018] placeholder:text-[#717082]/70 focus:border-[#6D28D9] focus:outline-none"
                />
                {fieldErrors.message ? (
                  <p
                    id="err-message"
                    className="mt-1.5 text-xs text-red-600"
                    role="alert"
                  >
                    {fieldErrors.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[#4A4958] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={privacyAccepted}
                    onChange={(e) => setPrivacyAccepted(e.target.checked)}
                    aria-invalid={Boolean(fieldErrors.privacyAccepted)}
                    className="mt-0.5 h-4 w-4 accent-[#6D28D9]"
                  />
                  <span>
                    I acknowledge the{" "}
                    <Link
                      href="/privacy"
                      className="font-semibold text-[#6D28D9] underline"
                    >
                      Privacy Policy
                    </Link>{" "}
                    and consent to STARKVEN Technologies reviewing my project enquiry.
                  </span>
                </label>
                {fieldErrors.privacyAccepted ? (
                  <p className="mt-1.5 text-xs text-red-600" role="alert">
                    {fieldErrors.privacyAccepted}
                  </p>
                ) : null}
              </div>

              {status.kind === "error" ? (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-800 sm:text-sm"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <div className="space-y-2">
                    <p>{status.message}</p>
                    <button
                      type="button"
                      onClick={() => void submitEnquiry()}
                      className="inline-flex items-center gap-1 font-semibold underline cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Retry Submission</span>
                    </button>
                  </div>
                </div>
              ) : null}

              {status.kind === "backend_unconfigured" ? (
                <div
                  role="status"
                  className="rounded-2xl border border-[#D1CCE6] bg-[#F4F0FF] p-5 text-xs leading-relaxed text-[#111018] sm:text-sm space-y-3"
                >
                  <p className="font-display text-sm font-bold text-[#6D28D9]">
                    Validation Passed — Backend Storage Pending
                  </p>
                  <p className="text-[#4A4958]">{status.message}</p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <Button
                      href={`mailto:${SITE_CONFIG.email}?subject=${mailtoSubject}&body=${mailtoBody}`}
                      size="md"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      <span>Open Pre-Filled Email Draft</span>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="md"
                      onClick={() => void submitEnquiry()}
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      <span>Retry</span>
                    </Button>
                  </div>
                </div>
              ) : null}

              {status.kind === "success" ? (
                <div
                  role="status"
                  className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-xs text-emerald-900 sm:text-sm"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                  <div className="space-y-1">
                    <p className="font-bold">Enquiry received for {status.service}</p>
                    {status.packageName ? <p>Package: {status.packageName}</p> : null}
                    {status.referenceId ? (
                      <p className="font-mono text-xs">
                        Reference: {status.referenceId}
                      </p>
                    ) : null}
                    <p>Our team will respond via your preferred contact method.</p>
                  </div>
                </div>
              ) : null}

              <div className="pt-2">
                <Button
                  type="submit"
                  size="lg"
                  disabled={status.kind === "submitting"}
                  className="w-full justify-center"
                >
                  {status.kind === "submitting" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Validating &amp; Submitting...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Project Enquiry</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </Container>
    </section>
  );
}
