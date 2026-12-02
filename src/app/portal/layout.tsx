import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isEmailVerifiedUser } from "@/lib/supabase/config";
import { PortalShell } from "@/components/portal/PortalShell";

export const dynamic = "force-dynamic";

export default async function PortalLayout({
  children,
}: {
  children: ReactNode;
}) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect("/login?next=/portal&error=backend_not_configured");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/portal");
  }

  if (!isEmailVerifiedUser(user)) {
    const emailQuery = user.email ? `email=${encodeURIComponent(user.email)}&` : "";
    redirect(`/verify-email?${emailQuery}next=/portal`);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <PortalShell
      userEmail={user.email ?? ""}
      fullName={profile?.full_name ?? undefined}
    >
      {children}
    </PortalShell>
  );
}
