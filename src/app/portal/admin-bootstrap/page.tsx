import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isAuthorizedBootstrapTarget } from "@/lib/auth/bootstrap";
import {
  executeAdminBootstrap,
  type AdminBootstrapResult,
} from "@/lib/auth/bootstrap-server";
import { AdminBootstrapCard } from "@/components/portal/AdminBootstrapCard";

export const dynamic = "force-dynamic";

async function runAdminBootstrapAction(): Promise<AdminBootstrapResult> {
  "use server";
  const serverSecret = process.env.ADMIN_BOOTSTRAP_SECRET?.trim() || "";
  return executeAdminBootstrap(serverSecret);
}

export default async function PortalAdminBootstrapPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect("/login?next=/portal/admin-bootstrap&error=backend_not_configured");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/portal/admin-bootstrap");
  }

  const isTargetAdmin = isAuthorizedBootstrapTarget(user);
  const bootstrapEnabled = Boolean(process.env.ADMIN_BOOTSTRAP_SECRET?.trim());

  return (
    <div className="py-6">
      <AdminBootstrapCard
        userEmail={user.email ?? ""}
        isTargetAdmin={isTargetAdmin}
        bootstrapEnabled={bootstrapEnabled}
        runBootstrap={runAdminBootstrapAction}
      />
    </div>
  );
}
