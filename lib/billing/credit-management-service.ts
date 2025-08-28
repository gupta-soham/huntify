/**
 * Credit Management Service
 * Efficient credit-based system with simple debit/credit operations
 */

import { db } from '../db';
import { userCredits, userSubscriptions } from '../db/schema';
import { eq, sql } from 'drizzle-orm';
import { type GenerationType, getPlanGenerationLimit, FREE_TIER } from './plans';

export class CreditManagementService {
    /**
     * Initialize credits for a new user
     */
    static async initializeUserCredits(
        userId: string,
        planType: string = 'free',
        currentPeriodEnd?: Date
    ): Promise<void> {
        try {
            const totalCredits = getPlanGenerationLimit(planType as any);

            // Calculate next reset date
            let nextResetDate: Date;

            if (currentPeriodEnd) {
                // Use the actual subscription period end as reset date
                nextResetDate = new Date(currentPeriodEnd);
            } else {
                // Fallback to first of next month
                const now = new Date();
                nextResetDate = new Date(now.getFullYear(), now.getMonth() + 1, 1, 0, 0, 0, 0);
            }

            await db.insert(userCredits).values({
                userId,
                creditsRemaining: totalCredits,
                totalCredits,
                lastResetDate: new Date(),
                nextResetDate,
            });

            console.log(`🆕 Credits initialized for user ${userId}: ${totalCredits} credits, next reset: ${nextResetDate.toISOString()}`);
        } catch (error) {
            console.error('Error initializing user credits:', error);
            throw error;
        }
    }

    /**
     * Get user's current credit status with retry logic and fallback
     */
    static async getUserCredits(userId: string): Promise<{
        creditsRemaining: number;
        totalCredits: number;
        nextResetDate: Date | null;
        daysUntilReset: number;
    }> {
        const maxRetries = 3;
        let lastError: any;

        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                const credits = await db
                    .select()
                    .from(userCredits)
                    .where(eq(userCredits.userId, userId))
                    .limit(1);

                if (credits.length === 0) {
                    // Initialize credits for new user
                    await this.initializeUserCredits(userId);
                    return this.getUserCredits(userId);
                }

                const userCredit = credits[0];
                const daysUntilReset = userCredit.nextResetDate
                    ? Math.ceil((userCredit.nextResetDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
                    : 0;

                return {
                    creditsRemaining: userCredit.creditsRemaining,
                    totalCredits: userCredit.totalCredits,
                    nextResetDate: userCredit.nextResetDate,
                    daysUntilReset: Math.max(0, daysUntilReset)
                };
            } catch (error) {
                lastError = error;
                console.error(`Error getting user credits (attempt ${attempt}/${maxRetries}):`, error);

                // If it's a connection error and we have retries left, wait and retry
                if (attempt < maxRetries && this.isConnectionError(error)) {
                    const delay = Math.min(1000 * Math.pow(2, attempt - 1), 5000); // Exponential backoff, max 5s
                    console.log(`Retrying in ${delay}ms...`);
                    await new Promise(resolve => setTimeout(resolve, delay));
                    continue;
                }

                // If all retries failed or it's not a connection error, break
                break;
            }
        }

        // If all retries failed, return fallback values
        console.error('All retries failed for getUserCredits, returning fallback values');
        return this.getFallbackCredits();
    }

    /**
     * Check if error is a connection-related error that should be retried
     */
    private static isConnectionError(error: any): boolean {
        const errorMessage = error?.message?.toLowerCase() || '';
        const errorCode = error?.code?.toLowerCase() || '';

        return (
            errorMessage.includes('connect timeout') ||
            errorMessage.includes('fetch failed') ||
            errorMessage.includes('connection') ||
            errorCode.includes('timeout') ||
            errorCode.includes('connect')
        );
    }

