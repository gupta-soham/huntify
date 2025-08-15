/**
 * Billing Error Handler
 * Centralized error handling for billing operations
 */

import { db } from '../db';

export class BillingErrorHandler {
    /**
     * Log billing errors to database
     */
    static async logError(
        userId: string | null,
        operation: string,
        error: unknown,
        context?: Record<string, any>
    ): Promise<void> {
        try {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            const errorData = {
                operation,
                error: errorMessage,
                stack: error instanceof Error ? error.stack : undefined,
                context: context || {},
                timestamp: new Date().toISOString(),
            };
            console.error(`Billing Error [${operation}]:`, errorMessage, context);
        } catch (logError) {
            console.error('Failed to log billing error:', logError);
        }
    }

    /**
     * Handle and log billing operation errors
     */
    static async handleError<T>(
        operation: string,
        userId: string | null,
        fn: () => Promise<T>,
        fallback?: T
    ): Promise<T | null> {
        try {
            return await fn();
        } catch (error) {
            await this.logError(userId, operation, error);

            if (fallback !== undefined) {
                return fallback;
            }

            return null;
        }
    }

    /**
     * Validate required parameters
     */
    static validateRequired(params: Record<string, any>, operation: string): void {
        const missing = Object.entries(params)
            .filter(([key, value]) => value === null || value === undefined)
            .map(([key]) => key);

        if (missing.length > 0) {
            throw new Error(`Missing required parameters for ${operation}: ${missing.join(', ')}`);
        }
    }

    /**
     * Create standardized error response
     */
    static createErrorResponse(message: string, status: number = 500, details?: any) {
        return {
            error: message,
            status,
            details,
            timestamp: new Date().toISOString(),
        };
    }
}