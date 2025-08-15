import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import type {
    UserProfile,
    ProfileUpdateData,
    ProfileSummary,
    Skill,
    WorkExperience,
    Education,
    Project
} from "@/lib/types/profile";

// Simple in-memory cache for profile data
const profileCache = new Map<string, { data: UserProfile; timestamp: number }>();
const CACHE_DURATION = 15 * 60 * 1000; // 15 minutes

/**
 * Profile Service - Centralized profile data management with caching
 */
export class ProfileService {
    static async getUserProfile(userId?: string): Promise<UserProfile | null> {
        try {
            // Get user ID from auth if not provided
            const actualUserId = userId || (await auth()).userId;
            if (!actualUserId) {
                throw new Error("User not authenticated");
            }

            // Check cache first
            const cached = profileCache.get(actualUserId);
            if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
                return cached.data;
            }

            // Fetch from database
            const user = await db.query.users.findFirst({
                where: eq(users.clerkId, actualUserId),
            });

            if (!user) {
                return null;
            }

            // Parse JSON fields
            const profile: UserProfile = {
                name: user.name || undefined,
                email: user.email || undefined,
                phone: user.phone || undefined,
                location: user.location || undefined,
                professionalSummary: user.professionalSummary || undefined,
                skills: this.parseJsonField<Skill[]>(user.skills, []),
                experience: this.parseJsonField<WorkExperience[]>(user.experience, []),
                education: this.parseJsonField<Education[]>(user.education, []),
                projects: this.parseJsonField<Project[]>(user.projects, []),
                resumeContent: user.resumeContent || undefined,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt,
            };

            // Cache the result
            profileCache.set(actualUserId, {
                data: profile,
                timestamp: Date.now(),
            });

            return profile;
        } catch (error) {
            console.error("Error fetching user profile:", error);
            return null;
        }
    }

    /**
     * Update user profile and invalidate cache
     */
    static async updateUserProfile(
        updateData: ProfileUpdateData,
        userId?: string
    ): Promise<UserProfile | null> {
        try {
            const actualUserId = userId || (await auth()).userId;
            if (!actualUserId) {
                throw new Error("User not authenticated");
            }

            // Prepare update data with JSON serialization
            const dbUpdateData: any = {
                updatedAt: new Date(),
            };

            // Handle basic fields
            if (updateData.name !== undefined) dbUpdateData.name = updateData.name;
            if (updateData.email !== undefined) dbUpdateData.email = updateData.email;
            if (updateData.phone !== undefined) dbUpdateData.phone = updateData.phone;
            if (updateData.location !== undefined) dbUpdateData.location = updateData.location;
            if (updateData.professionalSummary !== undefined) {
                dbUpdateData.professionalSummary = updateData.professionalSummary;
            }
            if (updateData.resumeContent !== undefined) {
                dbUpdateData.resumeContent = updateData.resumeContent;
            }

            // Handle JSON fields
            if (updateData.skills !== undefined) {
                dbUpdateData.skills = JSON.stringify(updateData.skills);
            }
            if (updateData.experience !== undefined) {
                dbUpdateData.experience = JSON.stringify(updateData.experience);
            }
            if (updateData.education !== undefined) {
                dbUpdateData.education = JSON.stringify(updateData.education);
            }
            if (updateData.projects !== undefined) {
                dbUpdateData.projects = JSON.stringify(updateData.projects);
            }

            // Update in database
            const [updatedUser] = await db
                .update(users)
                .set(dbUpdateData)
                .where(eq(users.clerkId, actualUserId))
                .returning();

            if (!updatedUser) {
                throw new Error("User not found");
            }

            // Invalidate cache
            profileCache.delete(actualUserId);

            // Return updated profile
            return await this.getUserProfile(actualUserId);
        } catch (error) {
            console.error("Error updating user profile:", error);
            return null;
        }
    }

    /**
     * Generate a profile summary for content generation
     */
    static async getProfileSummary(userId?: string): Promise<ProfileSummary | null> {
        const profile = await this.getUserProfile(userId);
        if (!profile) {
            return null;
        }

        // Calculate years of experience
        const yearsOfExperience = this.calculateYearsOfExperience(profile.experience);

        // Get current role
        const currentRole = profile.experience
            .find(exp => exp.isCurrent)?.position ||
            profile.experience[0]?.position;

        // Get key achievements from experience
        const keyAchievements = profile.experience
            .flatMap(exp => exp.descriptions)
            .slice(0, 5);

        // Get relevant projects
        const relevantProjects = profile.projects
            .slice(0, 3)
            .map(project => project.name);

        // Get highest education
        const education = profile.education[0]?.degree && profile.education[0]?.field
            ? `${profile.education[0].degree} in ${profile.education[0].field}`
            : profile.education[0]?.degree || '';

        return {
            name: profile.name || 'User',
            email: profile.email,
            phone: profile.phone,
            location: profile.location,
            professionalSummary: profile.professionalSummary,
            currentRole,
            yearsOfExperience,
            keyAchievements,
            relevantProjects,
            education,
        };
    }

    /**
     * Clear cache for a specific user (useful for testing or forced refresh)
     */
    static clearCache(userId: string): void {
        profileCache.delete(userId);
    }

    /**
     * Clear all cached profiles (useful for memory management)
     */
    static clearAllCache(): void {
        profileCache.clear();
    }

    /**
     * Helper method to safely parse JSON fields
     */
    private static parseJsonField<T>(jsonString: string | null, defaultValue: T): T {
        if (!jsonString) {
            return defaultValue;
        }

        try {
            return JSON.parse(jsonString) as T;
        } catch (error) {
            console.warn("Failed to parse JSON field:", error);
            return defaultValue;
        }
    }

    /**
     * Calculate years of experience from work history
     */
    private static calculateYearsOfExperience(experience: WorkExperience[]): number {
        if (experience.length === 0) {
            return 0;
        }

        let totalMonths = 0;

        for (const exp of experience) {
            const startDate = new Date(exp.startDate + '-01');
            const endDate = exp.endDate
                ? new Date(exp.endDate + '-01')
                : new Date(); // Current date if still employed

            const months = (endDate.getFullYear() - startDate.getFullYear()) * 12 +
                (endDate.getMonth() - startDate.getMonth());

            totalMonths += Math.max(0, months);
        }

        return Math.round(totalMonths / 12 * 10) / 10; // Round to 1 decimal place
    }
}

/**
 * Convenience functions for common operations
 */

export async function getUserProfile(userId?: string): Promise<UserProfile | null> {
    return ProfileService.getUserProfile(userId);
}

export async function updateUserProfile(
    updateData: ProfileUpdateData,
    userId?: string
): Promise<UserProfile | null> {
    return ProfileService.updateUserProfile(updateData, userId);
}

export async function getProfileSummary(userId?: string): Promise<ProfileSummary | null> {
    return ProfileService.getProfileSummary(userId);
}