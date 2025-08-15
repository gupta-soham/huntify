"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@clerk/nextjs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Zap } from "lucide-react";
import Link from "next/link";

interface CreditStatus {
  creditsRemaining: number;
  totalCredits: number;
  nextResetDate: Date | null;
  daysUntilReset: number;
}

export function UsageDashboard() {
  const { userId, has } = useAuth();
  const [credits, setCredits] = useState<CreditStatus | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchCredits = useCallback(async () => {
    if (!userId) return;

    try {
      const response = await fetch("/api/billing/credits");
      if (response.ok) {
        const result = await response.json();
        setCredits(result.data);
      }
    } catch (error) {
      console.error("Failed to fetch credits:", error);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchCredits();
  }, [fetchCredits]);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Credit Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-2 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-1/3"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!credits) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Credit Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-500">Unable to load credit data</p>
        </CardContent>
      </Card>
    );
  }

  const planName = has?.({ plan: "base" })
    ? "Base"
    : has?.({ plan: "premium" })
      ? "Premium"
      : has?.({ plan: "pro" })
        ? "Pro"
        : "Free";

  const creditsUsed = credits.totalCredits - credits.creditsRemaining;
  const usagePercentage =
    credits.totalCredits > 0 ? (creditsUsed / credits.totalCredits) * 100 : 0;
  const isNearLimit = usagePercentage >= 90;
  const isAtLimit = credits.creditsRemaining === 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5" />
          Credit Overview
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium">Current Plan</span>
          <span className="font-semibold text-blue-600">{planName}</span>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm">Credits Used</span>
            <span className="text-sm font-medium">
              {creditsUsed} / {credits.totalCredits}
            </span>
          </div>
          <Progress value={Math.min(100, usagePercentage)} className="h-2" />
          <div className="text-xs text-gray-500">
            {credits.creditsRemaining} credits remaining
          </div>
        </div>

        {credits.nextResetDate && (
          <div className="text-xs text-gray-500">
            Credits reset on{" "}
            {new Date(credits.nextResetDate).toLocaleDateString()} (
            {credits.daysUntilReset} days)
          </div>
        )}

        {isAtLimit && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5" />
              <div className="flex-1">
                <p className="text-red-800 text-sm font-medium">
                  No credits remaining
                </p>
                <p className="text-red-700 text-xs mt-1">
                  Upgrade your plan to continue generating content.
                </p>
              </div>
            </div>
            <Link href="/plans" className="mt-2 block">
              <Button size="sm" className="w-full">
                Upgrade Plan
              </Button>
            </Link>
          </div>
        )}

        {isNearLimit && !isAtLimit && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5" />
              <div className="flex-1">
                <p className="text-yellow-800 text-sm font-medium">
                  Running low on credits
                </p>
                <p className="text-yellow-700 text-xs mt-1">
                  You've used {Math.round(usagePercentage)}% of your monthly
                  credits.
                </p>
              </div>
            </div>
            <Link href="/plans" className="mt-2 block">
              <Button variant="outline" size="sm" className="w-full">
                Consider Upgrading
              </Button>
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
