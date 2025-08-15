/**
 * Unified Clerk Webhook Handler
 * Handles all Clerk webhook events in one endpoint
 */

import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { Webhook } from 'svix';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { CreditManagementService } from '@/lib/billing/credit-management-service';

// Webhook event types
type WebhookEvent = {
    type: string;
    data: any;
    object: string;
    timestamp: number;
};

// Helper function to extract billing dates from webhook data
function extractBillingDates(data: any, eventType: string): {
    periodStart: Date | null;
    periodEnd: Date | null;
    nextResetDate: Date | null;
    planInfo?: any;
    billingInterval?: string;
} {
    let periodStart: Date | null = null;
    let periodEnd: Date | null = null;
    let nextResetDate: Date | null = null;
    let planInfo: any = null;
    let billingInterval: string | undefined = undefined;

    // Our reset logic: 
    // - Monthly subscriptions: Reset at end of billing period
    // - Annual subscriptions: Reset monthly throughout the year

    if (eventType === 'subscription.updated' && data.items) {
        // For subscription events, find the active item
        const activeItem = data.items.find((item: any) =>
            item.status === 'upcoming' || item.status === 'active'
        );

        if (activeItem) {
            periodStart = activeItem.period_start ? new Date(activeItem.period_start) : null;
            periodEnd = activeItem.period_end ? new Date(activeItem.period_end) : null;
            billingInterval = activeItem.interval; // "month" or "annual"
            planInfo = activeItem.plan;

            // Calculate next reset date based on billing interval
            if (billingInterval === 'annual' && periodStart) {
                // For annual subscriptions: Reset monthly starting from period start
                nextResetDate = new Date(periodStart.getTime());
                nextResetDate.setMonth(nextResetDate.getMonth() + 1);
                console.log(`📅 Annual subscription (subscription.updated): period_start=${periodStart.toISOString()}, next_reset=${nextResetDate.toISOString()}`);
            } else if (billingInterval === 'month' && periodEnd) {
                // For monthly subscriptions: Reset at end of period
                nextResetDate = new Date(periodEnd.getTime());
                console.log(`📅 Monthly subscription (subscription.updated): period_end=${periodEnd.toISOString()}, next_reset=${nextResetDate.toISOString()}`);
            }
        }
    } else if (eventType.startsWith('subscriptionItem.')) {
        // For subscriptionItem events, check if this item is active
        const isActiveItem = data.status === 'upcoming' || data.status === 'active';

        if (isActiveItem) {
            periodStart = data.period_start ? new Date(data.period_start) : null;
            periodEnd = data.period_end ? new Date(data.period_end) : null;
            billingInterval = data.interval; // "month" or "annual"
            planInfo = data.plan;

            // Calculate next reset date based on billing interval
            if (billingInterval === 'annual' && periodStart) {
                // For annual subscriptions: Reset monthly starting from period start
                nextResetDate = new Date(periodStart.getTime());
                nextResetDate.setMonth(nextResetDate.getMonth() + 1);
                console.log(`📅 Annual subscription (subscriptionItem.updated): period_start=${periodStart.toISOString()}, next_reset=${nextResetDate.toISOString()}`);
            } else if (billingInterval === 'month' && periodEnd) {
                // For monthly subscriptions: Reset at end of period
                nextResetDate = new Date(periodEnd.getTime());
                console.log(`📅 Monthly subscription (subscriptionItem.updated): period_end=${periodEnd.toISOString()}, next_reset=${nextResetDate.toISOString()}`);
            }
        }
    }

    return { periodStart, periodEnd, nextResetDate, planInfo, billingInterval };
}

