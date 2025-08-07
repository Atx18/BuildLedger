// import { clerkMiddleware } from '@clerk/nextjs/server';
import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "next-auth/middleware";
import { getToken } from "next-auth/jwt";             // ← import getToken
import { requestLoggerMiddleware } from "./middlewares/logger";
import { ApiResponse } from "./lib/apiResponse";
import { executeMiddlewareChain } from "./lib/middlewareUtils";
import { Role } from "@/types/role";

// export default clerkMiddleware();


// Regex to match any /api/* route
const API_ROUTES = /^\/api\/(.*)$/;

// Run custom middleware chain on API routes
async function handleApiRoutes(req: NextRequest) {
  return executeMiddlewareChain(req, [
    requestLoggerMiddleware,
    // …you can add more middleware here
  ]);
}

export default withAuth(
  async function middleware(req: NextRequest) {
    const path = req.nextUrl.pathname;

    // 1) Handle API routes first
    if (API_ROUTES.test(path)) {
      try {
        return await handleApiRoutes(req);
      } catch (error) {
        console.error("Middleware error:", error);
        return ApiResponse.serverError();
      }
    }

    // 2) For non‐API routes, extract the JWT via getToken()
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    // `token` will be null if not signed in

    // 3) If someone tries /admin but isn’t ADMIN, redirect them:
    if (path.startsWith("/admin") && token?.role !== Role.ADMIN) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    // 4) If someone tries /dashboard but IS an ADMIN, send them to /admin:
    if (path.startsWith("/dashboard") && token?.role === Role.ADMIN) {
      return NextResponse.redirect(new URL("/admin", req.url));
    }

    // 5) Otherwise, let the request through
    return NextResponse.next();
  },
  {
    callbacks: {
      // Only run this middleware if there is a session token at all
      authorized: async ({ req }) => {
        const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
        return !!token;
      },
    },
  }
);

// Tell Next.js which paths this middleware should run for
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
  ],
};


// export const config = {
//   matcher: [
//     // Skip Next.js internals and all static files, unless found in search params
//     '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
//     // Always run for API routes
//     '/(api|trpc)(.*)',
//   ],
// };