"use client";

import Link from "next/link";
import { useAuth } from "@/components/auth/AuthProvider";
import { usePreferences } from "@/components/providers/PreferencesProvider";

export function FooterPortalLinks() {
  const { isAuthenticated } = useAuth();
  const { t } = usePreferences();

  if (isAuthenticated) {
    return (
      <>
        <li>
          <Link href="/portal" className="transition-colors hover:text-[#6D28D9]">
            {t("nav.dashboard")}
          </Link>
        </li>
        <li>
          <Link
            href="/portal/profile"
            className="transition-colors hover:text-[#6D28D9]"
          >
            {t("nav.profile")}
          </Link>
        </li>
        <li>
          <Link
            href="/portal/settings"
            className="transition-colors hover:text-[#6D28D9]"
          >
            {t("nav.settings")}
          </Link>
        </li>
      </>
    );
  }

  return (
    <>
      <li>
        <Link
          href="/login"
          prefetch={false}
          className="transition-colors hover:text-[#6D28D9]"
        >
          {t("packages.clientLogin")}
        </Link>
      </li>
      <li>
        <Link
          href="/signup"
          prefetch={false}
          className="transition-colors hover:text-[#6D28D9]"
        >
          {t("nav.createAccount")}
        </Link>
      </li>
    </>
  );
}
