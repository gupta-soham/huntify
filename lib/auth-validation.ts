/**
 * Utility functions for authentication validation
 */

/**
 * Check if Clerk authentication is properly configured
 * @returns Object with validation results
 */
export function validateClerkConfig(): {
    isValid: boolean;
    missingVariables: string[];
    message: string;
} {
    const requiredVariables = [
        "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY",
        "CLERK_SECRET_KEY",
    ];

    const missingVariables = requiredVariables.filter(
        (variable) => !process.env[variable] || process.env[variable] === ""
    );

    const isValid = missingVariables.length === 0;
    const message = isValid
        ? "Clerk authentication is properly configured."
        : `Missing required Clerk environment variables: ${missingVariables.join(", ")}`;

    return {
        isValid,
        missingVariables,
        message,
    };
}

/**
 * Check if the Clerk publishable key is valid
 * @returns Boolean indicating if the key is valid
 */
export function isClerkPublishableKeyValid(): boolean {
    const key = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

    if (!key) {
        return false;
    }

    // Basic validation: Clerk publishable keys start with 'pk_'
    return key.startsWith('pk_');
}

/**
 * Check if the Clerk secret key is valid
 * @returns Boolean indicating if the key is valid
 */
export function isClerkSecretKeyValid(): boolean {
    const key = process.env.CLERK_SECRET_KEY;

    if (!key) {
        return false;
    }

    // Basic validation: Clerk secret keys start with 'sk_'
    return key.startsWith('sk_');
}

/**
 * Get a user-friendly error message for Clerk configuration issues
 * @returns Error message or null if no issues
 */
export function getClerkConfigErrorMessage(): string | null {
    const validation = validateClerkConfig();

    if (!validation.isValid) {
        return validation.message;
    }

    if (!isClerkPublishableKeyValid()) {
        return "Invalid Clerk publishable key. It should start with 'pk_'.";
    }

    if (!isClerkSecretKeyValid()) {
        return "Invalid Clerk secret key. It should start with 'sk_'.";
    }

    return null;
}