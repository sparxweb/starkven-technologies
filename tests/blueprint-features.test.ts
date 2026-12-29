import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  BRIEF_PIPELINE_STAGES,
  calculateBriefEstimateInr,
  isValidBriefDocumentBytes,
} from "@/lib/briefs/pricing";
import { evaluateAdminMfaStatus } from "@/lib/auth/admin-mfa";

test("Blueprint: server-authoritative brief pricing clamps qty and blocks negative/invalid inputs", () => {
  const invalid = calculateBriefEstimateInr("nonexistent-pkg", []);
  assert.equal(invalid, null);

  const calc = calculateBriefEstimateInr("growth", [
    { key: "addon-website-page", quantity: 2 }, // one-time: 2 * 1000
    { key: "addon-instagram-post", quantity: 4 }, // monthly: 4 * 250
    { key: "addon-instagram-reel", quantity: -5 }, // ignored
    { key: "addon-custom-web-functionality", quantity: 1 }, // custom quote
  ]);
  assert.ok(calc);
  assert.equal(calc.baseSetupInr, 4999);
  assert.equal(calc.baseMonthlyInr, 9999);
  assert.equal(calc.setupTotalInr, 4999 + 2000);
  assert.equal(calc.monthlyTotalInr, 9999 + 1000);
  assert.equal(calc.hasCustomQuote, true);
  assert.equal(BRIEF_PIPELINE_STAGES.length, 5);
});

test("Blueprint: PDF/DOCX magic bytes validator blocks spoofed uploads", () => {
  assert.equal(isValidBriefDocumentBytes(".pdf", new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d])), true);
  assert.equal(isValidBriefDocumentBytes(".docx", new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x14])), true);
  assert.equal(isValidBriefDocumentBytes(".pdf", Buffer.from("<script>alert(1)</script>")), false);
  assert.equal(isValidBriefDocumentBytes(".exe", new Uint8Array([0x4d, 0x5a, 0x90, 0x00])), false);
});

test("Blueprint: admin MFA evaluation separates AAL1/AAL2 and respects ENFORCE_ADMIN_MFA", () => {
  const optional = evaluateAdminMfaStatus({ currentLevel: "aal1", nextLevel: "aal1", enforceFlag: "false" });
  assert.equal(optional.enforced, false);
  assert.equal(optional.requiresStepUp, false);

  const enforcedAal1 = evaluateAdminMfaStatus({ currentLevel: "aal1", nextLevel: "aal2", enforceFlag: "true" });
  assert.equal(enforcedAal1.enforced, true);
  assert.equal(enforcedAal1.requiresStepUp, true);

  const enforcedAal2 = evaluateAdminMfaStatus({ currentLevel: "aal2", nextLevel: "aal2", enforceFlag: "true" });
  assert.equal(enforcedAal2.verifiedMfa, true);
  assert.equal(enforcedAal2.requiresStepUp, false);
});

test("Blueprint: Migration 018 enables RLS, isolates admin notes, uses project-briefs bucket, and has zero DROP TABLE statements", () => {
  const sql = fs.readFileSync(
    path.join(process.cwd(), "supabase/migrations/018_blueprint_catalog_and_briefs.sql"),
    "utf8"
  );
  assert.doesNotMatch(sql, /^\s*DROP TABLE/im);
  assert.doesNotMatch(sql, /\binternal_notes\b/i);
  assert.match(sql, /CREATE TABLE IF NOT EXISTS public\.project_brief_admin_notes/);
  assert.match(sql, /ALTER TABLE public\.service_packages ENABLE ROW LEVEL SECURITY/);
  assert.match(sql, /ALTER TABLE public\.package_prices ENABLE ROW LEVEL SECURITY/);
  assert.match(sql, /ALTER TABLE public\.service_addons ENABLE ROW LEVEL SECURITY/);
  assert.match(sql, /ALTER TABLE public\.project_briefs ENABLE ROW LEVEL SECURITY/);
  assert.match(sql, /ALTER TABLE public\.project_brief_admin_notes ENABLE ROW LEVEL SECURITY/);
  assert.match(sql, /ALTER TABLE public\.project_brief_files ENABLE ROW LEVEL SECURITY/);
  assert.match(sql, /DEFAULT 'project-briefs'/);
  assert.match(sql, /public\.is_admin\(\)/);
});
