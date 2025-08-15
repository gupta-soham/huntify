import { z } from 'zod';

// Zod schemas for profile data validation and type inference

export const SkillSchema = z.object({
    name: z.string(),
    category: z.enum(['Technical', 'Soft', 'Language', 'Tool', 'Framework'])
});

export const WorkExperienceSchema = z.object({
    id: z.string(),
    company: z.string(),
    position: z.string(),
    location: z.string().optional(),
    startDate: z.string(), // YYYY-MM format
    endDate: z.string().optional(), // YYYY-MM format, null if current
    isCurrent: z.boolean(),
    description: z.string(),
    descriptions: z.array(z.string()),
    technologies: z.array(z.string()).optional()
});

export const EducationSchema = z.object({
    id: z.string(),
    institution: z.string(),
    degree: z.string(),
    field: z.string(),
    location: z.string().optional(),
    startDate: z.string(), // YYYY-MM format
    endDate: z.string().optional(), // YYYY-MM format
    gpa: z.string().optional(),
    honors: z.array(z.string()).optional(),
    relevantCourses: z.array(z.string()).optional()
});

export const ProjectSchema = z.object({
    id: z.string(),
    name: z.string(),
    descriptions: z.array(z.string()),
    technologies: z.array(z.string()),
    url: z.string().optional(),
    githubUrl: z.string().optional(),
    role: z.string().optional()
});

export const UserProfileSchema = z.object({
    // Basic info
    name: z.string().optional(),
    email: z.string().optional(),
    phone: z.string().optional(),
    location: z.string().optional(),
    professionalSummary: z.string().optional(),

    // Structured data
    skills: z.array(SkillSchema),
    experience: z.array(WorkExperienceSchema),
    education: z.array(EducationSchema),
    projects: z.array(ProjectSchema),

    // Resume content (LaTeX)
    resumeContent: z.string().optional(),

    // Metadata
    createdAt: z.date(),
    updatedAt: z.date()
});

export const ProfileUpdateDataSchema = z.object({
    name: z.string().optional(),
    email: z.string().optional(),
    phone: z.string().optional(),
    location: z.string().optional(),
    professionalSummary: z.string().optional(),
    skills: z.array(SkillSchema).optional(),
    experience: z.array(WorkExperienceSchema).optional(),
    education: z.array(EducationSchema).optional(),
    projects: z.array(ProjectSchema).optional(),
    resumeContent: z.string().optional()
});

export const ProfileSummarySchema = z.object({
    name: z.string(),
    email: z.string().optional(),
    phone: z.string().optional(),
    location: z.string().optional(),
    professionalSummary: z.string().optional(),
    currentRole: z.string().optional(), // Current job title
    yearsOfExperience: z.number(),
    keyAchievements: z.array(z.string()), // Top 3-5 achievements
    relevantProjects: z.array(z.string()), // Top 3 project names
    education: z.string() // Highest degree
});

// Export inferred TypeScript types
export type Skill = z.infer<typeof SkillSchema>;
export type WorkExperience = z.infer<typeof WorkExperienceSchema>;
export type Education = z.infer<typeof EducationSchema>;
export type Project = z.infer<typeof ProjectSchema>;
export type UserProfile = z.infer<typeof UserProfileSchema>;
export type ProfileUpdateData = z.infer<typeof ProfileUpdateDataSchema>;
export type ProfileSummary = z.infer<typeof ProfileSummarySchema>;