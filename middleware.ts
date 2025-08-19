import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { validateAllEnvVariables } from "./lib/env-validation";
import { NextResponse } from "next/server";

// Validate environment variables (skip during build time)
if (process.env.NEXT_PHASE !== 'phase-production-build') {
  try {
    const envValidation = validateAllEnvVariables();
    if (!envValidation.isValid) {
      console.error(`Environment Error: ${envValidation.message}`);
      // In production runtime, we would want to fail hard, but during build we can continue
      if (process.env.NODE_ENV === 'production' && !process.env.NEXT_PHASE) {
        throw new Error(`Missing required environment variables: ${envValidation.missingVariables.join(", ")}`);
      }
    }
  } catch (error) {
    console.error('Environment validation error:', error);
    // Don't throw during build
  }
}

const isPublicRoute = createRouteMatcher([
  "/",
  "/new",
  "/sign-in",
  "/sign-up",
  "/api/health",
  "/api/webhooks/(.*)" // Allow all webhook routes to be public
]);

export default clerkMiddleware(async (auth, req) => {
  const { userId } = await auth();
  const url = req.nextUrl;

  // Handle root path redirection based on authentication status
  // Only redirect authenticated users to dashboard, let unauthenticated users stay on home page
  if (url.pathname === "/" && userId) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  // Protect non-public routes
  if (!isPublicRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  /*
   * Match all request paths except for the ones starting with:
   * - _next/static (static files)
   * - _next/image (image optimization files)
   * - favicon.ico (favicon file)
  * - public folder files (images, icons, media, etc.)
   */
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|mp4|webm)$).*)",
    "/",
    "/(api|trpc)(.*)"
  ],
};