export async function POST(req: NextRequest) {
    try {
        // Verify webhook signature
        const headerPayload = await headers();
        const svixId = headerPayload.get('svix-id');
        const svixTimestamp = headerPayload.get('svix-timestamp');
        const svixSignature = headerPayload.get('svix-signature');

        if (!svixId || !svixTimestamp || !svixSignature) {
            return NextResponse.json(
                { error: 'Missing svix headers' },
                { status: 400 }
            );
        }

        const payload = await req.text();
        const body = JSON.parse(payload);

        // Verify the webhook
        const webhookSecret = process.env.CLERK_WEBHOOK_SECRET;

        if (!webhookSecret) {
            console.error('CLERK_WEBHOOK_SECRET not configured');
            return NextResponse.json(
                { error: 'Webhook secret not configured' },
                { status: 500 }
            );
        }

        const wh = new Webhook(webhookSecret);
        let evt: WebhookEvent;

        try {
            evt = wh.verify(payload, {
                'svix-id': svixId,
                'svix-timestamp': svixTimestamp,
                'svix-signature': svixSignature,
            }) as WebhookEvent;
        } catch (err) {
            console.error('Error verifying webhook:', err);
            return NextResponse.json(
                { error: 'Invalid webhook signature' },
                { status: 400 }
            );
        }

        console.log(`🎯 Received webhook: ${evt.type}`);

        // Route to appropriate handler based on event type
        await handleWebhookEvent(evt);

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error('Error processing webhook:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

async function handleWebhookEvent(evt: WebhookEvent): Promise<void> {
    const { type, data } = evt;

    try {
        switch (type) {
            // User lifecycle events
            case 'user.created':
                await handleUserCreated(data);
                break;
            case 'user.updated':
                await handleUserUpdated(data);
                break;
            case 'user.deleted':
                await handleUserDeleted(data);
                break;

            // Session events
            case 'session.created':
                await handleSessionCreated(data);
                break;
            case 'session.ended':
            case 'session.removed':
            case 'session.revoked':
                await handleSessionEnded(data);
                break;

            // Subscription events
            case 'subscription.created':
            case 'subscription.updated':
            case 'subscription.active':
                await handleSubscriptionUpdated(data);
                break;
            case 'subscription.past_due':
                await handleSubscriptionPastDue(data);
                break;

            // Subscription item events
            case 'subscriptionItem.created':
            case 'subscriptionItem.updated':
            case 'subscriptionItem.active':
                await handleSubscriptionItemUpdated(data);
                break;
            case 'subscriptionItem.upcoming':
                await handleSubscriptionItemUpcoming(data);
                break;
            case 'subscriptionItem.canceled':
            case 'subscriptionItem.ended':
                await handleSubscriptionItemCanceled(data);
                break;

            // Payment events
            case 'paymentAttempt.created':
            case 'paymentAttempt.updated':
                await handlePaymentAttempt(data);
                break;

            // Email events
            case 'email.created':
                await handleEmailCreated(data);
                break;

            default:
                console.log(`ℹ️ Unhandled webhook type: ${type}`);
        }

    } catch (error) {
        console.error(`❌ Error processing webhook ${type}:`, error);
        throw error;
    }
}

// User event handlers
async function handleUserCreated(data: any): Promise<void> {
    const { id, first_name, last_name, email_addresses } = data;
    const email = email_addresses?.[0]?.email_address;
    const name = [first_name, last_name].filter(Boolean).join(' ');

    try {
        // Create user in database
        await db.insert(users).values({
            clerkId: id,
            name: name || null,
            email: email || null,
            createdAt: new Date(),
            updatedAt: new Date(),
        });

        // Initialize credits for new user
        await CreditManagementService.initializeUserCredits(id, 'free');

    } catch (error) {
        console.error('Error creating user:', error);
        throw error;
    }
}

async function handleUserUpdated(data: any): Promise<void> {
    const { id, first_name, last_name, email_addresses } = data;
    const email = email_addresses?.[0]?.email_address;
    const name = [first_name, last_name].filter(Boolean).join(' ');

    try {
        // Update user in database
        await db
            .update(users)
            .set({
                name: name || null,
                email: email || null,
                updatedAt: new Date(),
            })
            .where(eq(users.clerkId, id));
    } catch (error) {
        console.error('Error updating user:', error);
        throw error;
    }
}

async function handleUserDeleted(data: any): Promise<void> {
    const { id } = data;

    try {
        // Soft delete user (or hard delete based on your preference)
        await db
            .update(users)
            .set({
                updatedAt: new Date(),
            })
            .where(eq(users.clerkId, id));

        console.log(`✅ User deleted: ${id}`);

    } catch (error) {
        console.error('Error deleting user:', error);
        throw error;
    }
}

// Session event handlers
async function handleSessionCreated(data: any): Promise<void> {
    const userId = data.user_id;

    if (userId) {
        // Check and reset credits if needed on login
        await CreditManagementService.checkAndResetCredits(userId);
    }
}

async function handleSessionEnded(data: any): Promise<void> {
    const userId = data.user_id;

    if (userId) {
        console.log(`ℹ️ Session ended for user: ${userId}`);
    }
}

// Subscription event handlers
async function handleSubscriptionUpdated(data: any): Promise<void> {
    const userId = data.payer?.user_id || data.user_id;

    if (userId) {
        // Extract plan information and billing dates
        const { planInfo, periodStart, periodEnd, billingInterval, nextResetDate } = extractBillingDates(data, 'subscription.updated');

        if (planInfo) {
            // Map plan slug to internal type
            const planType = mapPlanSlugToType(planInfo.slug);

            await CreditManagementService.updateSubscription(userId, {
                planId: planInfo.id,
                planName: planInfo.name,
                planType,
                status: 'active',
                billingInterval,
                currentPeriodStart: periodStart || undefined,
                currentPeriodEnd: periodEnd || undefined,
                nextResetDate: nextResetDate || undefined,
            });

            console.log(`✅ Subscription updated for user: ${userId} to plan: ${planType}, period: ${periodStart?.toISOString()} - ${periodEnd?.toISOString()}, next reset: ${nextResetDate?.toISOString()}`);
        }
    }
}

async function handleSubscriptionPastDue(data: any): Promise<void> {
    const userId = data.user_id;

    if (userId) {
        // Demote user to free plan when subscription is past due
        await CreditManagementService.demoteToFreePlan(userId);
        console.log(`⚠️ Subscription past due for user: ${userId} - demoted to free`);
    }
}

// Subscription item event handlers
async function handleSubscriptionItemUpdated(data: any): Promise<void> {
    const userId = data.payer?.user_id || data.user_id;

    if (userId) {
        // Extract plan information and billing dates
        const { planInfo, periodStart, periodEnd, billingInterval, nextResetDate } = extractBillingDates(data, 'subscriptionItem.updated');

        if (planInfo && data.status === 'active') {
            // Map plan slug to internal type
            const planType = mapPlanSlugToType(planInfo.slug);

            // Update subscription using CreditManagementService with period information
            await CreditManagementService.updateSubscription(userId, {
                planId: planInfo.id,
                planName: planInfo.name,
                planType,
                status: 'active',
                billingInterval,
                currentPeriodStart: periodStart || undefined,
                currentPeriodEnd: periodEnd || undefined,
                nextResetDate: nextResetDate || undefined,
            });

            console.log(`✅ Subscription item updated for user: ${userId} to plan: ${planType}, period: ${periodStart?.toISOString()} - ${periodEnd?.toISOString()}, next reset: ${nextResetDate?.toISOString()}`);
        }
    }
}

async function handleSubscriptionItemUpcoming(data: any): Promise<void> {
    const userId = data.payer?.user_id || data.user_id;

    if (userId) {
        // Extract plan information for the upcoming renewal
        const { planInfo, periodStart, periodEnd, billingInterval } = extractBillingDates(data, 'subscriptionItem.upcoming');

        if (planInfo) {
            const planType = mapPlanSlugToType(planInfo.slug);

            // Log the upcoming renewal but don't update current subscription
            // This is a future renewal, not a current active change
            console.log(`📅 Upcoming subscription renewal for user: ${userId}`);
            console.log(`   Plan: ${planType} (${planInfo.name})`);
            console.log(`   Renewal period: ${periodStart?.toISOString()} - ${periodEnd?.toISOString()}`);
            console.log(`   Billing interval: ${billingInterval}`);

            // Optional: Store upcoming renewal information for future reference
            // You could create a separate table for upcoming renewals if needed
            // For now, we just log it and don't affect current billing
        }
    }
}

async function handleSubscriptionItemCanceled(data: any): Promise<void> {
    const userId = data.user_id;

    if (userId) {
        // Demote user to free plan
        await CreditManagementService.demoteToFreePlan(userId);
        console.log(`❌ Subscription canceled for user: ${userId} - demoted to free`);
    }
}

// Payment event handlers
async function handlePaymentAttempt(data: any): Promise<void> {
    const userId = data.user_id;

    if (userId && data.status === 'succeeded') {
        // Reset credits on successful payment
        await CreditManagementService.checkAndResetCredits(userId);
        console.log(`💳 Payment succeeded for user: ${userId} - credits checked`);
    } else if (userId) {
        console.log(`💳 Payment attempt ${data.status} for user: ${userId}`);
    }
}

// Email event handlers
async function handleEmailCreated(data: any): Promise<void> {
    // Log email creation for analytics
    console.log(`📧 Email created: ${data.email_address}`);
}

/**
 * Map Clerk plan slug to internal plan type
 */
function mapPlanSlugToType(planSlug: string): string {
    switch (planSlug?.toLowerCase()) {
        case 'basic':
        case 'base':
            return 'base';
        case 'premium':
            return 'premium';
        case 'pro':
        case 'enterprise':
            return 'pro';
        case 'free':
        case 'free_user':
            return 'free';
        default:
            console.warn(`Unknown plan slug: ${planSlug}, defaulting to free`);
            return 'free';
    }
}

// Note: Removed logWebhookEvent function - Clerk provides this data directly
// Add GET method for testing
export async function GET() {
    console.log('🎯 Webhook endpoint hit - GET method');
    return NextResponse.json({
        message: 'Clerk unified webhook endpoint is working',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV
    });
}