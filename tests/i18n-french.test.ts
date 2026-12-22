import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { EN, FR, translate, type TranslationKey } from "@/lib/i18n/dictionaries";
import {
  getLocalizedAdBudgetTiers,
  getLocalizedAddons,
  getLocalizedConfiguratorCategories,
  getLocalizedContentPolicy,
  getLocalizedDisclosures,
  getLocalizedFaqs,
  getLocalizedGrowthBenefits,
  getLocalizedHowWeWorkSteps,
  getLocalizedIndustries,
  getLocalizedInsights,
  getLocalizedPackages,
  getLocalizedProjects,
  getLocalizedServices,
} from "@/lib/i18n/catalog";
import { getLanguageLocale } from "@/lib/i18n/locale-helpers";
import { formatInr, getPaymentStatusDisplay } from "@/lib/billing/status";
import { SERVICE_DIVISIONS } from "@/config/homepage";
import { AGENCY_PACKAGES, CUSTOM_ADDONS } from "@/config/packages";

test("French dictionary covers every TranslationKey with non-empty localized copy", () => {
  const enKeys = Object.keys(EN) as TranslationKey[];
  const frKeys = Object.keys(FR) as TranslationKey[];

  assert.deepEqual(frKeys.sort(), [...enKeys].sort());

  for (const key of enKeys) {
    const val = translate("fr", key);
    assert.equal(typeof val, "string", `Expected string for FR key ${key}`);
    assert.ok(val.trim().length > 0, `Expected non-empty FR value for ${key}`);
  }

  // Valid French cognates / shared terms identical in English & French spelling
  const allowedIdentical = new Set<TranslationKey>([
    "nav.services",
    "nav.contact",
    "nav.faq",
    "footer.navigation",
    "footer.services",
    "footer.social",
    "home.servicesHeading",
    "home.faqEyebrow",
    "faq.eyebrow",
    "portal.serviceCol",
    "profile.regionalEyebrow",
    "admin.navClients",
    "admin.clientsHeading",
    "admin.thActions",
    "admin.thClient",
    "admin.thType",
    "admin.notesLabel",
    "admin.openLink",
    "admin.thQuotation",
    "admin.quotationLink",
    "admin.navNotifications",
    "portal.notifications",
    "auth.emailLabel",
  ]);
  const unexpectedSame = enKeys.filter(
    (key) => !allowedIdentical.has(key) && FR[key] === EN[key]
  );
  assert.deepEqual(unexpectedSame, []);
});

test("French catalog helpers cover all services, packages, add-ons, projects, insights, and configurator data", () => {
  const servicesFr = getLocalizedServices("fr");
  assert.equal(servicesFr.length, SERVICE_DIVISIONS.length);
  for (const svc of servicesFr) {
    const orig = SERVICE_DIVISIONS.find((s) => s.slug === svc.slug);
    assert.ok(orig);
    assert.notEqual(svc.description, orig.description);
    assert.ok(svc.deliverables.length > 0);
  }

  const packagesFr = getLocalizedPackages("fr");
  assert.equal(packagesFr.length, AGENCY_PACKAGES.length);
  for (const pkg of packagesFr) {
    const orig = AGENCY_PACKAGES.find((p) => p.id === pkg.id);
    assert.ok(orig);
    assert.equal(pkg.setupFeeInr, orig.setupFeeInr);
    assert.equal(pkg.monthlyFeeInr, orig.monthlyFeeInr);
    assert.notEqual(pkg.target, orig.target);
  }

  const addonsFr = getLocalizedAddons("fr");
  assert.equal(addonsFr.length, CUSTOM_ADDONS.length);
  for (const addon of addonsFr) {
    const orig = CUSTOM_ADDONS.find((a) => a.key === addon.key);
    assert.ok(orig);
    assert.equal(addon.unitPriceInr, orig.unitPriceInr);
    assert.notEqual(addon.label, orig.label);
  }

  assert.ok(getLocalizedProjects("fr").length >= 4);
  assert.ok(getLocalizedInsights("fr").length >= 3);
  assert.ok(getLocalizedDisclosures("fr").length >= 3);
  assert.notEqual(
    getLocalizedContentPolicy("fr").summary,
    getLocalizedContentPolicy("en").summary
  );
  assert.ok(getLocalizedGrowthBenefits("fr").length >= 4);
  assert.ok(getLocalizedIndustries("fr").length >= 4);
  assert.ok(getLocalizedHowWeWorkSteps("fr").length >= 4);
  assert.ok(getLocalizedFaqs("fr").length >= 5);
  assert.equal(getLocalizedConfiguratorCategories("fr").length, 3);
  assert.equal(getLocalizedAdBudgetTiers("fr").length, 4);
});

