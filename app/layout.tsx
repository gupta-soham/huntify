import { ConditionalNavigation } from "@/components/ConditionalNavigation";
import { Toaster } from "@/components/ui/sonner";
import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Lora, Outfit, Roboto_Mono } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const lora = Lora({
  variable: "--font-serif",
  subsets: ["latin"],
  display: "swap",
});

const robotoMono = Roboto_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Huntify - AI-Powered LaTeX Resume Optimization",
  description:
    "Hunt your dream job with AI-tailored LaTeX resumes. Generate optimized cover letters, cold emails and social media outreach while analyzing company insights.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

  if (!publishableKey) {
    throw new Error("Missing NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY");
  }

  return (
    <html lang="en">
      <body
        className={`${outfit.variable} ${lora.variable} ${robotoMono.variable} antialiased`}
        suppressHydrationWarning={true}
      >
        <ClerkProvider publishableKey={publishableKey}>
          <ConditionalNavigation />
          {children}
          <Toaster />
        </ClerkProvider>
      </body>
    </html>
  );
}
