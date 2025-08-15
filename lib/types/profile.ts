// Profile data types for structured user information
// Types are inferred from Zod schemas to ensure consistency

export {
    type Skill,
    type WorkExperience,
    type Education,
    type Project,
    type UserProfile,
    type ProfileUpdateData,
    type ProfileSummary,
    // Re-export schemas for validation
    SkillSchema,
    WorkExperienceSchema,
    EducationSchema,
    ProjectSchema,
    UserProfileSchema,
    ProfileUpdateDataSchema,
    ProfileSummarySchema
} from '@/lib/schemas/profile';