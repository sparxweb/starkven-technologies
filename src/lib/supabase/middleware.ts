import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  getSupabasePublicConfig,
  isEmailVerifiedUser,
  sanitizeNextPath,
} from "./config";

export async function updateSession(request: NextRequest) {
  const response = NextResponse.next({ request });
  const pathname = request.nextUrl.pathname;
  const isPortalRoute = pathname.startsWith("/portal");

  const { url, anonKey, configured } = getSupabasePublicConfig();

  if (!configured) {
    if (isPortalRoute) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      loginUrl.search = "";
      loginUrl.searchParams.set(
        "next",
        sanitizeNextPath(`${pathname}${request.nextUrl.search}`, "/portal")
      );
      return NextResponse.redirect(loginUrl);
    }
    return response;
  }

  let supabaseResponse = response;

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isAuthEntryRoute = pathname === "/login" || pathname === "/signup";

  if (isAuthEntryRoute && user && isEmailVerifiedUser(user)) {
    const rawNext = request.nextUrl.searchParams.get("next");
    const destination = sanitizeNextPath(rawNext, "/portal");
    const targetUrl = new URL(destination, request.url);
    return NextResponse.redirect(targetUrl);
  }

  if (isPortalRoute && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    loginUrl.searchParams.set(
      "next",
      sanitizeNextPath(`${pathname}${request.nextUrl.search}`, "/portal")
    );
    return NextResponse.redirect(loginUrl);
  }

  if (isPortalRoute && user && !isEmailVerifiedUser(user)) {
    const verifyUrl = request.nextUrl.clone();
    verifyUrl.pathname = "/verify-email";
    verifyUrl.search = "";
    if (user.email) {
      verifyUrl.searchParams.set("email", user.email);
    }
    verifyUrl.searchParams.set(
      "next",
      sanitizeNextPath(`${pathname}${request.nextUrl.search}`, "/portal")
    );
    return NextResponse.redirect(verifyUrl);
  }

  return supabaseResponse;
}
