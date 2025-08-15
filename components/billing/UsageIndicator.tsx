"use client";

import { Badge } from "@/components/ui/badge";
import { useAuth } from "@clerk/nextjs";
import { AlertTriangle, Zap } from "lucide-react";
import { memo } from "react";
import { useCredits } from "@/lib/billing/client-credit-manager";

function UsageIndicatorComponent() {
  const { userId } = useAuth();
  const { creditStatus, isLoading } = useCredits();

  if (!userId || isLoading) {
    return (
      <div className="flex items-center gap-2">
        <div className="w-4 h-4 bg-gray-200 rounded animate-pulse"></div>
        <div className="w-12 h-4 bg-gray-200 rounded animate-pulse"></div>
      </div>
    );
  }

  const usagePercentage =
    creditStatus.totalCredits > 0
      ? ((creditStatus.totalCredits - creditStatus.creditsRemaining) /
          creditStatus.totalCredits) *
        100
      : 0;
  const isNearLimit = usagePercentage >= 90;
  const isAtLimit = creditStatus.creditsRemaining === 0;

  return (
    <div className="flex items-center gap-2">
      {isAtLimit ? (
        <AlertTriangle className="h-4 w-4 text-red-500" />
      ) : (
        <Zap className="h-4 w-4 text-blue-500" />
      )}
      <Badge
        variant={
          isAtLimit ? "destructive" : isNearLimit ? "secondary" : "outline"
        }
        className="text-xs"
      >
        {creditStatus.creditsRemaining} credits
      </Badge>
      {creditStatus.error && (
        <span className="text-xs text-red-500" title={creditStatus.error}>
          ⚠️
        </span>
      )}
    </div>
  );
}

// Memoize the component to prevent unnecessary re-renders of the Navigation
export const UsageIndicator = memo(UsageIndicatorComponent);
