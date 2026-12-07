import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import {
  calculateMilestoneProgress,
  calculateProjectCompletion,
  isMilestoneOverdue,
  sanitizeCustomerProjectView,
} from "../src/lib/projects/milestones";
import {
  buildPaymentsCsv,
  escapeCsvCell,
  getSafePaymentsCsvFilename,
} from "../src/lib/admin/csv";
import {
  extractEmailDomain,
  extractSiteDomain,
  verifyConfiguredDomains,
} from "../src/lib/admin/domain-verification";
import {
  getPaymentGatewayConfigStatus,
  verifyRazorpayWebhookSignature,
  verifyStripeWebhookSignature,
} from "../src/lib/payments/gateway";
import { isMissingSchemaError } from "../src/lib/supabase/schema-guard";
import { resolveLocalePrefix } from "../src/lib/i18n/locale-routing";
import { buildLocalizedAlternates, buildPageMetadata } from "../src/lib/seo";
import sitemap from "../src/app/sitemap";
import { getLanguageOption, SUPPORTED_LANGUAGES } from "../src/config/locale";

test("milestone progress, completion rollup, overdue detection & customer view sanitization work accurately", () => {
  assert.equal(isMilestoneOverdue({ due_date: "2020-01-01", status: "in_progress" }, "2026-12-07"), true);
  assert.equal(isMilestoneOverdue({ due_date: "2020-01-01", status: "completed" }, "2026-12-07"), false);
  assert.equal(isMilestoneOverdue({ due_date: "2028-01-01", status: "not_started" }, "2026-12-07"), false);

  const items = [
    { is_completed: true },
    { is_completed: false },
    { is_completed: true },
  ];
  assert.equal(calculateMilestoneProgress({ status: "in_progress" }, items), 67);
  assert.equal(calculateMilestoneProgress({ status: "completed" }, [{ is_completed: false }]), 100);
  assert.equal(calculateMilestoneProgress({ status: "under_review" }, []), 80);

  const summary = calculateProjectCompletion(
    [
      {
        id: "m1",
        status: "completed",
        due_date: "2026-12-01",
        items: [{ is_completed: true }],
      },
      {
        id: "m2",
        status: "in_progress",
        due_date: "2026-12-01",
        items: [{ is_completed: true }, { is_completed: false }],
      },
    ],
    undefined,
    "2026-12-07"
  );
  assert.equal(summary.totalMilestones, 2);
  assert.equal(summary.completedMilestones, 1);
  assert.equal(summary.overdueMilestones, 1);
  assert.equal(summary.totalChecklistItems, 3);
  assert.equal(summary.completedChecklistItems, 2);
  assert.equal(summary.completionPercent, 75);

  const stripped = sanitizeCustomerProjectView({
    id: "proj-1",
    title: "Website Delivery",
    internal_notes: "SECRET_INTERNAL_MARGIN_NOTE",
    admin_notes: "ADMIN_ONLY",
    created_by: "admin-uuid",
  });
  assert.equal("internal_notes" in stripped, false);
  assert.equal("admin_notes" in stripped, false);
  assert.equal("created_by" in stripped, false);
  assert.equal(stripped.title, "Website Delivery");
});

test("CSV export escapes formula-injection prefixes and appends UTF-8 BOM cleanly", () => {
  assert.equal(escapeCsvCell("=CMD|'/C calc'!A0"), "'=CMD|'/C calc'!A0");
  assert.equal(escapeCsvCell("+1234"), "'+1234");
  assert.equal(escapeCsvCell("-45"), "'-45");
  assert.equal(escapeCsvCell("@SUM(A1:A2)"), "'@SUM(A1:A2)");
  assert.equal(escapeCsvCell('Client "Alpha", Inc.'), '"Client ""Alpha"", Inc."');

  const csv = buildPaymentsCsv([
    {
      paymentReference: "UTR-001",
      billingId: "AB12CD",
      quotationRef: "SVQ-20261207-ABC",
      customerName: "=EvilFormula",
      customerEmail: "client@example.com",
      amountInr: 14999,
      currency: "INR",
      paymentMethod: "UPI",
      paymentStatus: "PAID",
      paymentDate: "2026-12-07",
    },
  ]);

  assert.ok(csv.startsWith("\uFEFF"));
  assert.ok(csv.includes("'=EvilFormula"));
  assert.ok(csv.includes("AB12CD"));
  assert.match(getSafePaymentsCsvFilename(new Date("2026-12-07T00:00:00Z")), /^starkven-payments-2026-12-07\.csv$/);
});

