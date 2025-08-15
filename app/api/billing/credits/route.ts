import { CreditManagementService } from '@/lib/billing/credit-management-service';
import { BillingErrorHandler } from '@/lib/billing/error-handler';
import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

/**
 * Get user's current credit status
 */
export async function GET() {
    const result = await BillingErrorHandler.handleError(
        'get-credits',
        null,
        async () => {
            const { userId } = await auth();

            if (!userId) {
                return NextResponse.json(
                    { error: 'Unauthorized' },
                    { status: 401 }
                );
            }

            const credits = await CreditManagementService.getUserCredits(userId);

            return NextResponse.json({
                success: true,
                data: credits
            });
        }
    );

    // Ensure we always return a Response object
    return result || NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
    );
}

/**
 * Check if user can generate (for UI state management)
 */
export async function POST() {
    const result = await BillingErrorHandler.handleError(
        'check-generation-capability',
        null,
        async () => {
            const { userId } = await auth();

            if (!userId) {
                return NextResponse.json(
                    { error: 'Unauthorized' },
                    { status: 401 }
                );
            }

            const canGenerate = await CreditManagementService.canGenerate(userId);

            return NextResponse.json({
                success: true,
                data: canGenerate
            });
        }
    );
}