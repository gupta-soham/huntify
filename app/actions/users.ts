"use server";

import { auth } from "@clerk/nextjs/server";
import { db, withErrorHandling } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import {
    AuthenticationError,
    withAuthAndErrorHandling,
    requireAuth as requireAuthId
} from "@/lib/auth";
import type { User } from "@/lib/db/schema";
import type { ProfileUpdateData } from "@/lib/types/profile";
import { ProfileService } from "@/lib/profile-service";
import { CreditManagementService } from "@/lib/billing/credit-management-service";

/**
 * Update the resume content for the current user and automatically parse structured data
 * @param resumeContent - The new resume content
 * @returns Updated user object
 */
export async function updateResumeContent(resumeContent: string): Promise<User> {
    return withAuthAndErrorHandling(async (userId) => {
        return withErrorHandling(async () => {
            // First update the resume content
            const [updatedUser] = await db
                .update(users)
                .set({
                    resumeContent,
                    updatedAt: new Date(),
                })
                .where(eq(users.clerkId, userId))
                .returning();

            if (!updatedUser) {
                throw new Error("User not found");
            }

            return updatedUser;
        }, "update resume content");
    }, "update resume content");
}

/**
 * Get the current user's profile
 * @returns User profile or null if not found
 */
export async function getUserProfile(): Promise<User | null> {
    try {
        const { userId } = await auth();
        if (!userId) {
            throw new AuthenticationError("User not authenticated");
        }

        return withErrorHandling(async () => {
            const user = await db.query.users.findFirst({
                where: eq(users.clerkId, userId),
            });

            return user || null;
        }, "get user profile");
    } catch (error) {
        if (error instanceof AuthenticationError) {
            throw error;
        }
        console.error("Error getting user profile:", error);
        throw new Error("Failed to get user profile");
    }
}

/**
 * Update user profile information using ProfileService
 * @param profileData - Profile data to update
 * @returns Updated user profile
 */
export async function updateUserProfile(profileData: ProfileUpdateData): Promise<any> {
    return withAuthAndErrorHandling(async (userId) => {
        return withErrorHandling(async () => {
            const updatedProfile = await ProfileService.updateUserProfile(profileData, userId);

            if (!updatedProfile) {
                throw new Error("Failed to update user profile");
            }

            return updatedProfile;
        }, "update user profile");
    }, "update user profile");
}

/**
 * Get comprehensive user profile using ProfileService
 * @returns User profile with structured data
 */
export async function getFullUserProfile(): Promise<any> {
    return withAuthAndErrorHandling(async (userId) => {
        return withErrorHandling(async () => {
            const profile = await ProfileService.getUserProfile(userId);
            return profile;
        }, "get full user profile");
    }, "get full user profile");
}

/**
 * Get user profile summary for content generation
 * @returns Profile summary optimized for AI generation
 */
export async function getUserProfileSummary(): Promise<any> {
    return withAuthAndErrorHandling(async (userId) => {
        return withErrorHandling(async () => {
            const summary = await ProfileService.getProfileSummary(userId);
            return summary;
        }, "get user profile summary");
    }, "get user profile summary");
}

/**
 * Parse resume content using AI and update profile data
 * @returns Success message or error
 */
export async function parseResumeWithAI(): Promise<{ success: boolean; message: string }> {
    return withAuthAndErrorHandling(async (userId) => {
        return withErrorHandling(async () => {
            // Get current user's resume content
            const user = await db.query.users.findFirst({
                where: eq(users.clerkId, userId),
                columns: {
                    resumeContent: true,
                },
            });

            if (!user?.resumeContent) {
                return {
                    success: false,
                    message: "No resume content found. Please add your resume first."
                };
            }

            // Import AI parser dynamically to avoid loading it unless needed
            const { AIResumeParser } = await import("@/lib/ai-resume-parser");

            // Parse resume content using AI
            const parsedData = await AIResumeParser.parseResumeContent(user.resumeContent);

            // Update structured profile data using ProfileService
            await ProfileService.updateUserProfile(parsedData, userId);

            return {
                success: true,
                message: "Resume parsed successfully! Your profile has been updated with structured data."
            };
        }, "parse resume with AI");
    }, "parse resume with AI");
}

