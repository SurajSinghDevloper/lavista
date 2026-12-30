import { NextResponse, type NextRequest } from "next/server";

/** The public website – open to everyone. Everything else is the ERP and needs a login. */
const PUBLIC_PAGES = /^\/(?:$|about\/?$|contact\/?$|process\/?$|(?:portfolio|services|why-us)(?:\/.*)?$)/;

/**
 * Optimistic auth gate for UI routes only (API routes verify tokens themselves).
 * The `lv_in` cookie is a non-sensitive hint set at login; real checks happen in /api.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (PUBLIC_PAGES.test(pathname)) return NextResponse.next();
  const loggedIn = request.cookies.has("lv_in");
  if (!loggedIn && pathname !== "/login") {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|media|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:png|jpg|jpeg|svg|webp|ico|txt|xml)$).*)"],
};
