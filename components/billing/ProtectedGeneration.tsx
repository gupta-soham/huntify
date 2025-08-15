"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Lock, Zap } from "lucide-react";
import Link from "next/link";

interface CreditStatus {
  creditsRemaining: number;
  totalCredits: number;
  nextResetDate: Date | null;
  daysUntilReset: number;
}

interface ProtectedGenerationProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  showUsageInfo?: boolean;
}

export function ProtectedGeneration({
  children,
  fallback,
  showUsageInfo = true,
}: ProtectedGenerationProps) {
  const { userId, isLoaded } = useAuth();
  const [credits, setCredits] = useState<CreditStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [canGenerate, setCanGenerate] = useState(true);

  useEffect(() => {
    if (!isLoaded || !userId) {
      setLoading(false);
      return;
    }

    const fetchCredits = async () => {
      try {
        const response = await fetch("/api/billing/credits");
        if (response.ok) {
          const result = await response.json();
          setCredits(result.data);
          setCanGenerate(result.data.creditsRemaining > 0);
        } else {
          // If API fails, allow generation (fail open)
          setCanGenerate(true);
        }
      } catch (error) {
        console.error("Failed to fetch credits:", error);
        // If API fails, allow generation (fail open)
        setCanGenerate(true);
      } finally {
        setLoading(false);
      }
    };

    fetchCredits();
  }, [userId, isLoaded]);

  // Show loading state
  if (loading || !isLoaded) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        <div className="h-8 bg-gray-200 rounded"></div>
      </div>
    );
  }

  // If user is not signed in, show sign-in prompt
  if (!userId) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5" />
            Sign In Required
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600 mb-4">
            Please sign in to generate content.
          </p>
          <Link href="/sign-in">
            <Button className="w-full">Sign In</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  // If user can generate, show the children
  if (canGenerate) {
    return (
      <>
        {children}
        {showUsageInfo && credits && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center gap-2 text-sm text-blue-800">
              <Zap className="h-4 w-4" />
              <span>
                {credits.creditsRemaining} of {credits.totalCredits} credits
                remaining
              </span>
            </div>
            {credits.nextResetDate && (
              <div className="text-xs text-blue-600 mt-1">
                Resets {new Date(credits.nextResetDate).toLocaleDateString()} (
                {credits.daysUntilReset} days)
              </div>
            )}
          </div>
        )}
      </>
    );
  }

  // If user has reached their limit, show upgrade prompt
  if (fallback) {
    return <>{fallback}</>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-orange-600" />
          Generation Limit Reached
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {credits && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
            <p className="text-orange-800 text-sm font-medium mb-2">
              You've used all {credits.totalCredits} credits for this month.
            </p>
            {credits.nextResetDate && (
              <p className="text-orange-700 text-xs">
                Your credits will reset on{" "}
                {new Date(credits.nextResetDate).toLocaleDateString()} (
                {credits.daysUntilReset} days remaining).
              </p>
            )}
          </div>
        )}

        <div className="space-y-3">
          <p className="text-gray-600 text-sm">
            Upgrade your plan to continue generating content or wait for your
            credits to reset.
          </p>

          <div className="flex gap-2">
            <Link href="/plans" className="flex-1">
              <Button className="w-full">Upgrade Plan</Button>
            </Link>
            <Link href="/dashboard" className="flex-1">
              <Button variant="outline" className="w-full">
                View Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
