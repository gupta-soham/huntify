// Plan configuration for Clerk billing integration
export const SUBSCRIPTION_PLANS = {
    base: {
        id: "cplan_30fqCY77rZuOfKOtc0Ko9VrOy4T",
        name: "Base Plan",
        generationLimit: 300,
        features: ["generations"],
    },
    premium: {
        id: "cplan_30fqN5nnUWNYm8oJLVMOkeoOZRw",
        name: "Premium Plan",
        generationLimit: 700,
        features: ["generations", "priority_support"],
    },
    pro: {
        id: "cplan_30fqyZPtQOJ4pon5whc9G4AML3W",
        name: "Pro Plan",
        generationLimit: 2500,
        features: ["generations", "priority_support", "advanced_analytics"],
    },
} as const;

export const FREE_TIER = {
    name: "Free Tier",
    generationLimit: 5,
    features: [],
} as const;

export type PlanType = keyof typeof SUBSCRIPTION_PLANS | "free";

export type GenerationType =
    | "cover_letter"
    | "resume_optimization"
    | "platform_message"
    | "cold_email";

export interface PlanLimits {
    plan: PlanType;
    generationLimit: number;
    currentUsage: number;
    remainingGenerations: number;
    resetDate: Date;
    daysUntilReset: number;
}

export function getPlanByClerkId(clerkPlanId: string): PlanType | null {
    for (const [key, plan] of Object.entries(SUBSCRIPTION_PLANS)) {
        if (plan.id === clerkPlanId) {
            return key as PlanType;
        }
    }

    // Handle common plan name mappings (Ambiguity Situations)
    const planNameMappings: Record<string, PlanType> = {
        'enterprise': 'pro',
        'basic': 'base',
        'standard': 'premium',
    };

    const lowerPlanId = clerkPlanId.toLowerCase();
    if (planNameMappings[lowerPlanId]) {
        return planNameMappings[lowerPlanId];
    }

    return null;
}

export function getPlanGenerationLimit(planType: PlanType): number {
    if (planType === "free") {
        return FREE_TIER.generationLimit;
    }
    return SUBSCRIPTION_PLANS[planType].generationLimit;
}

export function getPlanConfig(planType: PlanType): typeof FREE_TIER | typeof SUBSCRIPTION_PLANS[keyof typeof SUBSCRIPTION_PLANS] {
    if (planType === "free") {
        return FREE_TIER;
    }
    return SUBSCRIPTION_PLANS[planType];
}

// Helper function to map output type to generation type
export function getGenerationType(outputType: string): GenerationType {
    switch (outputType) {
        case 'coverLetter':
        case 'cover_letter':
            return 'cover_letter';
        case 'linkedinMessage':
        case 'twitterMessage':
        case 'ycMessage':
        case 'platformMessage':
        case 'platform_message':
            return 'platform_message';
        case 'coldEmail':
        case 'cold_email':
            return 'cold_email';
        default:
            return 'cover_letter';
    }
}