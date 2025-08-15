import { NextRequest, NextResponse } from "next/server";
import { latexOptimizer } from "@/lib/latex";
import { auth } from "@clerk/nextjs/server";
import { withUsageTracking } from "@/lib/billing/middleware";

/**
 * Main handler for resume tailoring
 * @param req Request object
 * @returns Response object
 */
async function handleResumeTailor(req: NextRequest): Promise<Response> {
    try {

        // Parse request body
        const body = await req.json();
        const { resumeContent, jobTitle, companyName, jobDescription, companySize, requiresVisaSponsorship, roleLevel, focusAreas } = body;

        // Validate request body
        if (!resumeContent || !jobTitle || !companyName || !jobDescription) {
            return NextResponse.json(
                { error: "Missing required fields" },
                { status: 400 }
            );
        }

        // Optimize resume using LaTeX optimizer
        const result = await latexOptimizer.optimize(resumeContent, {
            jobTitle,
            companyName,
            jobDescription,
            companySize: companySize || "small",
            requiresVisaSponsorship: requiresVisaSponsorship || false,
            roleLevel: roleLevel || "entry-level",
            focusAreas: focusAreas || []
        });

        // Return result
        return NextResponse.json({
            success: result.success,
            optimizedContent: result.optimizedContent,
            suggestions: result.suggestions,
            errors: result.errors
        });
    } catch (error) {
        console.error("Error tailoring resume:", error);
        return NextResponse.json(
            { error: "Failed to tailor resume", details: (error as Error).message },
            { status: 500 }
        );
    }
}

/**
 * API endpoint for tailoring resumes with usage tracking
 */
export async function POST(req: NextRequest) {
    const { userId } = await auth();

    if (!userId) {
        return NextResponse.json(
            { error: "Unauthorized" },
            { status: 401 }
        );
    }

    // Use existing middleware for consistency
    return withUsageTracking(userId, async () => {
        try {
            // Process the resume tailoring (credit checking and deduction handled by middleware)
            return await handleResumeTailor(req);
        } catch (error) {
            console.error("Error in resume tailor POST handler:", error);
            return NextResponse.json(
                { error: "Failed to process request" },
                { status: 500 }
            );
        }
    });
}