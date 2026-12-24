export type PlatformRole = "owner" | "manager" | "staff" | "customer";

export type AdminPermission =
  | "view_overview"
  | "view_enquiries"
  | "update_enquiry_status"
  | "add_internal_notes"
  | "assign_staff"
  | "manage_catalog"
  | "manage_prices"
  | "manage_translations"
  | "approve_payments"
  | "view_audit_logs"
  | "manage_staff_roles"
  | "manage_security_settings";

const ROLE_RANK: Record<PlatformRole, number> = {
  customer: 0,
  staff: 1,
  manager: 2,
  owner: 3,
};

const PERMISSION_MIN_ROLE: Record<AdminPermission, PlatformRole> = {
  view_overview: "staff",
  view_enquiries: "staff",
  update_enquiry_status: "staff",
  add_internal_notes: "staff",
  assign_staff: "manager",
  manage_catalog: "manager",
  manage_prices: "manager",
  manage_translations: "manager",
  approve_payments: "manager",
  view_audit_logs: "manager",
  manage_staff_roles: "owner",
  manage_security_settings: "owner",
};

/**
 * Normalizes database role strings into the hierarchical RBAC model.
 * Preserves full backward compatibility: existing database role "admin" maps to "owner".
 */
export function normalizePlatformRole(raw: string | null | undefined): PlatformRole {
  const value = (raw || "").trim().toLowerCase();
  if (value === "owner" || value === "admin") return "owner";
  if (value === "manager") return "manager";
  if (value === "staff") return "staff";
  return "customer";
}

export function isStaffOrHigher(rawRole: string | null | undefined): boolean {
  return ROLE_RANK[normalizePlatformRole(rawRole)] >= ROLE_RANK.staff;
}

export function hasRolePermission(
  rawRole: string | null | undefined,
  permission: AdminPermission
): boolean {
  const role = normalizePlatformRole(rawRole);
  const required = PERMISSION_MIN_ROLE[permission];
  return ROLE_RANK[role] >= ROLE_RANK[required];
}

export function getPermissionsForRole(rawRole: string | null | undefined): AdminPermission[] {
  const all = Object.keys(PERMISSION_MIN_ROLE) as AdminPermission[];
  return all.filter((perm) => hasRolePermission(rawRole, perm));
}