test("domain verification helpers inspect email domain, HTTPS readiness & missing config states truthfully", async () => {
  assert.equal(extractEmailDomain("STARKVEN <billing@starkventechnologies.com>"), "starkventechnologies.com");
  assert.equal(extractEmailDomain("invalid"), null);

  const prodSite = extractSiteDomain("https://starkventechnologies.com/");
  assert.equal(prodSite.siteDomain, "starkventechnologies.com");
  assert.equal(prodSite.isHttps, true);
  assert.equal(prodSite.isLocalhost, false);

  const prevResend = process.env.RESEND_API_KEY;
  const prevFrom = process.env.EMAIL_FROM;
  delete process.env.RESEND_API_KEY;
  delete process.env.EMAIL_FROM;
  try {
    const report = await verifyConfiguredDomains();
    assert.equal(report.providerStatus, "configuration_required");
    assert.equal(report.resendKeyConfigured, false);
    assert.equal(report.records.length, 0);
  } finally {
    if (prevResend !== undefined) process.env.RESEND_API_KEY = prevResend;
    if (prevFrom !== undefined) process.env.EMAIL_FROM = prevFrom;
  }
});

test("payment gateway status and Razorpay / Stripe HMAC-SHA256 webhook verification behave securely", () => {
  const prevRzpId = process.env.RAZORPAY_KEY_ID;
  const prevRzpSec = process.env.RAZORPAY_KEY_SECRET;
  const prevRzpWh = process.env.RAZORPAY_WEBHOOK_SECRET;
  const prevStrSec = process.env.STRIPE_SECRET_KEY;
  delete process.env.RAZORPAY_KEY_ID;
  delete process.env.RAZORPAY_KEY_SECRET;
  delete process.env.RAZORPAY_WEBHOOK_SECRET;
  delete process.env.STRIPE_SECRET_KEY;

  try {
    const unconfigured = getPaymentGatewayConfigStatus();
    assert.equal(unconfigured.configured, false);
    assert.equal(unconfigured.provider, "none");
  } finally {
    if (prevRzpId !== undefined) process.env.RAZORPAY_KEY_ID = prevRzpId;
    if (prevRzpSec !== undefined) process.env.RAZORPAY_KEY_SECRET = prevRzpSec;
    if (prevRzpWh !== undefined) process.env.RAZORPAY_WEBHOOK_SECRET = prevRzpWh;
    if (prevStrSec !== undefined) process.env.STRIPE_SECRET_KEY = prevStrSec;
  }

  const secret = "whsec_test_12345";
  const body = JSON.stringify({ event: "payment.captured" });
  const rzpSig = createHmac("sha256", secret).update(body).digest("hex");
  assert.equal(verifyRazorpayWebhookSignature(body, rzpSig, secret), true);
  assert.equal(verifyRazorpayWebhookSignature(body, `${rzpSig.slice(0, -1)}0`, secret), false);

  const nowTs = Math.floor(Date.now() / 1000);
  const stripeSigHash = createHmac("sha256", secret).update(`${nowTs}.${body}`).digest("hex");
  assert.equal(verifyStripeWebhookSignature(body, `t=${nowTs},v1=${stripeSigHash}`, secret), true);
  const expiredTs = nowTs - 1000;
  const expiredHash = createHmac("sha256", secret).update(`${expiredTs}.${body}`).digest("hex");
  assert.equal(verifyStripeWebhookSignature(body, `t=${expiredTs},v1=${expiredHash}`, secret), false);
});

test("schema guard, 30-language truthful metadata, locale prefix routing & hreflang SEO helpers work cleanly", () => {
  assert.equal(isMissingSchemaError({ code: "PGRST205" }), true);
  assert.equal(isMissingSchemaError({ code: "42P01" }), true);
  assert.equal(isMissingSchemaError({ code: "23505" }), false);

  assert.ok(SUPPORTED_LANGUAGES.length >= 29);
  assert.equal(getLanguageOption("fr").translationStatus, "complete_reviewed");
  assert.equal(getLanguageOption("ar").translationStatus, "partial");
  assert.equal(getLanguageOption("ar").dir, "rtl");
  assert.equal(getLanguageOption("ur").dir, "rtl");
  assert.equal(getLanguageOption("ur").translationStatus, "unavailable");

  assert.deepEqual(resolveLocalePrefix("/fr/packages"), { lang: "fr", strippedPath: "/packages" });
  assert.deepEqual(resolveLocalePrefix("/AR"), { lang: "ar", strippedPath: "/" });
  assert.deepEqual(resolveLocalePrefix("/en-us/about"), { lang: "en-US", strippedPath: "/about" });
  assert.equal(resolveLocalePrefix("/api/contact"), null);
  assert.equal(resolveLocalePrefix("/fr/api/contact"), null);
  assert.equal(resolveLocalePrefix("/portal"), null);

  const alt = buildLocalizedAlternates("/packages", "fr");
  assert.ok(alt.canonical.endsWith("/fr/packages"));
  assert.ok(alt.languages.en?.endsWith("/packages"));
  assert.ok(alt.languages.ar?.endsWith("/ar/packages"));

  const meta = buildPageMetadata({
    title: "Forfaits",
    description: "Offres STARKVEN",
    path: "/packages",
    lang: "fr",
  });
  assert.equal((meta.openGraph as { locale?: string })?.locale, "fr_FR");

  const entries = sitemap();
  assert.ok(entries.some((e) => e.url.endsWith("/packages") && Boolean(e.alternates?.languages?.fr)));
});