test("Locale helpers and billing status labels support French cleanly", () => {
  assert.equal(getLanguageLocale("fr"), "fr-FR");
  assert.equal(getLanguageLocale("en"), "en-IN");

  assert.equal(getPaymentStatusDisplay("paid", "paid", "fr").label, "PAYÉ");
  assert.equal(getPaymentStatusDisplay("cancelled", "cancelled", "fr").label, "ANNULÉ");
  assert.equal(
    getPaymentStatusDisplay("payment_instructions_sent", "unpaid", "fr").label,
    "INSTRUCTIONS DE PAIEMENT ENVOYÉES"
  );
  assert.equal(getPaymentStatusDisplay("submitted", "unpaid", "fr").label, "IMPAYÉ");

  const formatted = formatInr(25000, "fr-FR");
  assert.ok(formatted.startsWith("₹"));
});

test("Root layout, providers, and key UI modules wire language persistence cleanly", () => {
  const rootLayout = fs.readFileSync(
    path.join(process.cwd(), "src/app/layout.tsx"),
    "utf8"
  );
  const prefsProvider = fs.readFileSync(
    path.join(process.cwd(), "src/components/providers/PreferencesProvider.tsx"),
    "utf8"
  );
  const mobileNav = fs.readFileSync(
    path.join(process.cwd(), "src/components/layout/MobileNavigation.tsx"),
    "utf8"
  );

  assert.match(rootLayout, /<html[\s\S]*?lang=\{initialPreferences\.language\}/);
  assert.match(rootLayout, /cookieStore\.get\("starkven_lang"\)/);
  assert.match(prefsProvider, /starkven_lang/);
  assert.match(prefsProvider, /document\.documentElement\.lang/);
  assert.match(prefsProvider, /router\.refresh\(\)/);
  assert.match(mobileNav, /nav\.languageAria/);
});

test("Arabic and Urdu dictionaries cover 100% of TranslationKey with RTL catalog & email support", async () => {
  const { AR } = await import("../src/lib/i18n/dict-ar");
  const { UR } = await import("../src/lib/i18n/dict-ur");
  const { ACTIVE_UI_LANGUAGES, getLanguageDir } = await import("../src/config/locale");
  const { getPrivacyPolicySections, getTermsSections } = await import("../src/config/legal");
  const { renderPaymentInstructionsEmailContent } = await import("../src/lib/email/quotations");

  const enKeys = Object.keys(EN) as TranslationKey[];
  const arKeys = Object.keys(AR) as TranslationKey[];
  const urKeys = Object.keys(UR) as TranslationKey[];

  assert.deepEqual(arKeys.sort(), [...enKeys].sort());
  assert.deepEqual(urKeys.sort(), [...enKeys].sort());

  const allowedIdentical = new Set<TranslationKey>(["auth.emailPlaceholder"]);
  for (const key of enKeys) {
    assert.ok(AR[key].trim().length > 0, `Empty AR key: ${key}`);
    assert.ok(UR[key].trim().length > 0, `Empty UR key: ${key}`);
    if (!allowedIdentical.has(key)) {
      assert.notEqual(AR[key], EN[key], `AR key fell back to EN: ${key}`);
      assert.notEqual(UR[key], EN[key], `UR key fell back to EN: ${key}`);
    }
  }

  for (const rtlLang of ["ar", "ur"] as const) {
    assert.equal(getLanguageDir(rtlLang), "rtl");
    assert.equal(getLocalizedServices(rtlLang).length, SERVICE_DIVISIONS.length);
    assert.notEqual(getLocalizedServices(rtlLang)[0].title, SERVICE_DIVISIONS[0].title);
    assert.equal(getLocalizedPackages(rtlLang).length, AGENCY_PACKAGES.length);
    assert.notEqual(getLocalizedPackages(rtlLang)[0].summary, AGENCY_PACKAGES[0].summary);
    assert.equal(getLocalizedAddons(rtlLang).length, CUSTOM_ADDONS.length);
    assert.notEqual(getLocalizedAddons(rtlLang)[0].label, CUSTOM_ADDONS[0].label);
    assert.ok(getLocalizedGrowthBenefits(rtlLang).length >= 6);
    assert.ok(getLocalizedIndustries(rtlLang).length >= 6);
    assert.ok(getLocalizedHowWeWorkSteps(rtlLang).length >= 6);
    assert.ok(getLocalizedFaqs(rtlLang).length >= 6);
    assert.ok(getPrivacyPolicySections(rtlLang).sections.length >= 5);
    assert.ok(getTermsSections(rtlLang).sections.length >= 6);

    const renderedEmail = renderPaymentInstructionsEmailContent({
      quotationId: "q-rtl",
      quoteRef: "SVQ-RTL-01",
      customerName: "Tariq",
      amountPayableInr: 14999,
      method: "UPI",
      instructions: "Test RTL",
      lang: rtlLang,
    });
    assert.ok(renderedEmail.html.includes('dir="rtl"'));
  }

  assert.deepEqual(
    ACTIVE_UI_LANGUAGES.map((l) => l.code),
    ["en", "fr", "ar", "ur"]
  );
});
