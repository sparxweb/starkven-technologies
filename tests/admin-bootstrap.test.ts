import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  evaluateExistingAdminsForBootstrap,
  INITIAL_ADMIN_EMAIL,
  INITIAL_ADMIN_USER_ID,
  isAuthorizedBootstrapTarget,
  safeCompareBootstrapSecret,
} from "../src/lib/auth/bootstrap";

test("safeCompareBootstrapSecret rejects empty and mismatched secrets and accepts exact matches", () => {
  assert.equal(safeCompareBootstrapSecret("", ""), false);
  assert.equal(safeCompareBootstrapSecret("wrong", "super-secret-value"), false);
  assert.equal(safeCompareBootstrapSecret("super-secret-valua", "super-secret-value"), false);
  assert.equal(safeCompareBootstrapSecret("super-secret-value", "super-secret-value"), true);
});

test("isAuthorizedBootstrapTarget permits only the designated initial administrator", () => {
  assert.equal(
    isAuthorizedBootstrapTarget({
      id: INITIAL_ADMIN_USER_ID,
      email: "  STARKVENTECH@GMAIL.COM ",
    }),
    true
  );
  // Customer with different ID or email must be rejected
  assert.equal(
    isAuthorizedBootstrapTarget({
      id: "11111111-1111-1111-1111-111111111111",
      email: INITIAL_ADMIN_EMAIL,
    }),
    false
  );
  assert.equal(
    isAuthorizedBootstrapTarget({
      id: INITIAL_ADMIN_USER_ID,
      email: "customer@example.com",
    }),
    false
  );
});

test("evaluateExistingAdminsForBootstrap enforces idempotency and single-admin lock", () => {
  assert.deepEqual(evaluateExistingAdminsForBootstrap([]), { action: "proceed" });
  assert.deepEqual(
    evaluateExistingAdminsForBootstrap([
      { id: INITIAL_ADMIN_USER_ID, email: INITIAL_ADMIN_EMAIL, role: "admin" },
    ]),
    {
      action: "already_admin",
      admin: { id: INITIAL_ADMIN_USER_ID, email: INITIAL_ADMIN_EMAIL, role: "admin" },
    }
  );
  assert.deepEqual(
    evaluateExistingAdminsForBootstrap([
      { id: "other-id", email: "other@example.com", role: "admin" },
    ]),
    { action: "reject_other_admin" }
  );
});

test("Migration 009 preserves role-escalation protection using SECURITY INVOKER and service_role check", () => {
  const sqlPath = path.resolve(
    "c:/Users/HP/OneDrive/Desktop/STARKVEN-TECHNOLOGIES/supabase/migrations/009_fix_role_escalation_trigger_for_secret_keys.sql"
  );
  const sql = fs.readFileSync(sqlPath, "utf8").toLowerCase();
  assert.match(sql, /security invoker/);
  assert.doesNotMatch(sql, /security definer/);
  assert.match(sql, /current_user <> 'service_role'/);
  assert.match(sql, /request\.jwt\.claim\.role/);
  assert.doesNotMatch(sql, /disable row level security|drop trigger/);
});
