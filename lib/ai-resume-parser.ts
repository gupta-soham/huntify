import { generateObject } from 'ai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { z } from 'zod';
import type { ProfileUpdateData } from "@/lib/types/profile";
import {
    SkillSchema,
    WorkExperienceSchema,
    EducationSchema,
    ProjectSchema
} from "@/lib/schemas/profile";

// Initialize Google AI with the same pattern as the main AI service
const google = createGoogleGenerativeAI({
    apiKey: process.env.GOOGLE_API_KEY!
});

// Schema for AI parsing 
const AIParseSchema = z.object({
    phone: z.string().optional(),
    location: z.string().optional(),
    professionalSummary: z.string().optional(),
    skills: z.array(SkillSchema),
    experience: z.array(WorkExperienceSchema),
    education: z.array(EducationSchema),
    projects: z.array(ProjectSchema)
});

/**
 * AI-powered Resume Parser - Uses Google Gemini to extract structured data from resume content
 */
export class AIResumeParser {

    /**
     * Parse resume content using AI and extract structured data
     */
    static async parseResumeContent(resumeContent: string): Promise<ProfileUpdateData> {
        // Check if API key is available
        if (!process.env.GOOGLE_API_KEY) {
            throw new Error("GOOGLE_API_KEY environment variable is not set. Please configure your Google AI API key.");
        }

        try {
            const { object } = await generateObject({
                model: google('gemini-1.5-flash'),
                schema: AIParseSchema,
                prompt: `
                Parse the following resume content and extract structured information. 
                The resume is in LaTeX format following this template structure:
                
                - Personal info: \newcommand{\yourName}{Name}, \newcommand{\yourEmail}{email}, etc.
                - Education: \educationHeading{Institution}{Degree}{Location}{Dates}
                - Skills: \doubleItem{Category:}{Skills}{Category:}{Skills}
                - Experience: \resumeHeading{Company}{Position}{Location}{Dates} with \item bullets
                - Projects: \projectHeading{Name}{URL}{Technologies} with \item bullets
                
                Extract and structure the data as follows:
                
                1. **Personal Information**: Extract ONLY phone and location from LaTeX commands (DO NOT extract name or email)

                2. **Skills**: Parse from \doubleItem entries, categorize appropriately (Technical, Framework, Tool, Language, Soft)
                3. **Experience**: Extract from \resumeHeading entries with main description and bullet point descriptions from \item bullets
                4. **Education**: Parse from \educationHeading entries, extract coursework if present
                5. **Projects**: Extract from \projectHeading entries with key features & achievements from \item bullets (no dates needed)
                6. **Professional Summary**: ALWAYS generate a professional summary (2-3 sentences) based on experience and skills.
                
                Important guidelines:
                - Generate unique IDs for each entry using format: exp_timestamp_index, edu_timestamp_index, proj_timestamp_index
                - Convert dates to YYYY-MM format (e.g., "Feb 2025" -> "2025-02")
                - Mark current positions with isCurrent: true if dates include "Present" or "Current"
                - Clean LaTeX formatting (remove \\textbf{}, \\%, etc.) from text content
                - Extract technologies from project tech stacks and experience descriptions
                - For experience: provide both a main description (summary of role) and descriptions array (bullet points)
                - For projects: only use descriptions array for key features & achievements (no main description field)
                - Categorize skills appropriately (Technical, Framework, Tool, Language, Soft)
                - Projects do not need start/end dates
                - ALWAYS generate a professional summary based on the resume content
                - ALWAYS extract location information, if not present get it from the latest experience in the resume
                
                Resume Content:
                ${resumeContent}
                `,
            });

            // Generate professional summary if not present
            if (!object.professionalSummary && (object.experience.length > 0 || object.skills.length > 0)) {
                object.professionalSummary = await this.generateProfessionalSummary(object);
            }

            return object;
        } catch (error) {
            console.error('Error parsing resume with AI:', error);
            // Return empty structure on error
            return {
                location: undefined,
                professionalSummary: undefined,
                skills: [],
                experience: [],
                education: [],
                projects: []
            };
        }
    }

    /**
     * Generate professional summary based on parsed profile data
     */
    private static async generateProfessionalSummary(profileData: z.infer<typeof AIParseSchema>): Promise<string> {
        // Check if API key is available
        if (!process.env.GOOGLE_API_KEY) {
            console.warn("GOOGLE_API_KEY not set, skipping professional summary generation");
            return '';
        }

        try {
            const { object } = await generateObject({
                model: google('gemini-1.5-flash'),
                schema: z.object({
                    summary: z.string()
                }),
                prompt: `
                Generate a professional summary (2-3 sentences) for this person based on their profile data.
                The summary should highlight their key skills, experience level and career focus.
                
                Profile Data:
                - Skills: ${profileData.skills?.map(s => s.name).join(', ') || 'None listed'}
                - Experience: ${profileData.experience?.map(e => `${e.position} at ${e.company}`).join(', ') || 'None listed'}
                - Education: ${profileData.education?.map(e => `${e.degree} from ${e.institution}`).join(', ') || 'None listed'}
                - Projects: ${profileData.projects?.map(p => p.name).join(', ') || 'None listed'}
                
                Make it concise, professional and tailored to their background.
                `,
            });

            return object.summary;
        } catch (error) {
            console.error('Error generating professional summary:', error);
            return '';
        }
    }
}