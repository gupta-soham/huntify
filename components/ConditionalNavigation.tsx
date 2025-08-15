"use client";

import { usePathname } from "next/navigation";
import { Navbar } from "./LandingNavbar";
import Navigation from "./Navigation";

export function ConditionalNavigation() {
  const pathname = usePathname();

  // Use Navbar for landing/marketing pages
  const isLandingPage = pathname === "/" || pathname.startsWith("/landing");

  // Use Navigation for authenticated/dashboard pages
  if (isLandingPage) {
    return <Navbar />;
  }

  return <Navigation />;
}
