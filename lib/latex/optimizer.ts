/**
 * LaTeX Resume Optimizer Service
 * 
 * This service handles the optimization of LaTeX resumes based on job descriptions.
 */

import { geminiPro } from "@/lib/ai";

/**
 * Interface for resume optimization options
 */
export interface OptimizationOptions {
    jobTitle: string;
    companyName: string;
    jobDescription: string;
    companySize?: string;
    requiresVisaSponsorship?: boolean;
    roleLevel?: string;
    focusAreas?: string[];
}

/**
 * Interface for resume optimization suggestion
 */
export interface OptimizationSuggestion {
    type: "keyword" | "skill" | "section" | "format";
    original?: string;
    suggested: string;
    reason: string;
    location?: string;
}

/**
 * Interface for resume optimization result
 */
export interface OptimizationResult {
    success: boolean;
    optimizedContent?: string;
    suggestions: OptimizationSuggestion[];
    errors: string[];
}

/**
 * LaTeX resume optimizer implementation
 */
export class LaTeXOptimizer {
    /**
     * Optimize LaTeX resume based on job description
     * @param resumeContent Original LaTeX resume content
     * @param options Optimization options
     * @returns Optimization result
     */
    async optimize(resumeContent: string, options: OptimizationOptions): Promise<OptimizationResult> {
        try {
            // Create prompt for AI
            const prompt = this.createOptimizationPrompt(resumeContent, options);

            // Call AI service using the AI SDK
            const { generateText } = await import('ai');
            const response = await generateText({
                model: geminiPro,
                prompt: prompt,
            });
            const responseText = response.text;

            // Parse response
            return this.parseOptimizationResponse(responseText, resumeContent);
        } catch (error) {
            console.error('Error optimizing resume:', error);
            return {
                success: false,
                suggestions: [],
                errors: [(error as Error).message]
            };
        }
    }

    /**
     * Create optimization prompt for AI
     * @param resumeContent Original LaTeX resume content
     * @param options Optimization options
     * @returns Prompt for AI
     */
    private createOptimizationPrompt(resumeContent: string, options: OptimizationOptions): string {
        const { jobTitle, companyName, jobDescription, companySize = 'medium', focusAreas = [] } = options;

        return `You are a professional resume optimizer. Your task is to tailor the provided LaTeX resume to better match the job description.

JOB TITLE: ${jobTitle}
COMPANY NAME: ${companyName}
COMPANY SIZE: ${companySize}
${focusAreas.length > 0 ? `FOCUS AREAS: ${focusAreas.join(', ')}` : ''}

JOB DESCRIPTION:
${jobDescription}

CURRENT LATEX RESUME:
\`\`\`latex
${resumeContent}
\`\`\`

INSTRUCTIONS:
1. Analyze the job description to identify key skills, qualifications, and technologies required.
2. Modify the LaTeX resume to better match these requirements while maintaining the exact LaTeX structure and commands.
3. Make the following types of optimizations:
   - Add or emphasize relevant keywords
   - Highlight relevant skills
   - Expand upon relevant experiences
   - Reorganize sections for better visibility
   - Remove or de-emphasize irrelevant content

IMPORTANT RULES:
- Preserve ALL LaTeX commands and structure
- Do not add new LaTeX packages or commands
- Maintain the same overall document structure
- Only modify content within existing sections
- Ensure the document remains valid LaTeX that can be compiled

Format your response as follows:

OPTIMIZED_LATEX_CONTENT:
[The complete optimized LaTeX resume content]

OPTIMIZATION_SUGGESTIONS:
1. [Type: keyword/skill/section/format] [Location: section name] Added/Modified: [what was changed] - Reason: [why this improves the resume for this job]
2. [Type: keyword/skill/section/format] [Location: section name] Added/Modified: [what was changed] - Reason: [why this improves the resume for this job]
...`;
    }

    /**
     * Parse optimization response from AI
     * @param responseText Response text from AI
     * @param originalContent Original LaTeX resume content
     * @returns Optimization result
     */
    private parseOptimizationResponse(responseText: string, originalContent: string): OptimizationResult {
        // Extract optimized content
        const contentMatch = responseText.match(/OPTIMIZED_LATEX_CONTENT:\n([\s\S]*?)(?=\n\nOPTIMIZATION_SUGGESTIONS:|\n*$)/);
        const optimizedContent = contentMatch ? contentMatch[1].trim() : originalContent;

        // Extract suggestions
        const suggestionsMatch = responseText.match(/OPTIMIZATION_SUGGESTIONS:\n([\s\S]*?)$/);
        const suggestions: OptimizationSuggestion[] = [];

        if (suggestionsMatch) {
            const suggestionsText = suggestionsMatch[1];
            const suggestionLines = suggestionsText.split('\n').filter(line => line.trim());

            for (const line of suggestionLines) {
                const typeMatch = line.match(/\[Type: (keyword|skill|section|format)\]/i);
                const locationMatch = line.match(/\[Location: (.*?)\]/i);
                const changeMatch = line.match(/Added\/Modified: (.*?) -/i);
                const reasonMatch = line.match(/Reason: (.*?)$/i);

                if (typeMatch && (changeMatch || reasonMatch)) {
                    suggestions.push({
                        type: typeMatch[1].toLowerCase() as "keyword" | "skill" | "section" | "format",
                        location: locationMatch ? locationMatch[1].trim() : undefined,
                        original: undefined, // We don't have this information from the AI response
                        suggested: changeMatch ? changeMatch[1].trim() : "",
                        reason: reasonMatch ? reasonMatch[1].trim() : ""
                    });
                }
            }
        }

        return {
            success: !!optimizedContent && optimizedContent !== originalContent,
            optimizedContent,
            suggestions,
            errors: []
        };
    }
}

// Export a singleton instance
export const latexOptimizer = new LaTeXOptimizer();