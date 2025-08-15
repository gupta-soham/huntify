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

const SignedIn = (props: { children: ReactNode }) => {
  return <ClerkSignedIn {...props} />;
};

const SignedOut = (props: { children: ReactNode }) => {
  return <ClerkSignedOut {...props} />;
};

const useUser = () => {
  return clerkUseUser();
};

// Export components
export { SignedIn, SignedOut, SignInButton, SignUpButton, UserButton, useUser };
