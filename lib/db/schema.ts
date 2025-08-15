import { pgTable, serial, text, timestamp, boolean, integer, index } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

// Users table
export const users = pgTable('users', {
    id: serial('id').primaryKey(),
    clerkId: text('clerk_id').notNull().unique(),
    name: text('name'),
    email: text('email'),
    phone: text('phone'),
    location: text('location'),
    resumeContent: text('resume_content'),
    // Structured profile data stored as JSON
    skills: text('skills'), // JSON array of skills
    experience: text('experience'), // JSON array of work experience
    education: text('education'), // JSON array of education
    projects: text('projects'), // JSON array of projects
    professionalSummary: text('professional_summary'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
    // Index on email for potential future queries by email
    emailIdx: index('users_email_idx').on(table.email),
    // Index on updatedAt for sorting users by last update
    updatedAtIdx: index('users_updated_at_idx').on(table.updatedAt),
}))

// Job applications table
export const jobApplications = pgTable('job_applications', {
    id: serial('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.clerkId),
    jobTitle: text('job_title').notNull(),
    companyName: text('company_name').notNull(),
    companyWebsite: text('company_website').notNull(), // Now required
    jobDescription: text('job_description').notNull(),
    companySize: text('company_size').notNull(), // Now required
    requiresVisaSponsorship: boolean('requires_visa_sponsorship').notNull().default(false), // Boolean for visa sponsorship requirement
    roleLevel: text('role_level').notNull().default('mid-level'), // Role level for the position
    companyResearch: text('company_research'), // Store detailed company research as JSON
    profileResearch: text('profile_research'), // Store detailed profile research as JSON
    linkedinProfile: text('linkedin_profile'), // Store LinkedIn profile for cold emails
    coverLetter: text('cover_letter'),
    resumeOptimizations: text('resume_optimizations'),
    platformMessage: text('platform_message'),
    coldEmail: text('cold_email'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
    // Index for querying job applications by user (most common query pattern)
    userIdIdx: index('job_applications_user_id_idx').on(table.userId),
    // Index for querying by creation date (for ordering by newest first)
    createdAtIdx: index('job_applications_created_at_idx').on(table.createdAt),
    // Composite index for user + creation date (optimizes user's job applications ordered by date)
    userCreatedAtIdx: index('job_applications_user_created_at_idx').on(table.userId, table.createdAt),
}))

// User credits table - simple credit/debit system
export const userCredits = pgTable('user_credits', {
    id: serial('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.clerkId).unique(),
    creditsRemaining: integer('credits_remaining').notNull().default(0),
    totalCredits: integer('total_credits').notNull().default(0), // Credits allocated for current period
    lastResetDate: timestamp('last_reset_date'),
    nextResetDate: timestamp('next_reset_date'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
    // Index for querying by user
    userIdIdx: index('user_credits_user_id_idx').on(table.userId),
    // Index for reset date queries
    nextResetDateIdx: index('user_credits_next_reset_date_idx').on(table.nextResetDate),
}))

// User subscriptions table - separate from users for better normalization
export const userSubscriptions = pgTable('user_subscriptions', {
    id: serial('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.clerkId).unique(),
    planId: text('plan_id'), // Clerk plan ID
    planName: text('plan_name').notNull().default('free'), // 'free', 'basic', 'pro', 'premium'
    planType: text('plan_type').notNull().default('free'), // Internal plan type
    status: text('status').notNull().default('active'), // 'active', 'canceled', 'past_due'
    billingInterval: text('billing_interval'), // 'month', 'annual'
    currentPeriodStart: timestamp('current_period_start'),
    currentPeriodEnd: timestamp('current_period_end'),
    subscriptionId: text('subscription_id'), // Clerk subscription ID
    lastBillingSync: timestamp('last_billing_sync'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
    // Index for querying by user
    userIdIdx: index('user_subscriptions_user_id_idx').on(table.userId),
    // Index for querying by plan
    planTypeIdx: index('user_subscriptions_plan_type_idx').on(table.planType),
    // Index for querying by status
    statusIdx: index('user_subscriptions_status_idx').on(table.status),
}))

// Relations
export const usersRelations = relations(users, ({ many, one }) => ({
    jobApplications: many(jobApplications),
    credits: one(userCredits, {
        fields: [users.clerkId],
        references: [userCredits.userId],
    }),
    subscription: one(userSubscriptions, {
        fields: [users.clerkId],
        references: [userSubscriptions.userId],
    }),
}))

export const jobApplicationsRelations = relations(jobApplications, ({ one }) => ({
    user: one(users, {
        fields: [jobApplications.userId],
        references: [users.clerkId],
    }),
}))

export const userCreditsRelations = relations(userCredits, ({ one }) => ({
    user: one(users, {
        fields: [userCredits.userId],
        references: [users.clerkId],
    }),
}))

export const userSubscriptionsRelations = relations(userSubscriptions, ({ one }) => ({
    user: one(users, {
        fields: [userSubscriptions.userId],
        references: [users.clerkId],
    }),
}))

// Type exports for use in the application
export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
export type JobApplication = typeof jobApplications.$inferSelect
export type NewJobApplication = typeof jobApplications.$inferInsert
export type UserCredits = typeof userCredits.$inferSelect
export type NewUserCredits = typeof userCredits.$inferInsert
export type UserSubscription = typeof userSubscriptions.$inferSelect
export type NewUserSubscription = typeof userSubscriptions.$inferInsert