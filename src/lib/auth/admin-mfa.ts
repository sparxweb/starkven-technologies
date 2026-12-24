export type AssuranceLevel = "aal1" | "aal2" | "unknown";

export interface AdminMfaEvaluation {
  enforced: boolean;
  currentLevel: AssuranceLevel;
  nextLevel: AssuranceLevel;
  verifiedMfa: boolean;
  requiresStepUp: boolean;
  reason: string;
}

/**
 * Evaluates Supabase Auth MFA assurance level (AAL1 vs AAL2) for administrator operations.
 * Enforcement is opt-in via ENFORCE_ADMIN_MFA=true so existing admins are not locked out
 * prior to enrolling a TOTP authenticator factor in Supabase Auth.
 */
export function evaluateAdminMfaStatus(params: {
  currentLevel?: string | null;
  nextLevel?: string | null;
  enforceFlag?: string | null;
}): AdminMfaEvaluation {
  const enforced =
    (params.enforceFlag ?? process.env.ENFORCE_ADMIN_MFA ?? "").trim().toLowerCase() === "true";

  const currentLevel: AssuranceLevel =
    params.currentLevel === "aal2"
      ? "aal2"
      : params.currentLevel === "aal1"
        ? "aal1"
        : "unknown";

  const nextLevel: AssuranceLevel =
    params.nextLevel === "aal2"
      ? "aal2"
      : params.nextLevel === "aal1"
        ? "aal1"
        : "unknown";

  const verifiedMfa = currentLevel === "aal2";
  const requiresStepUp = enforced && !verifiedMfa;

  let reason = "TOTP MFA verified (AAL2).";
  if (!verifiedMfa && enforced) {
    reason =
      nextLevel === "aal2"
        ? "Administrator MFA challenge required (ENFORCE_ADMIN_MFA=true)."
        : "Administrator must enroll a TOTP authenticator factor (ENFORCE_ADMIN_MFA=true).";
  } else if (!verifiedMfa) {
    reason =
      nextLevel === "aal2"
        ? "TOTP factor enrolled; recommend enabling ENFORCE_ADMIN_MFA=true."
        : "Optional TOTP MFA not enrolled yet. Enroll a factor and set ENFORCE_ADMIN_MFA=true for production hardening.";
  }

  return {
    enforced,
    currentLevel,
    nextLevel,
    verifiedMfa,
    requiresStepUp,
    reason,
  };
}
