"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <div className="fixed inset-x-0 z-50 top-0 flex justify-center">
        <nav
          className={`flex h-16 w-full max-w-6xl transition-all duration-500 items-center justify-between px-6 mx-4 mt-4 rounded-xl ${
            isScrolled
              ? "bg-gradient-to-r from-white/8 via-white/12 to-white/8 backdrop-blur-sm backdrop-saturate-200 shadow-2xl shadow-black/10 border border-white/20"
              : "bg-gradient-to-r from-white/2 via-white/4 to-white/2 backdrop-blur-[2px] backdrop-saturate-150 border border-white/5"
          }`}
          style={{
            boxShadow: isScrolled
              ? "0 8px 32px rgba(0, 0, 0, 0.12), 0 2px 6px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.3)"
              : "0 4px 16px rgba(0, 0, 0, 0.04), inset 0 1px 0 rgba(255, 255, 255, 0.15)",
            transform: isScrolled ? "scale(1.02)" : "scale(1)",
            backdropFilter: isScrolled
              ? "blur(6px) saturate(200%) brightness(110%)"
              : "blur(2px) saturate(150%) brightness(105%)",
          }}
        >
          <div className="flex items-center">
            <Link href="/" className="transition-opacity hover:opacity-80">
              <div className="flex items-center space-x-3">
                <img
                  src="/logo.svg"
                  alt="Huntify Logo"
                  className="flex items-center w-8 h-8 justify-center"
                />
                <span className="text-xl font-bold text-gradient-orange">
                  Huntify
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <a
              href="#features"
              className="text-sm font-semibold text-gray-900 hover:text-black transition-all duration-300 hover:drop-shadow-sm"
              style={{
                textShadow:
                  "0 1px 3px rgba(255, 255, 255, 0.9), 0 0 8px rgba(255, 255, 255, 0.4)",
                filter: "contrast(1.2)",
              }}
            >
              Features
            </a>
            <a
              href="#pricing"
              className="text-sm font-semibold text-gray-900 hover:text-black transition-all duration-300 hover:drop-shadow-sm"
              style={{
                textShadow:
                  "0 1px 3px rgba(255, 255, 255, 0.9), 0 0 8px rgba(255, 255, 255, 0.4)",
                filter: "contrast(1.2)",
              }}
            >
              Pricing
            </a>
            <a
              href="#testimonials"
              className="text-sm font-semibold text-gray-900 hover:text-black transition-all duration-300 hover:drop-shadow-sm"
              style={{
                textShadow:
                  "0 1px 3px rgba(255, 255, 255, 0.9), 0 0 8px rgba(255, 255, 255, 0.4)",
                filter: "contrast(1.2)",
              }}
            >
              Reviews
            </a>
          </div>

          {/* Desktop CTA Buttons */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/dashboard"
              className="text-sm font-semibold text-gray-900 hover:text-black transition-all duration-300 px-4 py-2 rounded-lg hover:bg-white/15 hover:backdrop-blur-sm"
              style={{
                textShadow:
                  "0 1px 3px rgba(255, 255, 255, 0.9), 0 0 8px rgba(255, 255, 255, 0.4)",
                filter: "contrast(1.2)",
              }}
            >
              Dashboard
            </Link>
            <Link
              href="/new"
              className="bg-gradient-orange hover-gradient-orange shadow-orange text-white text-sm font-semibold px-4 py-2 rounded-lg transition-all duration-300 hover:scale-105"
              style={{
                filter: "contrast(1.1) brightness(1.05)",
              }}
            >
              Get Started
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {isMobileMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </nav>
      </div>

      {/* Mobile Menu */}
      <div
        className={`fixed inset-0 z-40 md:hidden transition-opacity duration-300 ${
          isMobileMenuOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        <div className="absolute inset-0 bg-black/30 backdrop-blur-md" />
        <div
          className={`absolute top-0 right-0 h-full w-80 bg-gradient-to-b from-white/15 via-white/10 to-white/15 backdrop-blur-md backdrop-saturate-200 border-l border-white/20 shadow-2xl transform transition-transform duration-500 ${
            isMobileMenuOpen ? "translate-x-0" : "translate-x-full"
          }`}
          style={{
            boxShadow:
              "-8px 0 32px rgba(0, 0, 0, 0.15), inset 1px 0 0 rgba(255, 255, 255, 0.3)",
            backdropFilter: "blur(8px) saturate(200%) brightness(110%)",
          }}
        >
          <div className="flex flex-col h-full p-6">
            <div className="flex justify-end mb-8">
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <nav className="flex flex-col gap-6">
              <a
                href="#features"
                className="text-lg font-medium text-gray-900 hover:text-gray-600 transition-all duration-300 p-3 rounded-lg hover:bg-white/20 hover:backdrop-blur-sm"
                style={{ textShadow: "0 1px 2px rgba(255, 255, 255, 0.8)" }}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Features
              </a>
              <a
                href="#pricing"
                className="text-lg font-medium text-gray-900 hover:text-gray-600 transition-all duration-300 p-3 rounded-lg hover:bg-white/20 hover:backdrop-blur-sm"
                style={{ textShadow: "0 1px 2px rgba(255, 255, 255, 0.8)" }}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Pricing
              </a>
              <a
                href="#testimonials"
                className="text-lg font-medium text-gray-900 hover:text-gray-600 transition-all duration-300 p-3 rounded-lg hover:bg-white/20 hover:backdrop-blur-sm"
                style={{ textShadow: "0 1px 2px rgba(255, 255, 255, 0.8)" }}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Reviews
              </a>
            </nav>

            <div className="mt-auto flex flex-col gap-4">
              <Link
                href="/dashboard"
                className="text-center py-3 px-4 text-gray-800 hover:text-gray-900 transition-all duration-300 rounded-lg hover:bg-white/20 hover:backdrop-blur-sm"
                style={{ textShadow: "0 1px 2px rgba(255, 255, 255, 0.8)" }}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Dashboard
              </Link>
              <Link
                href="/new"
                className="bg-gradient-orange hover-gradient-orange text-white text-center py-3 rounded-lg transition-all duration-300 font-medium shadow-lg shadow-orange-500/25 hover:shadow-xl hover:shadow-orange-500/30"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
