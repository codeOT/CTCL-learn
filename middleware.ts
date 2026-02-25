import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import type { NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  const { pathname } = request.nextUrl;

  // Public paths
  const publicPaths = ["/login", "/signup", "/api/auth" , "/forgot-password", "/reset-password", "/verify-email", "/resend-code"];
  const isPublicPath = publicPaths.some((path) => pathname.startsWith(path));

  // Admin paths
  const isAdminPath = pathname.startsWith("/admin");

  // If accessing admin routes
  if (isAdminPath) {
    if (!token) {
      return NextResponse.redirect(
        new URL(`/login?callbackUrl=${pathname}`, request.url)
      );
    }
    if (token.role !== "admin") {
      return NextResponse.redirect(new URL("/?error=unauthorized", request.url));
    }
  }

  // If user is logged in and tries to access auth pages
  if (token && isPublicPath && pathname !== "/api/auth/signout") {
    const redirectPath = token.role === "admin" ? "/admin" : "/";
    return NextResponse.redirect(new URL(redirectPath, request.url));
  }

  // If user is not logged in and tries to access protected pages
  if (!token && !isPublicPath) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\..*|_next).*)",
  ],
};