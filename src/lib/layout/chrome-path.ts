export function isAdminChromePath(pathname: string | null | undefined): boolean {
  return Boolean(
    pathname && (pathname === "/admin" || pathname.startsWith("/admin/"))
  );
}
