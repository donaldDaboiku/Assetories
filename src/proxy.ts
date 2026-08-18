import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/session";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = await getSessionFromRequest(request);

  if (pathname.startsWith("/admin")) {
    if (!session) return NextResponse.redirect(new URL("/login?next=/admin", request.url));
    if (session.role !== "SUPER_ADMIN") return NextResponse.redirect(new URL("/app", request.url));
  }

  if (pathname.startsWith("/app")) {
    if (!session) return NextResponse.redirect(new URL("/login?next=/app", request.url));
    if (session.role === "SUPER_ADMIN") return NextResponse.redirect(new URL("/admin", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/app/:path*"],
};
