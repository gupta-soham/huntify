"use client";

import { Menu, X as XIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { memo, useState } from "react";
import {
  SignedIn,
  SignedOut,
  SignInButton,
  SignUpButton,
  UserButton,
} from "./AuthWrapper";

function NavigationComponent() {
  const pathname = usePathname();

  const isActive = (path: string) => {
    return pathname === path;
  };

  const [mobileOpen, setMobileOpen] = useState(false);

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
            {/* Mobile menu toggle */}
            <button
              type="button"
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((s) => !s)}
              className="sm:hidden inline-flex items-center justify-center p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
            >
              {mobileOpen ? (
                <XIcon className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>

            <SignedIn>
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

      {/* Mobile menu panel */}
      {mobileOpen && (
        <div className="sm:hidden fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute top-0 right-0 w-72 h-full bg-background border-l border-border shadow-lg p-6 overflow-auto">
            <div className="flex items-center justify-between mb-6">
              <Link
                href="/new"
                className="flex items-center text-lg font-bold text-gradient-orange"
              >
                <img src="/logo.svg" alt="Huntify" className="mr-2 w-6 h-6" />
                Huntify
              </Link>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMobileOpen(false)}
                className="p-2 text-muted-foreground hover:text-foreground rounded-md"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>

            <SignedIn>
              <nav className="flex flex-col space-y-3">
                <Link
                  href="/new"
                  onClick={() => setMobileOpen(false)}
                  className="px-2 py-2 rounded-md text-foreground"
                >
                  New Application
                </Link>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="px-2 py-2 rounded-md text-foreground"
                >
                  Dashboard
                </Link>
                <Link
                  href="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="px-2 py-2 rounded-md text-foreground"
                >
                  Profile
                </Link>
                <Link
                  href="/plans"
                  onClick={() => setMobileOpen(false)}
                  className="px-2 py-2 rounded-md text-foreground"
                >
                  Plans
                </Link>
              </nav>
            </SignedIn>

            <SignedOut>
              <nav className="flex flex-col space-y-3">
                <Link
                  href="/plans"
                  onClick={() => setMobileOpen(false)}
                  className="px-2 py-2 rounded-md text-foreground"
                >
                  Pricing
                </Link>
              </nav>
              <div className="mt-6 flex flex-col space-y-3">
                <SignInButton mode="modal">
                  <button
                    onClick={() => setMobileOpen(false)}
                    className="w-full px-4 py-2 rounded-md bg-secondary text-secondary-foreground"
                  >
                    Sign In
                  </button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <button
                    onClick={() => setMobileOpen(false)}
                    className="w-full px-4 py-2 rounded-md bg-primary text-primary-foreground"
                  >
                    Sign Up
                  </button>
                </SignUpButton>
              </div>
            </SignedOut>
          </div>
        </div>
      )}
    </nav>
  );
}

// Memoize the Navigation component to avoid unnecessary re-renders
export default memo(NavigationComponent);