/**
 * Get user's resume content
 * @returns Resume content string or null if not found
 */
export async function getResumeContent(): Promise<string | null> {
    return withAuthAndErrorHandling(async (userId) => {
        return withErrorHandling(async () => {
            const user = await db.query.users.findFirst({
                where: eq(users.clerkId, userId),
                columns: {
                    resumeContent: true,
                },
            });

            return user?.resumeContent || null;
        }, "get resume content");
    }, "get resume content");
}

/**
 * Create a new user (typically called from webhooks or auth callbacks)
 * @param userData - User data from Clerk
 * @returns Created user object
 */
export async function createUser(userData: {
    clerkId: string;
    name?: string;
    email?: string;
}): Promise<User> {
    try {
        return withErrorHandling(async () => {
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
        }, "create user");
    } catch (error) {
        console.error("Error creating user:", error);
        throw new Error("Failed to create user");
    }
}

/**
 * Delete user account and all associated data
 * @returns Success message
 */
export async function deleteUserAccount(): Promise<{ success: boolean; message: string }> {
    return withAuthAndErrorHandling(async (userId) => {
        return withErrorHandling(async () => {
            // First, delete all job applications for this user
            await db.delete(users).where(eq(users.clerkId, userId));

            return {
                success: true,
                message: "User account deleted successfully",
            };
        }, "delete user account");
    }, "delete user account");
}

/**
 * Check if user exists in database
 * @param clerkId - Clerk user ID
 * @returns Boolean indicating if user exists
 */
export async function checkUserExists(clerkId: string): Promise<boolean> {
    try {
        return withErrorHandling(async () => {
            const user = await db.query.users.findFirst({
                where: eq(users.clerkId, clerkId),
                columns: {
                    id: true,
                },
            });

            return !!user;
        }, "check user exists");
    } catch (error) {
        console.error("Error checking if user exists:", error);
        return false;
    }
}

/**
 * Create or update user based on current Clerk authentication
 * This is typically called from client components to sync user data
 * @returns Created or updated user object
 */
export async function createOrUpdateUser(): Promise<User> {
    try {
        const { userId } = await auth();
        if (!userId) {
            throw new AuthenticationError("User not authenticated");
        }

        return withErrorHandling(async () => {
            // Get current user data from Clerk
            const { currentUser } = await import("@clerk/nextjs/server");
            const clerkUser = await currentUser();

            const userData = {
                name: clerkUser?.fullName || clerkUser?.firstName || null,
                email: clerkUser?.primaryEmailAddress?.emailAddress || null,
            };

            // Check if user already exists
            const existingUser = await db.query.users.findFirst({
                where: eq(users.clerkId, userId),
            });

            if (existingUser) {
                // User exists, only update if name or email has changed
                const needsUpdate =
                    existingUser.name !== userData.name ||
                    existingUser.email !== userData.email;

                if (needsUpdate) {
                    const [updatedUser] = await db
                        .update(users)
                        .set({
                            name: userData.name,
                            email: userData.email,
                            updatedAt: new Date(),
                        })
                        .where(eq(users.clerkId, userId))
                        .returning();

                    return updatedUser;
                } else {
                    // No changes needed, return existing user
                    return existingUser;
                }
            } else {
                // Create new user with Clerk data and assign to free plan
                const [newUser] = await db
                    .insert(users)
                    .values({
                        clerkId: userId,
                        name: userData.name,
                        email: userData.email,
                    })
                    .returning();

                // Initialize credits for new user with free plan
                try {
                    await CreditManagementService.initializeUserCredits(userId, 'free');
                    // console.log(`Created new user ${userId} with free plan and initialized credits`);
                } catch (creditError) {
                    console.error(`Failed to initialize credits for user ${userId}:`, creditError);
                }

                return newUser;
            }
        }, "create or update user");
    } catch (error) {
        if (error instanceof AuthenticationError) {
            throw error;
        }
        console.error("Error creating or updating user:", error);
        throw new Error("Failed to create or update user");
    }
}