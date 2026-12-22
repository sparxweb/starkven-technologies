import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { resolveLocalePrefix } from "@/lib/i18n/locale-routing";
import {
  getSupabasePublicConfig,
  isEmailVerifiedUser,
  sanitizeNextPath,
} from "./config";

export async function updateSession(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const localeMatch = resolveLocalePrefix(pathname);
  const effectivePath = localeMatch ? localeMatch.strippedPath : pathname;

  const requestHeaders = new Headers(request.headers);
  if (localeMatch) {
    requestHeaders.set("x-starkven-lang", localeMatch.lang);
  }

  const createBaseResponse = () => {
    if (localeMatch) {
      const rewriteUrl = request.nextUrl.clone();
      rewriteUrl.pathname = localeMatch.strippedPath;
      const res = NextResponse.rewrite(rewriteUrl, {
        request: { headers: requestHeaders },
      });
      res.cookies.set("starkven_lang", localeMatch.lang, {
        path: "/",
        maxAge: 31536000,
        sameSite: "lax",
      });
      return res;
    }
    return NextResponse.next({ request: { headers: requestHeaders } });
  };

  let supabaseResponse = createBaseResponse();
  const isPortalRoute = effectivePath.startsWith("/portal");
  const isAdminRoute = effectivePath.startsWith("/admin");
  const isProtectedRoute = isPortalRoute || isAdminRoute;

  const { url, anonKey, configured } = getSupabasePublicConfig();

  if (!configured) {
    if (isProtectedRoute) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      loginUrl.search = "";
      loginUrl.searchParams.set(
        "next",
        sanitizeNextPath(`${effectivePath}${request.nextUrl.search}`, "/portal")
      );
      return NextResponse.redirect(loginUrl);
    }
    return supabaseResponse;
  }

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        supabaseResponse = createBaseResponse();
        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isAuthEntryRoute = effectivePath === "/login" || effectivePath === "/signup";

  if (isAuthEntryRoute && user && isEmailVerifiedUser(user)) {
    const rawNext = request.nextUrl.searchParams.get("next");
    const destination = sanitizeNextPath(rawNext, "/portal");
    const targetUrl = new URL(destination, request.url);
    return NextResponse.redirect(targetUrl);
  }

  if (isProtectedRoute && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    loginUrl.searchParams.set(
      "next",
      sanitizeNextPath(`${effectivePath}${request.nextUrl.search}`, "/portal")
    );
    return NextResponse.redirect(loginUrl);
  }

  if (isProtectedRoute && user && !isEmailVerifiedUser(user)) {
    const verifyUrl = request.nextUrl.clone();
    verifyUrl.pathname = "/verify-email";
    verifyUrl.search = "";
    if (user.email) {
      verifyUrl.searchParams.set("email", user.email);
    }
    verifyUrl.searchParams.set(
      "next",
      sanitizeNextPath(`${effectivePath}${request.nextUrl.search}`, "/portal")
    );
    return NextResponse.redirect(verifyUrl);
  }

  return supabaseResponse;
}
