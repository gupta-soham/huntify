import { ConditionalNavigation } from "@/components/ConditionalNavigation";
import { Toaster } from "@/components/ui/sonner";
import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata, Viewport } from "next";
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
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "https://huntify.vercel.app"
  ),
  title: {
    default: "Huntify — AI-Powered LaTeX Resume Optimization",
    template: `%s | Huntify`,
  },
  description:
    "Hunt your dream job with AI-tailored LaTeX resumes. Generate optimized cover letters, cold emails and social media outreach while analyzing company insights for targeted job applications.",
  keywords: [
    "resume",
    "LaTeX",
    "AI",
    "job hunting",
    "cover letter",
    "career",
    "job application",
    "resume optimization",
    "cold email",
    "social media outreach",
    "company research",
    "job search",
    "professional development",
  ],
  authors: [{ name: "Huntify Team" }],

  // Open Graph
  openGraph: {
    title: "Huntify — AI-Powered LaTeX Resume Optimization",
    description:
      "Hunt your dream job with AI-tailored LaTeX resumes. Generate optimized cover letters, cold emails and social media outreach while analyzing company insights.",
    images: ["/og.png"],
    siteName: "Huntify",
    type: "website",
  },

  // Twitter Card
  twitter: {
    card: "summary_large_image",
    title: "Huntify — AI-Powered LaTeX Resume Optimization",
    description:
      "Hunt your dream job with AI-tailored LaTeX resumes. Generate optimized cover letters and company insights for targeted applications.",
    images: ["/og.png"],
    creator: "@sohamgpt",
  },

  // Additional metadata
  icons: {
    icon: "/favicon.ico",
  },
};

// Add viewport export as recommended by Next.js
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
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
