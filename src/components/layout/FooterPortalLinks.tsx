"use client";

import Link from "next/link";
import { useAuth } from "@/components/auth/AuthProvider";

export function FooterPortalLinks() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return (
      <>
        <li>
          <Link href="/portal" className="transition-colors hover:text-[#6D28D9]">
            Dashboard
          </Link>
        </li>
        <li>
          <Link
            href="/portal/profile"
            className="transition-colors hover:text-[#6D28D9]"
          >
            Profile
          </Link>
        </li>
        <li>
          <Link
            href="/portal/settings"
            className="transition-colors hover:text-[#6D28D9]"
          >
            Settings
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
          Client Login
        </Link>
      </li>
      <li>
        <Link
          href="/signup"
          prefetch={false}
          className="transition-colors hover:text-[#6D28D9]"
        >
          Create Account
        </Link>
      </li>
    </>
  );
}
