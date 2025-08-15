"use client";

import { ReactNode } from "react";
import {
  SignedIn as ClerkSignedIn,
  SignedOut as ClerkSignedOut,
  SignInButton,
  SignUpButton,
  UserButton,
  useUser as clerkUseUser,
} from "@clerk/nextjs";

// Check if we're in a build environment
const isBuildEnv =
  typeof window === "undefined" &&
  process.env.NEXT_PHASE === "phase-production-build";

// Create build-safe versions of Clerk components
const SignedIn = (props: { children: ReactNode }) => {
  if (isBuildEnv) {
    return null; // Don't render during build
  }
  return <ClerkSignedIn {...props} />;
};

const SignedOut = (props: { children: ReactNode }) => {
  if (isBuildEnv) {
    return null; // Don't render during build
  }
  return <ClerkSignedOut {...props} />;
};

// Create a build-safe version of useUser
const useUser = () => {
  if (isBuildEnv) {
    return { user: null, isSignedIn: false };
  }
  return clerkUseUser();
};

// Export components
export { SignedIn, SignedOut, SignInButton, SignUpButton, UserButton, useUser };