    /**
     * Get fallback credit values when database is unavailable
     */
    private static getFallbackCredits(): {
        creditsRemaining: number;
        totalCredits: number;
        nextResetDate: Date | null;
        daysUntilReset: number;
    } {
        // Return conservative fallback values based on free tier
        const nextMonth = new Date();
        nextMonth.setMonth(nextMonth.getMonth() + 1, 1);
        nextMonth.setHours(0, 0, 0, 0);

        return {
            creditsRemaining: FREE_TIER.generationLimit,
            totalCredits: FREE_TIER.generationLimit,
            nextResetDate: nextMonth,
            daysUntilReset: Math.ceil((nextMonth.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
        };
    }

    /**
     * Check if user can generate (has credits) and perform automatic reset if needed
     */
    static async canGenerate(userId: string): Promise<{
        canGenerate: boolean;
        creditsRemaining: number;
        reason?: string;
    }> {
        try {
            // Check and perform reset if needed
            await this.checkAndResetCredits(userId);

            const credits = await this.getUserCredits(userId);

            if (credits.creditsRemaining <= 0) {
                return {
                    canGenerate: false,
                    creditsRemaining: 0,
                    reason: 'No credits remaining'
                };
            }

            return {
                canGenerate: true,
                creditsRemaining: credits.creditsRemaining
            };
        } catch (error) {
            console.error('Error checking generation capability:', error);

            // In case of database errors, allow generation but log the issue
            // This prevents the app from being completely broken due to DB issues
            console.warn('Database unavailable, allowing generation with fallback logic');
            return {
                canGenerate: true,
                creditsRemaining: 1, // Conservative fallback
                reason: 'Database temporarily unavailable'
            };
        }
    }

    /**
     * Deduct one credit (simplified without request tracking)
     */
    static async deductCredit(userId: string): Promise<boolean> {
        try {
            // Deduct credit atomically with optimistic locking
            const result = await db
                .update(userCredits)
                .set({
                    creditsRemaining: sql`credits_remaining - 1`,
                    updatedAt: new Date()
                })
                .where(
                    eq(userCredits.userId, userId)
                );

            if (result.rowCount === 0) {
                console.warn(`Failed to deduct credit for user ${userId} - user not found`);
                return false;
            }

            console.log(`✅ Credit deducted for user ${userId}`);
            return true;
        } catch (error) {
            console.error('Error deducting credit:', error);
            return false;
        }
    }

    /**
     * Reset credits based on subscription plan (legacy method)
     */
    static async resetCredits(userId: string, planType?: string): Promise<void> {
        try {
            // Get current subscription if planType not provided
            if (!planType) {
                const subscription = await db
                    .select({ planType: userSubscriptions.planType })
                    .from(userSubscriptions)
                    .where(eq(userSubscriptions.userId, userId))
                    .limit(1);

                planType = subscription.length > 0 ? subscription[0].planType : 'free';
            }

            const totalCredits = getPlanGenerationLimit(planType as any);

            // Calculate next reset date (legacy: first of next month)
            const now = new Date();
            const nextResetDate = new Date(now.getFullYear(), now.getMonth() + 1, 1, 0, 0, 0, 0);

            await db
                .update(userCredits)
                .set({
                    creditsRemaining: totalCredits,
                    totalCredits,
                    lastResetDate: new Date(),
                    nextResetDate,
                    updatedAt: new Date()
                })
                .where(eq(userCredits.userId, userId));

            console.log(`🔄 Credits reset for user ${userId}: ${totalCredits} credits (${planType} plan)`);
        } catch (error) {
            console.error('Error resetting credits:', error);
            throw error;
        }
    }

    /**
     * Reset credits with proper period-based calculation
     */
    static async resetCreditsWithPeriod(
        userId: string,
        planType: string,
        currentPeriodStart?: Date,
        currentPeriodEnd?: Date,
        providedNextResetDate?: Date
    ): Promise<void> {
        try {
            const totalCredits = getPlanGenerationLimit(planType as any);

            // Use provided reset date or calculate based on subscription period
            let nextResetDate: Date;

            if (providedNextResetDate) {
                // Use the pre-calculated reset date from webhook (handles annual/monthly logic)
                nextResetDate = new Date(providedNextResetDate);
            } else if (currentPeriodEnd) {
                // Fallback: Use the actual subscription period end as reset date
                nextResetDate = new Date(currentPeriodEnd);
            } else if (currentPeriodStart) {
                // Fallback: If we have period start, calculate next month from that date
                const startDate = new Date(currentPeriodStart);
                nextResetDate = new Date(startDate.getFullYear(), startDate.getMonth() + 1, startDate.getDate(), startDate.getHours(), startDate.getMinutes(), startDate.getSeconds());
            } else {
                // Fallback: First of next month
                const now = new Date();
                nextResetDate = new Date(now.getFullYear(), now.getMonth() + 1, 1, 0, 0, 0, 0);
            }

            await db
                .update(userCredits)
                .set({
                    creditsRemaining: totalCredits,
                    totalCredits,
                    lastResetDate: new Date(),
                    nextResetDate,
                    updatedAt: new Date()
                })
                .where(eq(userCredits.userId, userId));

            console.log(`🔄 Credits reset for user ${userId}: ${totalCredits} credits (${planType} plan), next reset: ${nextResetDate.toISOString()}`);
        } catch (error) {
            console.error('Error resetting credits with period:', error);
            throw error;
        }
    }

    /**
     * Upgrade credits without resetting consumed credits (for mid-cycle upgrades)
     */
    static async upgradeCreditsWithoutReset(userId: string, planType: string): Promise<void> {
        try {
            const newTotalCredits = getPlanGenerationLimit(planType as any);

            // Get current credits to calculate the difference
            const currentCredits = await db
                .select()
                .from(userCredits)
                .where(eq(userCredits.userId, userId))
                .limit(1);

            if (currentCredits.length === 0) {
                // If no credits exist, initialize them
                await this.initializeUserCredits(userId, planType);
                return;
            }

            const current = currentCredits[0];
            const creditsUsed = current.totalCredits - current.creditsRemaining;
            const newRemainingCredits = Math.max(0, newTotalCredits - creditsUsed);

            await db
                .update(userCredits)
                .set({
                    totalCredits: newTotalCredits,
                    creditsRemaining: newRemainingCredits,
                    updatedAt: new Date()
                    // Keep the same nextResetDate - don't change it for mid-cycle upgrades
                })
                .where(eq(userCredits.userId, userId));

            console.log(`⬆️ Credits upgraded for user ${userId}: ${newTotalCredits} total, ${newRemainingCredits} remaining (${planType} plan)`);
        } catch (error) {
            console.error('Error upgrading credits without reset:', error);
            throw error;
        }
    }

    /**
     * Check if credits need to be reset and perform reset
     */
    static async checkAndResetCredits(userId: string): Promise<boolean> {
        try {
            const credits = await db
                .select()
                .from(userCredits)
                .where(eq(userCredits.userId, userId))
                .limit(1);

            if (credits.length === 0) {
                await this.initializeUserCredits(userId);
                return true;
            }

            const userCredit = credits[0];
            const now = new Date();

            // Check if reset is needed
            if (userCredit.nextResetDate && now >= userCredit.nextResetDate) {
                // Get subscription info to determine if user should be demoted
                const subscription = await db
                    .select()
                    .from(userSubscriptions)
                    .where(eq(userSubscriptions.userId, userId))
                    .limit(1);

                let planType = 'free';
                let nextResetDate: Date;

                if (subscription.length > 0) {
                    const sub = subscription[0];
                    // Check if subscription is still active
                    if (sub.currentPeriodEnd && now < sub.currentPeriodEnd) {
                        planType = sub.planType;

                        // Calculate next reset date based on billing interval
                        if (sub.billingInterval === 'annual') {
                            // For annual subscriptions: continue monthly resets until period end
                            const currentResetDate = new Date(userCredit.nextResetDate);
                            nextResetDate = new Date(currentResetDate.getTime());
                            nextResetDate.setMonth(nextResetDate.getMonth() + 1);

                            // If next reset would be after period end, set it to period end
                            if (nextResetDate > sub.currentPeriodEnd) {
                                nextResetDate = new Date(sub.currentPeriodEnd);
                            }

                            console.log(`📅 Annual subscription monthly reset: next reset = ${nextResetDate.toISOString()}`);
                        } else {
                            // For monthly subscriptions: reset at period end
                            nextResetDate = new Date(sub.currentPeriodEnd);
                        }
                    } else {
                        // Subscription expired, demote to free
                        await this.demoteToFreePlan(userId);
                        planType = 'free';

                        // Set next reset to first of next month for free users
                        nextResetDate = new Date(now.getFullYear(), now.getMonth() + 1, 1, 0, 0, 0, 0);
                    }
                } else {
                    // No subscription, set next reset to first of next month
                    nextResetDate = new Date(now.getFullYear(), now.getMonth() + 1, 1, 0, 0, 0, 0);
                }

                // Reset credits with the calculated next reset date
                await this.resetCreditsWithPeriod(userId, planType, undefined, undefined, nextResetDate);
                return true;
            }

            return false;
        } catch (error) {
            console.error('Error checking/resetting credits:', error);
            return false;
        }
    }

    /**
     * Demote user to free plan when subscription expires
     */
    static async demoteToFreePlan(userId: string): Promise<void> {
        try {
            await db
                .update(userSubscriptions)
                .set({
                    planType: 'free',
                    planName: 'free',
                    status: 'canceled',
                    updatedAt: new Date()
                })
                .where(eq(userSubscriptions.userId, userId));

            console.log(`⬇️ User ${userId} demoted to free plan`);
        } catch (error) {
            console.error('Error demoting to free plan:', error);
            throw error;
        }
    }

    /**
     * Update user subscription and reset credits accordingly
     */
    static async updateSubscription(
        userId: string,
        subscriptionData: {
            planId?: string;
            planName: string;
            planType: string;
            status: string;
            billingInterval?: string;
            currentPeriodStart?: Date;
            currentPeriodEnd?: Date;
            subscriptionId?: string;
            nextResetDate?: Date;
        }
    ): Promise<void> {
        try {
            // Upsert subscription
            await db
                .insert(userSubscriptions)
                .values({
                    userId,
                    ...subscriptionData,
                    lastBillingSync: new Date(),
                })
                .onConflictDoUpdate({
                    target: userSubscriptions.userId,
                    set: {
                        ...subscriptionData,
                        lastBillingSync: new Date(),
                        updatedAt: new Date()
                    }
                });

            // Only reset credits if this is NOT a mid-cycle upgrade
            // Mid-cycle upgrade = currentPeriodStart > current date
            const now = new Date();
            const shouldResetCredits = !subscriptionData.currentPeriodStart ||
                subscriptionData.currentPeriodStart <= now;

            if (shouldResetCredits) {
                // Reset credits to match new plan with proper period-based reset date
                await this.resetCreditsWithPeriod(
                    userId,
                    subscriptionData.planType,
                    subscriptionData.currentPeriodStart,
                    subscriptionData.currentPeriodEnd,
                    subscriptionData.nextResetDate
                );
                console.log(`🔄 Credits reset for user ${userId} (new billing period)`);
            } else {
                // Mid-cycle upgrade: just update the total credits without resetting consumed credits
                await this.upgradeCreditsWithoutReset(userId, subscriptionData.planType);
                console.log(`⬆️ Credits upgraded for user ${userId} (mid-cycle upgrade, no reset)`);
            }

            console.log(`✅ Subscription updated for user ${userId}: ${subscriptionData.planName}`);
        } catch (error) {
            console.error('Error updating subscription:', error);
            throw error;
        }
    }
}