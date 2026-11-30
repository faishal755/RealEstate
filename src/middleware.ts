import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "./lib/rateLimit";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Rate Limiting on API routes
  if (pathname.startsWith("/api/")) {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";

    const isAuthRoute = pathname.startsWith("/api/auth/");
    const isAppointmentRoute = pathname.startsWith("/api/appointments");

    // Differentiated rate limits
    let maxAllowed = 120; // 120 req/min for general APIs
    let bucket = "api";

    if (isAuthRoute) {
      maxAllowed = 30; // 30 req/min for auth
      bucket = "auth";
    } else if (isAppointmentRoute) {
      // Generous limit for GET (dashboard loads) vs POST/PATCH
      maxAllowed = req.method === "GET" ? 80 : 20;
      bucket = req.method === "GET" ? "appointments-read" : "appointments-write";
    }

    const { isAllowed, resetTime, remaining } = checkRateLimit(
      ip,
      bucket,
      maxAllowed,
      60 * 1000
    );

    if (!isAllowed) {
      const retryAfter = Math.ceil((resetTime - Date.now()) / 1000);
      return new NextResponse(
        JSON.stringify({
          message: "Too many requests. Please slow down and try again later.",
          retryAfterSeconds: retryAfter,
        }),
        {
          status: 429,
          headers: {
            "Content-Type": "application/json",
            "Retry-After": retryAfter.toString(),
          },
        }
      );
    }

    const response = NextResponse.next();
    response.headers.set("X-RateLimit-Limit", maxAllowed.toString());
    response.headers.set("X-RateLimit-Remaining", remaining.toString());
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/:path*"],
};
