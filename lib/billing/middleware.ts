import { NextResponse } from 'next/server';
import { CreditManagementService } from './credit-management-service';

export enum BillingErrorType {
    GENERATION_LIMIT_EXCEEDED = "GENERATION_LIMIT_EXCEEDED",
    INVALID_PLAN = "INVALID_PLAN",
    SUBSCRIPTION_REQUIRED = "SUBSCRIPTION_REQUIRED",
    USAGE_TRACKING_FAILED = "USAGE_TRACKING_FAILED",
    PLAN_CHECK_FAILED = "PLAN_CHECK_FAILED",
}

export interface BillingError {
    type: BillingErrorType;
    message: string;
    details?: any;
    upgradeUrl?: string;
}

/**
 * Middleware to track usage and enforce generation limits
 */
export async function withUsageTracking(
    userId: string,
    handler: () => Promise<Response>
): Promise<Response> {
    try {
        // Check if user can generate
        const canGenerate = await CreditManagementService.canGenerate(userId);

        if (!canGenerate.canGenerate) {
            const credits = await CreditManagementService.getUserCredits(userId);

            return NextResponse.json(
                {
                    type: BillingErrorType.GENERATION_LIMIT_EXCEEDED,
                    message: `You have reached your generation limit of ${credits.totalCredits} for this month. Please upgrade your plan to continue.`,
                    details: {
                        currentUsage: credits.totalCredits - credits.creditsRemaining,
                        generationLimit: credits.totalCredits,
                        creditsRemaining: credits.creditsRemaining,
                        resetDate: credits.nextResetDate,
                    },
                    upgradeUrl: "/plans",
                } as BillingError,
                { status: 403 }
            );
        }

        // Execute the handler
        const response = await handler();

        // If successful, deduct credit
        if (response.ok) {
            await CreditManagementService.deductCredit(userId);
        }

        return response;
    } catch (error) {
        console.error('Billing middleware error:', error);

        // For critical errors, fail open but log the issue
        return NextResponse.json(
            {
                type: BillingErrorType.PLAN_CHECK_FAILED,
                message: "Unable to verify plan status. Please try again.",
                details: error,
            } as BillingError,
            { status: 500 }
        );
    }
}

/**
 * Check if user has access to a specific feature
 */
export async function checkFeatureAccess(
    userId: string,
    feature: string
): Promise<{ hasAccess: boolean; error?: BillingError }> {
    try {
        const credits = await CreditManagementService.getUserCredits(userId);

        if (feature === "generations") {
            return {
                hasAccess: credits.creditsRemaining > 0,
                error: credits.creditsRemaining === 0 ? {
                    type: BillingErrorType.GENERATION_LIMIT_EXCEEDED,
                    message: "Generation limit exceeded",
                    upgradeUrl: "/plans",
                } : undefined,
            };
        }

        return { hasAccess: true };
    } catch (error) {
        return {
            hasAccess: false,
            error: {
                type: BillingErrorType.PLAN_CHECK_FAILED,
                message: "Unable to verify feature access",
                details: error,
            },
        };
    }
}