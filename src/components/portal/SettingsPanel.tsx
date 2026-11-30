"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, KeyRound, LogOut } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";

export function SettingsPanel({ email }: { email: string }) {
  const router = useRouter();
  const [resetSent, setResetSent] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  async function sendResetEmail() {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });
    if (error) {
      setStatusMessage(error.message);
      return;
    }
    setResetSent(true);
  }

  async function signOut() {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-5">
        <div className="flex items-center gap-2 font-display text-base font-bold text-[#111018]">
          <KeyRound className="h-4 w-4 text-[#6D28D9]" aria-hidden="true" />
          <span>Password &amp; Recovery</span>
        </div>
        <p className="mt-1.5 text-sm text-[#4A4958]">
          Send a password reset link to <strong>{email}</strong> to update your portal
          credentials.
        </p>
        {resetSent ? (
          <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-emerald-700">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>Password reset email sent.</span>
          </p>
        ) : null}
        {statusMessage ? (
          <p className="mt-2 text-xs text-red-700">{statusMessage}</p>
        ) : null}
        <div className="mt-4">
          <Button type="button" variant="outline" size="sm" onClick={sendResetEmail}>
            Send Password Reset Link
          </Button>
        </div>
      </div>

      <div className="rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-5">
        <div className="flex items-center gap-2 font-display text-base font-bold text-[#111018]">
          <LogOut className="h-4 w-4 text-[#6D28D9]" aria-hidden="true" />
          <span>Session Control</span>
        </div>
        <p className="mt-1.5 text-sm text-[#4A4958]">
          Sign out of your active STARKVEN Client Portal session on this device.
        </p>
        <div className="mt-4">
          <Button type="button" variant="outline" size="sm" onClick={signOut}>
            Sign Out Now
          </Button>
        </div>
      </div>
    </div>
  );
}
