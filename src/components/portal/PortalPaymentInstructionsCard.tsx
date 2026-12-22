import Image from "next/image";
import { AlertTriangle, ExternalLink, QrCode, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { formatInr } from "@/lib/billing/status";
import type { StructuredPaymentDetails } from "@/lib/email/quotations";

function safeUrl(raw: string | null | undefined): string | null {
  const s = (raw || "").trim();
  if (!s) return null;
  try {
    const parsed = new URL(s);
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? parsed.toString()
      : null;
  } catch {
    return null;
  }
}

interface PortalPaymentInstructionsCardProps {
  heading: string;
  amountLabel: string;
  deadlineLabel: string;
  fallbackMethodLabel: string;
  locale: string;
  quoteRef?: string;
  customerName?: string;
  businessName?: string;
  packageName?: string;
  totalQuotationInr?: number;
  amountPayableInr: number;
  method?: string;
  deadline?: string | null;
  version?: number;
  sentAt?: string | null;
  instructions: string;
  details?: StructuredPaymentDetails | null;
  qrImageSrc?: string | null;
  qrLabel?: string | null;
  googleFormUrl?: string | null;
  googleFormConfigured?: boolean;
  googleFormWarning?: string | null;
  isPaid?: boolean;
}

export function PortalPaymentInstructionsCard({
  heading,
  amountLabel,
  deadlineLabel,
  fallbackMethodLabel,
  locale,
  quoteRef,
  customerName,
  businessName,
  packageName,
  totalQuotationInr,
  amountPayableInr,
  method,
  deadline,
  version,
  sentAt,
  instructions,
  details,
  qrImageSrc,
  qrLabel,
  googleFormUrl,
  googleFormConfigured = false,
  googleFormWarning = null,
  isPaid = false,
}: PortalPaymentInstructionsCardProps) {
  const d = details ?? {};
  const paymentLink = safeUrl(d.paymentLinkUrl);
  const safeGoogleFormHref = safeUrl(googleFormUrl);

  return (
    <div className="rounded-xl border border-[#C4B5FD] bg-[#F4F0FF] p-5 text-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D9CEFF] pb-3">
        <div className="flex flex-wrap items-center gap-3">
          <BrandLogo size="xs" />
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#6D28D9]">
              {heading} ({method || fallbackMethodLabel})
              {version ? ` · v${version}` : ""}
            </p>
            {quoteRef ? (
              <p className="font-mono text-[11px] text-[#111018]">
                Ref: <strong>{quoteRef}</strong>
                {packageName ? ` · ${packageName}` : ""}
              </p>
            ) : null}
          </div>
        </div>
        {sentAt ? (
          <span className="font-mono text-[10px] text-[#4A4958]">
            Issued: {new Date(sentAt).toLocaleString(locale)}
          </span>
        ) : null}
      </div>

      <div className="grid gap-3 sm:grid-cols-3 rounded-xl border border-[#E6E4F0] bg-white p-3.5">
        {customerName || businessName ? (
          <div>
            <p className="text-[10px] uppercase text-[#4A4958]">Client</p>
            <p className="font-semibold text-[#111018]">{customerName || "Customer"}</p>
            {businessName ? <p className="text-[11px] text-[#4A4958]">{businessName}</p> : null}
          </div>
        ) : null}
        {typeof totalQuotationInr === "number" ? (
          <div>
            <p className="text-[10px] uppercase text-[#4A4958]">Total Quotation Amount</p>
            <p className="font-display text-sm font-bold text-[#111018]">
              {formatInr(totalQuotationInr, locale)}
            </p>
          </div>
        ) : null}
        <div>
          <p className="text-[10px] uppercase text-[#6D28D9]">{amountLabel}</p>
          <p className="font-display text-base font-bold text-[#6D28D9]">
            {formatInr(amountPayableInr, locale)}
          </p>
          {deadline ? (
            <p className="text-[11px] text-[#4A4958]">
              {deadlineLabel}: {deadline}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-12 items-start">
        <div className={`${qrImageSrc ? "md:col-span-8" : "md:col-span-12"} space-y-2.5`}>
          {(d.upiId ||
            d.upiPayeeName ||
            d.bankAccountName ||
            d.bankAccountNumber ||
            d.bankIfscCode ||
            d.bankName ||
            d.referenceNote ||
            paymentLink) ? (
            <div className="rounded-xl border border-[#E6E4F0] bg-white p-3.5 grid gap-2 sm:grid-cols-2">
              {d.upiId ? (
                <div>
                  <p className="text-[10px] uppercase text-[#4A4958]">Merchant UPI ID</p>
                  <p className="font-mono font-bold text-[#111018] break-all">{d.upiId}</p>
                </div>
              ) : null}
              {d.upiPayeeName ? (
                <div>
                  <p className="text-[10px] uppercase text-[#4A4958]">UPI Payee Name</p>
                  <p className="font-semibold text-[#111018]">{d.upiPayeeName}</p>
                </div>
              ) : null}
              {d.bankAccountName ? (
                <div>
                  <p className="text-[10px] uppercase text-[#4A4958]">Beneficiary Account Holder</p>
                  <p className="font-semibold text-[#111018]">{d.bankAccountName}</p>
                </div>
              ) : null}
              {d.bankAccountNumber ? (
                <div>
                  <p className="text-[10px] uppercase text-[#4A4958]">Account Number</p>
                  <p className="font-mono font-bold text-[#111018]">{d.bankAccountNumber}</p>
                </div>
              ) : null}
              {d.bankIfscCode ? (
                <div>
                  <p className="text-[10px] uppercase text-[#4A4958]">IFSC / Routing Code</p>
                  <p className="font-mono font-bold text-[#111018]">{d.bankIfscCode}</p>
                </div>
              ) : null}
              {d.bankName ? (
                <div>
                  <p className="text-[10px] uppercase text-[#4A4958]">Bank &amp; Branch</p>
                  <p className="font-medium text-[#111018]">
                    {d.bankName}
                    {d.bankBranch ? ` (${d.bankBranch})` : ""}
                  </p>
                </div>
              ) : null}
              {d.referenceNote ? (
                <div>
                  <p className="text-[10px] uppercase text-[#4A4958]">Required Payment Remark</p>
                  <p className="font-mono font-semibold text-[#6D28D9]">{d.referenceNote}</p>
                </div>
              ) : null}
              {paymentLink ? (
                <div>
                  <p className="text-[10px] uppercase text-[#4A4958]">Payment Link</p>
                  <a
                    href={paymentLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#6D28D9] underline break-all"
                  >
                    {paymentLink}
                  </a>
                </div>
              ) : null}
            </div>
          ) : null}

          <p className="whitespace-pre-line rounded-xl border border-[#E6E4F0] bg-white/80 p-3 text-[#111018]">
            {instructions}
          </p>
        </div>

        {qrImageSrc ? (
          <div className="md:col-span-4 rounded-xl border border-[#E6E4F0] bg-white p-3.5 text-center space-y-2">
            <p className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase text-[#6D28D9]">
              <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Official UPI QR Code</span>
            </p>
            <Image
              src={qrImageSrc}
              alt="Official STARKVEN UPI QR Code"
              width={180}
              height={180}
              unoptimized
              className="mx-auto h-40 w-40 rounded-lg border border-[#E6E4F0] object-contain"
            />
            {qrLabel ? <p className="text-[11px] text-[#4A4958]">{qrLabel}</p> : null}
          </div>
        ) : null}
      </div>

      {!isPaid ? (
        <div className="rounded-xl border border-[#D9CEFF] bg-white p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-[#111018]">
                Completed your transfer? Submit your payment reference for verification
              </p>
              <p className="text-[11px] text-[#4A4958]">
                Opens STARKVEN&apos;s official Google Forms payment confirmation in a new tab. Payment is verified manually against our business bank/UPI statement before activating delivery.
              </p>
            </div>
            {googleFormConfigured && safeGoogleFormHref ? (
              <a
                href={safeGoogleFormHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#6D28D9] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#5B21B6]"
              >
                <span>Submit Payment Details</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ) : null}
          </div>

          {!googleFormConfigured || !safeGoogleFormHref ? (
            <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              <span>
                {googleFormWarning ||
                  "Google Forms payment confirmation URL (GOOGLE_PAYMENT_FORM_URL) is not configured yet. Please contact STARKVEN billing support."}
              </span>
            </div>
          ) : null}
        </div>
      ) : null}

      <p className="flex items-start gap-1.5 text-[11px] text-[#4A4958]">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6D28D9]" aria-hidden="true" />
        <span>
          Never provide UPI PINs, bank passwords, OTPs, card PINs, or banking login credentials. Only submit payment confirmation information. Transaction references are collected solely to verify your payment.
        </span>
      </p>
    </div>
  );
}
