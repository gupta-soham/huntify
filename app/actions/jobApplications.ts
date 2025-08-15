"use server";

import { auth } from "@clerk/nextjs/server";
import { db, withErrorHandling } from "@/lib/db";
import { jobApplications } from "@/lib/db/schema";
import { eq, desc, inArray, ilike, and, or, count } from "drizzle-orm";
import {
    AuthenticationError,
    withAuthAndErrorHandling,
} from "@/lib/auth";
import type { JobApplication, NewJobApplication } from "@/lib/db/schema";

/**
 * Create a new job application with PostgreSQL transaction
 * @param data - Job application data
 * @returns Created job application object
 */
export async function createJobApplication(data: {
    jobTitle: string;
    companyName: string;
    companyWebsite: string;
    jobDescription: string;
    companySize: string;
    requiresVisaSponsorship: boolean;
    roleLevel: string;
    linkedinProfile?: string;
}): Promise<JobApplication> {
    return withAuthAndErrorHandling(async (userId) => {
        return withErrorHandling(async () => {
            // Direct database operation without transaction
            // Note: Transactions are not supported in neon-http driver
            const [newJobApplication] = await db
                .insert(jobApplications)
                .values({
                    userId,
                    jobTitle: data.jobTitle,
                    companyName: data.companyName,
                    companyWebsite: data.companyWebsite,
                    jobDescription: data.jobDescription,
                    companySize: data.companySize,
                    requiresVisaSponsorship: data.requiresVisaSponsorship,
                    roleLevel: data.roleLevel,
                    linkedinProfile: data.linkedinProfile,
                })
                .returning();

            if (!newJobApplication) {
                throw new Error("Failed to create job application");
            }

            return newJobApplication;
        }, "create job application");
    }, "create job application");
}

/**
 * Get all job applications for the current user with proper ordering
 * @returns Array of job applications ordered by creation date (newest first)
 */
export async function getUserJobApplications(): Promise<JobApplication[]> {
    return withAuthAndErrorHandling(async (userId) => {
        return withErrorHandling(async () => {
            const userJobApplications = await db.query.jobApplications.findMany({
                where: eq(jobApplications.userId, userId),
                orderBy: [desc(jobApplications.createdAt)],
            });

            return userJobApplications;
        }, "get user job applications");
    }, "get user job applications");
}

/**
 * Update job application content for AI-generated content
 * @param jobApplicationId - ID of the job application to update
 * @param content - Content to update
 * @returns Updated job application object
 */
export async function updateJobApplicationContent(
    jobApplicationId: number,
    content: {
        coverLetter?: string;
        resumeOptimizations?: string;
        platformMessage?: string;
        coldEmail?: string;
        companyResearch?: string;
        profileResearch?: string;
    }
): Promise<JobApplication> {
    return withAuthAndErrorHandling(async (userId) => {
        return withErrorHandling(async () => {
            // First, verify the job application belongs to the current user
            // Note: Transactions are not supported in neon-http driver, using sequential operations instead
            const existingJobApplication = await db.query.jobApplications.findFirst({
                where: eq(jobApplications.id, jobApplicationId),
            });

            if (!existingJobApplication) {
                throw new Error("Job application not found");
            }

            if (existingJobApplication.userId !== userId) {
                throw new Error("Unauthorized: Job application does not belong to current user");
            }

            // Update the job application with new content
            const [updatedJobApplication] = await db
                .update(jobApplications)
                .set({
                    ...content,
                    updatedAt: new Date(),
                })
                .where(eq(jobApplications.id, jobApplicationId))
                .returning();

            if (!updatedJobApplication) {
                throw new Error("Failed to update job application");
            }

            return updatedJobApplication;
        }, "update job application content");
    }, "update job application content");
}

/**
 * Get a specific job application by ID with user ownership validation
 * @param jobApplicationId - ID of the job application
 * @returns Job application object or null if not found/unauthorized
 */
export async function getJobApplicationById(jobApplicationId: number): Promise<JobApplication | null> {
    return withAuthAndErrorHandling(async (userId) => {
        return withErrorHandling(async () => {
            const jobApplication = await db.query.jobApplications.findFirst({
                where: eq(jobApplications.id, jobApplicationId),
            });

            if (!jobApplication) {
                return null;
            }

            // Validate user ownership
            if (jobApplication.userId !== userId) {
                throw new Error("Unauthorized: Job application does not belong to current user");
            }

            return jobApplication;
        }, "get job application by ID");
    }, "get job application by ID");
}

/**
 * Delete a job application with proper authorization
 * @param jobApplicationId - ID of the job application to delete
 * @returns Success confirmation
 */
export async function deleteJobApplication(jobApplicationId: number): Promise<{ success: boolean; message: string }> {
    return withAuthAndErrorHandling(async (userId) => {
        return withErrorHandling(async () => {
            // First, verify the job application exists and belongs to the current user
            // Note: Transactions are not supported in neon-http driver, using sequential operations instead
            const existingJobApplication = await db.query.jobApplications.findFirst({
                where: eq(jobApplications.id, jobApplicationId),
            });

            if (!existingJobApplication) {
                throw new Error("Job application not found");
            }

            if (existingJobApplication.userId !== userId) {
                throw new Error("Unauthorized: Job application does not belong to current user");
            }

            // Delete the job application
            await db.delete(jobApplications).where(eq(jobApplications.id, jobApplicationId));

            return {
                success: true,
                message: "Job application deleted successfully",
            };
        }, "delete job application");
    }, "delete job application");
}

