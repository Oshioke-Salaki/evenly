import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtectedRoute = pathname.startsWith("/dashboard");

  if (!isProtectedRoute) {
    return NextResponse.next();
  }

  const accessToken = request.cookies.get("accessToken")?.value;

  console.log(accessToken, "accessToken");

  // if (!accessToken) {
  //   return NextResponse.redirect(new URL("/login", request.url));
  // }

  // Token is valid, continue to the requested route
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
