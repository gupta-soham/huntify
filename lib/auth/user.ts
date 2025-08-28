import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import type { User, NewUser } from "@/lib/db/schema";
import { CreditManagementService } from "@/lib/billing/credit-management-service";

/**
 * Get the current authenticated user from the database
 * @returns User object or null if not authenticated or not found
 */
export async function getCurrentUser(): Promise<User | null> {
    try {
        const { userId } = await auth();
        if (!userId) {
            return null;
        }

        const user = await db.query.users.findFirst({
            where: eq(users.clerkId, userId),
        });

        return user || null;
    } catch (error) {
        console.error("Error getting current user:", error);
        return null;
    }
}

/**
 * Create or update a user in the database
 * @param userData - User data from Clerk
 * @returns Created or updated user
 */
export async function createOrUpdateUser(userData: {
    clerkId: string;
    name?: string;
    email?: string;
}): Promise<User> {
    try {
        // Check if user already exists
        const existingUser = await db.query.users.findFirst({
            where: eq(users.clerkId, userData.clerkId),
        });

        if (existingUser) {
            // Update existing user
            const [updatedUser] = await db
                .update(users)
                .set({
                    name: userData.name,
                    email: userData.email,
                    updatedAt: new Date(),
                })
                .where(eq(users.clerkId, userData.clerkId))
                .returning();

            return updatedUser;
        } else {
            // Create new user
            const [newUser] = await db
                .insert(users)
                .values({
                    clerkId: userData.clerkId,
                    name: userData.name,
                    email: userData.email,
                })
                .returning();

            // Initialize credits for new user with free plan
            try {
                await CreditManagementService.initializeUserCredits(userData.clerkId, 'free');
                // console.log(`Created new user ${userData.clerkId} with free plan and initialized credits`);
            } catch (creditError) {
                console.error(`Failed to initialize credits for user ${userData.clerkId}:`, creditError);
            }

            return newUser;
        }
    } catch (error) {
        console.error("Error creating or updating user:", error);
        throw new Error("Failed to create or update user");
    }
}

/**
 * Synchronize user data with Clerk on authentication state changes
 * This function should be called when user signs in or updates their profile
 * @param clerkUser - User data from Clerk webhook or auth state
 */
export async function syncUserData(clerkUser: {
    id: string;
    firstName?: string | null;
    lastName?: string | null;
    emailAddresses: Array<{ emailAddress: string; id: string }>;
}): Promise<User> {
    try {
        const name = [clerkUser.firstName, clerkUser.lastName]
            .filter(Boolean)
            .join(" ") || undefined;

        const email = clerkUser.emailAddresses[0]?.emailAddress;

        return await createOrUpdateUser({
            clerkId: clerkUser.id,
            name,
            email,
        });
    } catch (error) {
        console.error("Error syncing user data:", error);
        throw new Error("Failed to sync user data");
    }
}

/**
 * Require authentication and return the current user
 * Throws an error if user is not authenticated
 * @returns Current user
 */
export async function requireAuth(): Promise<User> {
    const user = await getCurrentUser();
    if (!user) {
        throw new Error("Authentication required");
    }
    return user;
}

/**
 * Get the current user's Clerk ID
 * @returns Clerk user ID or null if not authenticated
 */
export async function getCurrentUserId(): Promise<string | null> {
    try {
        const { userId } = await auth();
        return userId;
    } catch (error) {
        console.error("Error getting current user ID:", error);
        return null;
    }
}

/**
 * Check if a user exists in the database by Clerk ID
 * @param clerkId - Clerk user ID
 * @returns Boolean indicating if user exists
 */
export async function userExists(clerkId: string): Promise<boolean> {
    try {
        const user = await db.query.users.findFirst({
            where: eq(users.clerkId, clerkId),
        });
        return !!user;
    } catch (error) {
        console.error("Error checking if user exists:", error);
        return false;
    }
}