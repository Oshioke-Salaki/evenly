import { NextRequest, NextResponse } from "next/server";
import { decodeJWT, isTokenValid } from "@/lib/utils";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtectedRoute = pathname.startsWith("/dashboard");

  if (!isProtectedRoute) {
    return NextResponse.next();
  }

  const accessToken = request.cookies.get("accessToken")?.value;

  if (!accessToken) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (!isTokenValid(accessToken)) {
    const response = NextResponse.redirect(new URL("/login", request.url));
    response.cookies.delete("accessToken");
    response.cookies.delete("refreshToken");
    return response;
  }

  // Token is valid, continue to the requested route
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
