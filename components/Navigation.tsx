"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { memo } from "react";
import {
  SignedIn,
  SignedOut,
  SignInButton,
  SignUpButton,
  UserButton,
} from "./AuthWrapper";
import { UsageIndicator } from "./billing/UsageIndicator";

function NavigationComponent() {
  const pathname = usePathname();

  const isActive = (path: string) => {
    return pathname === path;
  };

  return (
    <nav className="bg-background border-b border-border shadow-tweakcn-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <div className="flex-shrink-0 flex items-center">
              <Link
                href="/new"
                className="flex text-xl font-bold text-gradient-orange"
              >
                <img
                  src="/logo.svg"
                  alt="Huntify Logo"
                  className="mr-2 w-8 h-8"
                />
                Huntify
              </Link>
            </div>
            <SignedIn>
              <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                <Link
                  href="/new"
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors ${
                    isActive("/new")
                      ? "border-primary text-foreground"
                      : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"
                  }`}
                >
                  New Application
                </Link>
                <Link
                  href="/dashboard"
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors ${
                    isActive("/dashboard")
                      ? "border-primary text-foreground"
                      : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"
                  }`}
                >
                  Dashboard
                </Link>
                <Link
                  href="/profile"
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors ${
                    isActive("/profile")
                      ? "border-primary text-foreground"
                      : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"
                  }`}
                >
                  Profile
                </Link>
                <Link
                  href="/plans"
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors ${
                    isActive("/plans")
                      ? "border-primary text-foreground"
                      : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"
                  }`}
                >
                  Plans
                </Link>
                {/* <Link
                  href="/theme-showcase"
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors ${isActive("/theme-showcase") ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"}`}
                >
                  Theme
                </Link> */}
              </div>
            </SignedIn>
          </div>
          <div className="flex items-center gap-4">
            <SignedIn>
              <UsageIndicator />
              <UserButton afterSignOutUrl="/" />
            </SignedIn>
            <SignedOut>
              <div className="hidden sm:flex sm:items-center sm:space-x-8 sm:mr-6">
                <Link
                  href="/plans"
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors ${
                    isActive("/plans")
                      ? "border-primary text-foreground"
                      : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"
                  }`}
                >
                  Pricing
                </Link>
              </div>
              <div className="flex gap-4">
                <SignInButton mode="modal">
                  <button className="px-4 py-2 rounded-md bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors shadow-tweakcn-sm hover:shadow-tweakcn">
                    Sign In
                  </button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <button className="px-4 py-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shadow-tweakcn-sm hover:shadow-tweakcn">
                    Sign Up
                  </button>
                </SignUpButton>
              </div>
            </SignedOut>
          </div>
        </div>
      </div>
    </nav>
  );
}

// Memoize the Navigation component to prevent re-renders when UsageIndicator updates
export default memo(NavigationComponent);
