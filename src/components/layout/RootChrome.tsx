"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { isAdminChromePath } from "@/lib/layout/chrome-path";

export { isAdminChromePath };

interface RootChromeProps {
  preloader: ReactNode;
  navbar: ReactNode;
  banner: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}

export function RootChrome({
  preloader,
  navbar,
  banner,
  footer,
  children,
}: RootChromeProps) {
  const pathname = usePathname();
  if (isAdminChromePath(pathname)) {
    return <>{children}</>;
  }

  return (
    <>
      {preloader}
      {navbar}
      {banner}
      <main id="main-content" className="flex-1">
        {children}
      </main>
      {footer}
    </>
  );
}
