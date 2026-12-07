import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  evaluateAdminAccess,
  resolveAdminLayoutRedirect,
} from "@/lib/auth/admin-guard";

test("evaluateAdminAccess rejects unauthenticated visitors with 401 and redirects /admin to login", () => {
  const decision = evaluateAdminAccess({
    configured: true,
    hasUser: false,
    emailVerified: false,
    profile: null,
  });

  assert.equal(decision.ok, false);
  assert.equal(decision.status, 401);
  if (!decision.ok) {
    assert.equal(decision.code, "UNAUTHORIZED");
  }
  assert.equal(resolveAdminLayoutRedirect(decision), "/login?next=/admin");
});

test("evaluateAdminAccess rejects unverified users with 403 EMAIL_NOT_VERIFIED and redirects /admin to /portal", () => {
  const decision = evaluateAdminAccess({
    configured: true,
    hasUser: true,
    emailVerified: false,
    profile: null,
  });

  assert.equal(decision.ok, false);
  assert.equal(decision.status, 403);
  if (!decision.ok) {
    assert.equal(decision.code, "EMAIL_NOT_VERIFIED");
  }
  assert.equal(resolveAdminLayoutRedirect(decision), "/portal");
});

test("evaluateAdminAccess rejects authenticated customers with 403 FORBIDDEN and redirects /admin to /portal", () => {
  const decision = evaluateAdminAccess({
    configured: true,
    hasUser: true,
    emailVerified: true,
    profile: {
      id: "customer-123",
      email: "customer@example.com",
      full_name: "Customer User",
      role: "customer",
    },
  });

  assert.equal(decision.ok, false);
  assert.equal(decision.status, 403);
  if (!decision.ok) {
    assert.equal(decision.code, "FORBIDDEN");
  }
  assert.equal(resolveAdminLayoutRedirect(decision), "/portal");
});

test("evaluateAdminAccess allows verified admin users without redirect", () => {
  const decision = evaluateAdminAccess({
    configured: true,
    hasUser: true,
    emailVerified: true,
    profile: {
      id: "620bbdfb-d20a-49c2-a528-8d38efd48563",
      email: "starkventech@gmail.com",
      full_name: "STARKVEN Manager",
      role: "admin",
    },
  });

  assert.equal(decision.ok, true);
  assert.equal(decision.status, 200);
  if (decision.ok) {
    assert.equal(decision.profile.role, "admin");
  }
  assert.equal(resolveAdminLayoutRedirect(decision), null);
});

test("admin access guard does not depend on ADMIN_BOOTSTRAP_SECRET and signup/trigger block escalation", () => {
  const adminTs = fs.readFileSync(
    path.join(process.cwd(), "src/lib/auth/admin.ts"),
    "utf8"
  );
  const adminLayoutTsx = fs.readFileSync(
    path.join(process.cwd(), "src/app/admin/layout.tsx"),
    "utf8"
  );
  const migration003 = fs.readFileSync(
    path.join(process.cwd(), "supabase/migrations/003_complete_profiles_and_preferences.sql"),
    "utf8"
  );

  assert.equal(adminTs.includes("ADMIN_BOOTSTRAP_SECRET"), false);
  assert.equal(adminLayoutTsx.includes("ADMIN_BOOTSTRAP_SECRET"), false);
  assert.match(migration003, /'customer'/);
});
