import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  getPermissionsForRole,
  hasRolePermission,
  isStaffOrHigher,
  normalizePlatformRole,
} from "@/lib/auth/rbac";
import { GET as exportPrivacyGet } from "@/app/api/portal/privacy/export/route";
import { POST as deletePrivacyPost } from "@/app/api/portal/privacy/delete-request/route";

test("PDF Requirements: owner/manager/staff/customer RBAC hierarchy and legacy admin compatibility", () => {
  assert.equal(normalizePlatformRole("admin"), "owner");
  assert.equal(normalizePlatformRole("owner"), "owner");
  assert.equal(normalizePlatformRole("manager"), "manager");
  assert.equal(normalizePlatformRole("staff"), "staff");
  assert.equal(normalizePlatformRole("customer"), "customer");
  assert.equal(normalizePlatformRole(null), "customer");

  assert.equal(isStaffOrHigher("customer"), false);
  assert.equal(isStaffOrHigher("staff"), true);
  assert.equal(isStaffOrHigher("manager"), true);
  assert.equal(isStaffOrHigher("owner"), true);

  assert.equal(hasRolePermission("staff", "update_enquiry_status"), true);
  assert.equal(hasRolePermission("staff", "manage_prices"), false);
  assert.equal(hasRolePermission("staff", "manage_staff_roles"), false);

  assert.equal(hasRolePermission("manager", "manage_prices"), true);
  assert.equal(hasRolePermission("manager", "approve_payments"), true);
  assert.equal(hasRolePermission("manager", "manage_staff_roles"), false);

  assert.equal(hasRolePermission("admin", "manage_staff_roles"), true);
  assert.equal(hasRolePermission("owner", "manage_security_settings"), true);
  assert.equal(getPermissionsForRole("customer").length, 0);
});

test("PDF Requirements: DPDP/GDPR export & deletion endpoints fail closed when unauthenticated or unconfigured", async () => {
  const exportRes = await exportPrivacyGet();
  assert.ok(exportRes.status === 401 || exportRes.status === 503);

  const deleteRes = await deletePrivacyPost(
    new Request("http://localhost:3000/api/portal/privacy/delete-request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirmEmail: "x@example.com" }),
    })
  );
  assert.ok(deleteRes.status === 401 || deleteRes.status === 503);
});

test("PDF Requirements: backup/restore & PQC TLS guide warns against quantum-proof marketing claim", () => {
  const doc = fs.readFileSync(
    path.join(process.cwd(), "docs/BACKUP_RESTORE_AND_PQC_GUIDE.md"),
    "utf8"
  );
  assert.match(doc, /X25519MLKEM768/);
  assert.match(doc, /TLS 1\.3/);
  assert.match(doc, /quantum-proof/i);
  assert.match(doc, /Restore Drill/i);
});
