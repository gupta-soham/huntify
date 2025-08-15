// Billing and subscription types for Easy Hunting

export type PlanType = 'base' | 'premium' | 'pro' | 'free'

export type GenerationType = 'cover_letter' | 'resume_optimization' | 'platform_message' | 'cold_email'

export type SubscriptionStatus = 'active' | 'canceled' | 'past_due' | null

export interface PlanConfig {
    id: string
    name: string
    generationLimit: number
    features: string[]
}

export interface PlanLimits {
    plan: PlanType
    generationLimit: number
    currentUsage: number
    remainingGenerations: number
    resetDate: Date
}

export interface UserSubscription {
    plan: PlanType
    status: SubscriptionStatus
    currentPeriodStart: Date | null
    currentPeriodEnd: Date | null
    generationLimit: number
    currentUsage: number
}

export interface UsageRecord {
    id: number
    userId: string
    generationType: GenerationType
    month: string // 'YYYY-MM'
    count: number
    createdAt: Date
    updatedAt: Date
}

export interface PlanFeature {
    id: string
    name: string
    description: string
    included: boolean
}

export interface SubscriptionPlan {
    id: string
    name: string
    price: number
    interval: 'month' | 'year'
    generationLimit: number
    features: PlanFeature[]
    popular?: boolean
}

export enum BillingErrorType {
    GENERATION_LIMIT_EXCEEDED = 'GENERATION_LIMIT_EXCEEDED',
    INVALID_PLAN = 'INVALID_PLAN',
    SUBSCRIPTION_REQUIRED = 'SUBSCRIPTION_REQUIRED',
    PLAN_CHECK_FAILED = 'PLAN_CHECK_FAILED'
}

export interface BillingError {
    type: BillingErrorType
    message: string
    details?: any
    upgradeUrl?: string
}

export interface UsageStats {
    totalGenerations: number
    coverLetters: number
    resumeOptimizations: number
    platformMessages: number
    coldEmails: number
    month: string
}