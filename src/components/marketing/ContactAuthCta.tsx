"use client";

import { ArrowUpRight, LayoutDashboard } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { Button } from "@/components/ui/Button";

export function ContactAuthCta() {
  const { isAuthenticated } = useAuth();
  const { language, t } = usePreferences();

  if (isAuthenticated) {
    return (
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button href="/portal/request-project" size="md">
          <span>
            {language === "fr" ? "Configurer un nouveau projet" : "Configure New Project"}
          </span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Button>
        <Button href="/portal" variant="outline" size="md">
          <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
          <span>{t("nav.dashboard")}</span>
        </Button>
      </div>
    );
  }

  return (
    <div className="mt-5 flex flex-wrap items-center gap-3">
      <Button href="/signup?next=/portal/request-project" size="md">
        <span>{t("nav.createAccount")}</span>
        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
      </Button>
      <Button href="/login?next=/portal/request-project" variant="outline" size="md">
        <span>{t("packages.clientLogin")}</span>
      </Button>
    </div>
  );
}
