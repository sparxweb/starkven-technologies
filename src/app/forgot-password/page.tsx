import type { Metadata } from "next";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { AuthShell } from "@/components/auth/AuthShell";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Password Recovery (OTP)",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  const { configured, missing, invalidUrl } = getSupabasePublicConfig();

  return (
    <AuthShell
      badge="OTP Password Recovery"
      title="Reset Password via Email OTP"
      description="Request an 8-digit recovery OTP, verify your code, and set a new strong password for your STARKVEN Client Portal account."
      bullets={[
        "Uses official Supabase recovery OTP verification (never signup OTP)",
        "New password only unlocked after verified recovery OTP session",
        "60-second resend cooldown & generic confirmation to protect privacy",
      ]}
      configured={configured}
      missingVars={missing}
      invalidUrl={invalidUrl}
    >
      <ForgotPasswordForm configured={configured} />
    </AuthShell>
  );
}
