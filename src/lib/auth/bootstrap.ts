import { timingSafeEqual } from "node:crypto";

export const INITIAL_ADMIN_USER_ID = "620bbdfb-d20a-49c2-a528-8d38efd48563";
export const INITIAL_ADMIN_EMAIL = "starkventech@gmail.com";

export function safeCompareBootstrapSecret(provided: string, expected: string): boolean {
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || a.length === 0) return false;
  return timingSafeEqual(a, b);
}

export function isAuthorizedBootstrapTarget(user: {
  id?: string | null;
  email?: string | null;
}): boolean {
  const normalizedEmail = (user.email ?? "").trim().toLowerCase();
  return user.id === INITIAL_ADMIN_USER_ID && normalizedEmail === INITIAL_ADMIN_EMAIL;
}

export function evaluateExistingAdminsForBootstrap(
  existingAdmins: Array<{ id: string; email: string; role: string }>
):
  | { action: "already_admin"; admin: { id: string; email: string; role: string } }
  | { action: "reject_other_admin" }
  | { action: "proceed" } {
  const alreadyTargetAdmin = existingAdmins.find((a) => a.id === INITIAL_ADMIN_USER_ID);
  if (alreadyTargetAdmin) {
    return { action: "already_admin", admin: alreadyTargetAdmin };
  }
  if (existingAdmins.length > 0) {
    return { action: "reject_other_admin" };
  }
  return { action: "proceed" };
}
