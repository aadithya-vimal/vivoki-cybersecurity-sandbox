import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

export function proxy(request: NextRequest) {
  const cookie = getSessionCookie(request, { cookiePrefix: "vivoki" });
  if (!cookie) {
    const destination = new URL("/login", request.url);
    destination.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(destination);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/assessments/:path*",
    "/history/:path*",
    "/attempts/:path*",
    "/results/:path*",
    "/documentation/:path*",
    "/rubric/:path*",
    "/badges/:path*",
    "/settings/:path*",
    "/onboarding/:path*",
  ],
};