/**
 * Bulk delete multiple job applications with proper authorization
 * @param jobApplicationIds - Array of job application IDs to delete
 * @returns Success confirmation with count of deleted applications
 */
export async function bulkDeleteJobApplications(jobApplicationIds: number[]): Promise<{
    success: boolean;
    message: string;
    deletedCount: number
}> {
    return withAuthAndErrorHandling(async (userId) => {
        return withErrorHandling(async () => {
            if (jobApplicationIds.length === 0) {
                return {
                    success: true,
                    message: "No job applications to delete",
                    deletedCount: 0,
                };
            }

            // Note: Transactions are not supported in neon-http driver, using sequential operations instead
            // First, verify all job applications exist and belong to the current user
            const existingJobApplications = await db.query.jobApplications.findMany({
                where: inArray(jobApplications.id, jobApplicationIds),
            });

            // Check if all requested job applications exist
            if (existingJobApplications.length !== jobApplicationIds.length) {
                const foundIds = existingJobApplications.map(ja => ja.id);
                const missingIds = jobApplicationIds.filter(id => !foundIds.includes(id));
                throw new Error(`Job applications not found: ${missingIds.join(", ")}`);
            }

            // Check if all job applications belong to the current user
            const unauthorizedApplications = existingJobApplications.filter(ja => ja.userId !== userId);
            if (unauthorizedApplications.length > 0) {
                const unauthorizedIds = unauthorizedApplications.map(ja => ja.id);
                throw new Error(`Unauthorized: Job applications do not belong to current user: ${unauthorizedIds.join(", ")}`);
            }

            // Delete all job applications
            await db.delete(jobApplications).where(
                inArray(jobApplications.id, jobApplicationIds)
            );

            return {
                success: true,
                message: `Successfully deleted ${jobApplicationIds.length} job application(s)`,
                deletedCount: jobApplicationIds.length,
            };
        }, "bulk delete job applications");
    }, "bulk delete job applications");
}

/**
 * Bulk update job applications with AI-generated content
 * @param updates - Array of job application updates
 * @returns Array of updated job applications
 */
export async function bulkUpdateJobApplications(updates: Array<{
    id: number;
    content: {
        coverLetter?: string;
        resumeOptimizations?: string;
        platformMessage?: string;
        coldEmail?: string;
    };
}>): Promise<JobApplication[]> {
    return withAuthAndErrorHandling(async (userId) => {
        return withErrorHandling(async () => {
            if (updates.length === 0) {
                return [];
            }

            // Note: Transactions are not supported in neon-http driver, using sequential operations instead
            // Warning: Without transactions, partial updates may occur if an error happens mid-process
            const updatedJobApplications: JobApplication[] = [];

            for (const update of updates) {
                try {
                    // Verify the job application belongs to the current user
                    const existingJobApplication = await db.query.jobApplications.findFirst({
                        where: eq(jobApplications.id, update.id),
                    });

                    if (!existingJobApplication) {
                        throw new Error(`Job application not found: ${update.id}`);
                    }

                    if (existingJobApplication.userId !== userId) {
                        throw new Error(`Unauthorized: Job application ${update.id} does not belong to current user`);
                    }

                    // Update the job application
                    const [updatedJobApplication] = await db
                        .update(jobApplications)
                        .set({
                            ...update.content,
                            updatedAt: new Date(),
                        })
                        .where(eq(jobApplications.id, update.id))
                        .returning();

                    if (updatedJobApplication) {
                        updatedJobApplications.push(updatedJobApplication);
                    }
                } catch (error) {
                    console.error(`Error updating job application ${update.id}:`, error);
                    // Continue with other updates even if one fails
                    // Note: In a transactional context, we would roll back all changes
                }
            }

            return updatedJobApplications;
        }, "bulk update job applications");
    }, "bulk update job applications");
}

/**
 * Get job applications count for the current user
 * @returns Total count of job applications
 */
export async function getJobApplicationsCount(): Promise<number> {
    return withAuthAndErrorHandling(async (userId) => {
        return withErrorHandling(async () => {
            const result = await db
                .select({ count: count() })
                .from(jobApplications)
                .where(eq(jobApplications.userId, userId));

            return result[0]?.count || 0;
        }, "get job applications count");
    }, "get job applications count");
}

/**
 * Search job applications by company name or job title
 * @param searchTerm - Search term to match against company name or job title
 * @returns Array of matching job applications
 */
export async function searchJobApplications(searchTerm: string): Promise<JobApplication[]> {
    return withAuthAndErrorHandling(async (userId) => {
        return withErrorHandling(async () => {
            if (!searchTerm.trim()) {
                return [];
            }

            const searchPattern = `%${searchTerm.toLowerCase()}%`;

            const results = await db.query.jobApplications.findMany({
                where: and(
                    eq(jobApplications.userId, userId),
                    or(
                        ilike(jobApplications.companyName, searchPattern),
                        ilike(jobApplications.jobTitle, searchPattern)
                    )
                ),
                orderBy: [desc(jobApplications.createdAt)],
            });

            return results;
        }, "search job applications");
    }, "search job applications");
}