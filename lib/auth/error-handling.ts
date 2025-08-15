import { auth } from "@clerk/nextjs/server";

/**
 * Custom error class for authentication-related errors
 */
export class AuthenticationError extends Error {
    constructor(message: string, public cause?: Error) {
        super(message);
        this.name = "AuthenticationError";
    }
}

/**
 * Custom error class for authorization-related errors
 */
export class AuthorizationError extends Error {
    constructor(message: string, public cause?: Error) {
        super(message);
        this.name = "AuthorizationError";
    }
}

/**
 * Require authentication and return the user ID
 * Throws AuthenticationError if user is not authenticated
 * @returns Clerk user ID
 */
export async function requireAuth(): Promise<string> {
    try {
        const { userId } = await auth();
        if (!userId) {
            throw new AuthenticationError("Authentication required");
        }
        return userId;
    } catch (error) {
        if (error instanceof AuthenticationError) {
            throw error;
        }
        throw new AuthenticationError(
            "Failed to authenticate user",
            error instanceof Error ? error : undefined
        );
    }
}

/**
 * Execute an operation with authentication check
 * @param operation - Function to execute with authenticated user ID
 * @returns Result of the operation
 */
export async function withAuthCheck<T>(
    operation: (userId: string) => Promise<T>
): Promise<T> {
    const userId = await requireAuth();
    return await operation(userId);
}

/**
 * Execute an operation with error handling and authentication
 * @param operation - Function to execute
 * @param context - Context description for error messages
 * @returns Result of the operation
 */
export async function withAuthAndErrorHandling<T>(
    operation: (userId: string) => Promise<T>,
    context: string
): Promise<T> {
    try {
        return await withAuthCheck(operation);
    } catch (error) {
        console.error(`Authentication error in ${context}:`, error);

        if (error instanceof AuthenticationError || error instanceof AuthorizationError) {
            throw error;
        }

        throw new AuthenticationError(
            `Failed to ${context}: ${error instanceof Error ? error.message : "Unknown error"}`,
            error instanceof Error ? error : undefined
        );
    }
}

/**
 * Check if user is authorized to access a resource
 * @param userId - Current user's Clerk ID
 * @param resourceUserId - User ID associated with the resource
 * @returns Boolean indicating if user is authorized
 */
export function isAuthorized(userId: string, resourceUserId: string): boolean {
    return userId === resourceUserId;
}

/**
 * Require authorization for a resource
 * @param userId - Current user's Clerk ID
 * @param resourceUserId - User ID associated with the resource
 * @param resourceType - Type of resource for error message
 */
export function requireAuthorization(
    userId: string,
    resourceUserId: string,
    resourceType: string = "resource"
): void {
    if (!isAuthorized(userId, resourceUserId)) {
        throw new AuthorizationError(
            `User ${userId} is not authorized to access this ${resourceType}`
        );
    }
}

/**
 * Handle authentication errors and provide user-friendly messages
 * @param error - Error to handle
 * @returns User-friendly error message
 */
export function handleAuthError(error: unknown): string {
    if (error instanceof AuthenticationError) {
        return "Please sign in to continue.";
    }

    if (error instanceof AuthorizationError) {
        return "You don't have permission to access this resource.";
    }

    console.error("Unexpected authentication error:", error);
    return "An authentication error occurred. Please try again.";
}