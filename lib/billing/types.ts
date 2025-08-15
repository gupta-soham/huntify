/**
 * Type definitions for billing and usage tracking
 */

export type GenerationType =
    | "cover_letter"
    | "resume_optimization"
    | "platform_message"
    | "cold_email";

export interface UsageRecord {
    id: number;
    userId: string;
    generationType: GenerationType;
    month: string; // 'YYYY-MM'
    count: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface UserSubscription {
    plan: import('./plans').PlanType;
    status: "active" | "canceled" | "past_due" | null;
    currentPeriodStart: Date | null;
    currentPeriodEnd: Date | null;
    generationLimit: number;
    currentUsage: number;
}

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

export interface UsageStats {
    totalGenerations: number;
    generationsByType: Record<GenerationType, number>;
    remainingGenerations: number;
    resetDate: Date;
    plan: import('./plans').PlanType;
    planName: string;
    generationLimit: number;
}