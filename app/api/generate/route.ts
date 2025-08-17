import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import {
  geminiPro,
  isValidApiKey,
  generateFallbackCoverLetter,
  generateFallbackResumeOptimization,
  generateFallbackPlatformMessage,
  generatePersonalizedColdEmail,
  COVER_LETTER_PROMPT,
  RESUME_OPTIMIZATION_PROMPT,
  PLATFORM_MESSAGE_PROMPT,
  COLD_EMAIL_PROMPT,
} from "@/lib/ai";
import { getResumeContent } from "@/app/actions/users";
import { researchCompany, generateApplicationStrategy } from "@/lib/company-research";
import { researchRecruiterProfile, shouldResearchProfile, extractUsernameFromUrl } from "@/lib/profile-research";
import { getProfileSummary } from "@/lib/profile-service";
import { streamText } from "ai";
import { aiRateLimiter } from "@/lib/rate-limiter";
import { withUsageTracking } from "@/lib/billing/middleware";

async function handleGeneration(req: NextRequest): Promise<Response> {
  try {
    // Check rate limiting first
    if (!aiRateLimiter.canMakeRequest('generate')) {
      const timeUntilReset = aiRateLimiter.getTimeUntilReset('generate');
      return NextResponse.json({
        error: "RATE_LIMITED",
        message: `Rate limit exceeded. Try again in ${Math.ceil(timeUntilReset / 1000)} seconds.`
      }, { status: 429 });
    }

    // Parse the request body
    const {
      jobTitle,
      companyName,
      companyWebsite,
      jobDescription,
      companySize,
      requiresVisaSponsorship,
      roleLevel,
      outputType,
      platform,
      recruiterProfile,
      linkedinProfile,
    } = await req.json();

    // Validate required fields
    if (!jobTitle || !companyName || !companyWebsite || !jobDescription || !companySize || !outputType) {
      return NextResponse.json(
        { error: "Missing required fields: jobTitle, companyName, companyWebsite, jobDescription, companySize, and outputType are required" },
        { status: 400 }
      );
    }

    // Fetch user resume content for signature extraction
    let resumeContent: string | null = null;
    try {
      resumeContent = await getResumeContent();
      console.log("Resume content loaded:", resumeContent ? "Yes" : "No");
    } catch (error) {
      console.warn("Failed to fetch resume content:", error);
    }

    // Fetch user profile for personalization
    let userProfile = "No user profile available.";

    try {
      const profileSummary = await getProfileSummary();

      if (profileSummary) {
        userProfile = `
Name: ${profileSummary.name}
Email: ${profileSummary.email || 'Not provided'}
Phone: ${profileSummary.phone || 'Not provided'}
Location: ${profileSummary.location || 'Not provided'}
Current Role: ${profileSummary.currentRole || 'Not specified'}
Years of Experience: ${profileSummary.yearsOfExperience}

Professional Summary:
${profileSummary.professionalSummary || 'Not provided'}

Key Achievements:
${profileSummary.keyAchievements.map(achievement => `• ${achievement}`).join('\n')}

Relevant Projects:
${profileSummary.relevantProjects.map(project => `• ${project}`).join('\n')}

Education: ${profileSummary.education || 'Not provided'}`.trim();

      } else {
        userProfile = "User profile not found - please complete your profile for better personalization.";
      }
    } catch (error) {
      console.warn("Failed to fetch user profile:", error);
      userProfile = "User profile unavailable - using generic approach.";
    }

    // Research the company for funding status and insights
    let companyResearch = "No company research available.";
    let applicationStrategy = "";

    try {
      const research = await researchCompany(companyName, companyWebsite);
      applicationStrategy = generateApplicationStrategy(research);

      companyResearch = `
Company: ${companyName}
Growth Stage: ${research.growthStage}
Funding Status: ${research.fundingStatus}
Industry: ${research.industry}
Company Size: ${research.companySize}

Key Insights:
${research.keyInsights.map(insight => `• ${insight}`).join('\n')}

Application Strategy:
• ${applicationStrategy}
      `.trim();

      console.log("Company research completed:", {
        company: companyName,
        growthStage: research.growthStage,
        fundingStatus: research.fundingStatus,
        industry: research.industry,
        companySize: research.companySize,
        keyInsights: research.keyInsights.length,
        fundingRounds: research.fundingRounds?.length || 0
      });

      // Store detailed company research results
      companyResearch = JSON.stringify({
        company: companyName,
        growthStage: research.growthStage,
        fundingStatus: research.fundingStatus,
        industry: research.industry,
        companySize: research.companySize,
        keyInsights: research.keyInsights,
        fundingRounds: research.fundingRounds,
        recentNews: research.recentNews,
        applicationStrategy: applicationStrategy,
        researchedAt: new Date().toISOString()
      });

    } catch (error) {
      console.warn("Failed to research company:", error);
      companyResearch = "Company research unavailable - focus on job requirements and general company appeal.";
    }

    // Research recruiter profile for platform messages
    let profileResearch = "No profile research available.";

    if (outputType === "platformMessage" && platform && shouldResearchProfile(platform, recruiterProfile)) {
      try {
        console.log(`Researching ${platform} profile: ${recruiterProfile}`);

        const username = (platform === 'linkedin' || platform === 'twitter' || platform === 'yc') && recruiterProfile ?
          extractUsernameFromUrl(recruiterProfile, platform as 'linkedin' | 'twitter') : undefined;

        // Map company size to our type system
        const mappedCompanySize = companySize === 'startup' ? 'startup' :
          companySize === 'small' ? 'small' :
            companySize === 'medium' ? 'medium' :
              companySize === 'large' ? 'large' : 'unknown';

        const research = await researchRecruiterProfile(
          platform as 'linkedin' | 'twitter' | 'yc',
          recruiterProfile,
          username || undefined,
          mappedCompanySize as any
        );

        // Store detailed profile research results in JSON format
        profileResearch = JSON.stringify({
          platform: research.platform,
          name: research.name,
          headline: research.headline,
          location: research.location,
          company: research.company,
          experience: research.experience,
          connections: research.connections,
          followers: research.followers,
          profileUrl: research.profileUrl,
          recentActivity: research.recentActivity,
          professionalInsights: research.professionalInsights,
          messagingStrategy: research.messagingStrategy,
          riskFactors: research.riskFactors,
          roleType: research.roleType,
          appropriateForReferral: research.appropriateForReferral,
          researchedAt: new Date().toISOString()
        });

        console.log("Profile research completed for", platform, {
          name: research.name,
          headline: research.headline,
          insights: research.professionalInsights.length,
          strategies: research.messagingStrategy.length,
          roleType: research.roleType,
          appropriateForReferral: research.appropriateForReferral
        });

      } catch (error) {
        console.warn("Failed to research profile:", error);
        profileResearch = `Platform-specific guidance for ${platform}:
• Use appropriate tone and length for the platform
• Focus on relevant qualifications
• Include clear call-to-action`;
      }
    }

    // Research LinkedIn profile for cold emails (research the RECRUITER'S profile)
    let linkedinResearch = "No LinkedIn profile research available.";

    if (outputType === "coldEmail" && linkedinProfile) {
      try {
        console.log(`Researching recruiter's LinkedIn profile for cold email: ${linkedinProfile}`);

        const username = extractUsernameFromUrl(linkedinProfile, 'linkedin');
        const mappedCompanySize = companySize === 'startup' ? 'startup' :
          companySize === 'small' ? 'small' :
            companySize === 'medium' ? 'medium' :
              companySize === 'large' ? 'large' : 'unknown';

        const research = await researchRecruiterProfile(
          'linkedin',
          linkedinProfile,
          username || undefined,
          mappedCompanySize as any
        );

        // Store detailed LinkedIn research results for the recruiter in JSON format
        linkedinResearch = JSON.stringify({
          platform: research.platform,
          name: research.name,
          headline: research.headline,
          location: research.location,
          company: research.company,
          experience: research.experience,
          connections: research.connections,
          followers: research.followers,
          profileUrl: research.profileUrl,
          recentActivity: research.recentActivity,
          professionalInsights: research.professionalInsights,
          messagingStrategy: research.messagingStrategy,
          riskFactors: research.riskFactors,
          roleType: research.roleType,
          appropriateForReferral: research.appropriateForReferral,
          researchedAt: new Date().toISOString()
        });

        console.log("Recruiter LinkedIn profile research completed for cold email", {
          name: research.name,
          headline: research.headline,
          company: research.company,
          insights: research.professionalInsights.length
        });

      } catch (error) {
        console.warn("Failed to research recruiter's LinkedIn profile:", error);
        linkedinResearch = "Recruiter LinkedIn profile research unavailable - use standard professional approach.";
      }
    }

    // Construct the prompt based on the output type
    let prompt = "";
    if (outputType === "coverLetter") {
      prompt = COVER_LETTER_PROMPT
        .replace("{jobTitle}", jobTitle)
        .replace("{companyName}", companyName)
        .replace("{jobDescription}", jobDescription)
        .replace("{companySize}", companySize || "unknown")
        .replace("{roleLevel}", roleLevel || "mid-level")
        .replace("{requiresVisaSponsorship}", requiresVisaSponsorship ? "true" : "false")
        .replace("{companyResearch}", companyResearch)
        .replace("{userProfile}", userProfile);
    } else if (outputType === "resumeOptimization") {
      prompt = RESUME_OPTIMIZATION_PROMPT
        .replace("{jobTitle}", jobTitle)
        .replace("{companyName}", companyName)
        .replace("{jobDescription}", jobDescription)
        .replace("{companySize}", companySize || "unknown")
        .replace("{roleLevel}", roleLevel || "mid-level")
        .replace("{requiresVisaSponsorship}", requiresVisaSponsorship ? "true" : "false")
        .replace("{companyResearch}", companyResearch)
        .replace("{userProfile}", userProfile);
    } else if (outputType === "platformMessage") {
      if (!platform) {
        return NextResponse.json(
          { error: "Platform is required for platform messages" },
          { status: 400 }
        );
      }
      prompt = PLATFORM_MESSAGE_PROMPT
        .replace("{jobTitle}", jobTitle)
        .replace("{companyName}", companyName)
        .replace("{jobDescription}", jobDescription)
        .replace("{companySize}", companySize || "unknown")
        .replace("{roleLevel}", roleLevel || "mid-level")
        .replace("{requiresVisaSponsorship}", requiresVisaSponsorship ? "true" : "false")
        .replace("{platform}", platform)
        .replace("{companyResearch}", companyResearch)
        .replace("{profileResearch}", profileResearch)
        .replace("{userProfile}", userProfile);
    } else if (outputType === "coldEmail") {
      prompt = COLD_EMAIL_PROMPT
        .replace("{jobTitle}", jobTitle)
        .replace("{companyName}", companyName)
        .replace("{jobDescription}", jobDescription)
        .replace("{companySize}", companySize || "unknown")
        .replace("{roleLevel}", roleLevel || "mid-level")
        .replace("{requiresVisaSponsorship}", requiresVisaSponsorship ? "true" : "false")
        .replace("{companyResearch}", companyResearch)
        .replace("{linkedinResearch}", linkedinResearch)
        .replace("{userProfile}", userProfile);
    } else {
      return NextResponse.json(
        { error: "Invalid output type" },
        { status: 400 }
      );
    }

    console.log("Generating content with prompt:", prompt.substring(0, 100) + "...");

    // Check if API key is valid
    if (!isValidApiKey) {
      console.error("Invalid API Key")

      // Generate fallback content based on output type
      let fallbackContent = "";

      if (outputType === "coverLetter") {
        fallbackContent = generateFallbackCoverLetter(jobTitle, companyName, companySize || "medium", requiresVisaSponsorship, roleLevel);
      } else if (outputType === "resumeOptimization") {
        fallbackContent = generateFallbackResumeOptimization(jobTitle, requiresVisaSponsorship, roleLevel);
      } else if (outputType === "platformMessage") {
        fallbackContent = generateFallbackPlatformMessage(jobTitle, companyName, platform || "linkedin", resumeContent || undefined, profileResearch);
      } else if (outputType === "coldEmail") {
        // Use personalized cold email with resume content and profile research
        fallbackContent = generatePersonalizedColdEmail(jobTitle, companyName, undefined, resumeContent || undefined, linkedinResearch);
      }

      // Return the fallback content as a plain text response
      return new Response(fallbackContent, {
        headers: {
          'Content-Type': 'text/plain',
        },
      });
    }

    try {
      // Generate content with streaming using AI SDK
      const result = streamText({
        model: geminiPro,
        prompt: prompt,
        temperature: 0.7,
        maxTokens: 1000,
      });

      console.log("Stream generation started successfully");

      // Store the research results in the database after successful generation
      // We need to get the job application ID from the request or create it
      // For now, let's import the necessary functions
      const { updateJobApplicationContent, getJobApplicationById } = await import("@/app/actions/jobApplications");

      // Find the most recent job application for this user with matching details
      // This is a temporary solution - ideally we'd pass the job application ID
      try {
        const { getUserJobApplications } = await import("@/app/actions/jobApplications");
        const userApplications = await getUserJobApplications();

        // Find the most recent application that matches our current job details
        const matchingApplication = userApplications.find(app =>
          app.jobTitle === jobTitle &&
          app.companyName === companyName &&
          app.companyWebsite === companyWebsite
        );

        if (matchingApplication) {
          // Update with research results
          const updateData: any = {};

          if (companyResearch && companyResearch !== "No company research available.") {
            updateData.companyResearch = companyResearch;
          }

          // Store profile research in the dedicated field (both platform and LinkedIn research)
          if (profileResearch && profileResearch !== "No profile research available.") {
            updateData.profileResearch = profileResearch;
          } else if (linkedinResearch && linkedinResearch !== "No LinkedIn profile research available.") {
            // If no platform research but we have LinkedIn research, store that
            updateData.profileResearch = linkedinResearch;
          }

          if (Object.keys(updateData).length > 0) {
            await updateJobApplicationContent(matchingApplication.id, updateData);
            console.log(`✅ Research results stored for job application ${matchingApplication.id}`);
          }
        }
      } catch (error) {
        console.warn("Failed to store research results:", error);
        // Don't fail the request if research storage fails
      }

      // Return a text stream response
      return result.toTextStreamResponse();
    } catch (error: any) {
      console.error("Error in AI generation:", error);

      // Check if it's a rate limit error
      const isRateLimitError = error.message?.includes("exceeded your current quota") ||
        error.toString().includes("exceeded your current quota") ||
        error.statusCode === 429;

      if (isRateLimitError) {
        return NextResponse.json({
          error: "RATE LIMIT EXCEEDED",
        }, { status: 429 });
      }

      // For other errors, use fallback content
      let fallbackContent = "";

      if (outputType === "coverLetter") {
        fallbackContent = generateFallbackCoverLetter(jobTitle, companyName, companySize || "medium", requiresVisaSponsorship, roleLevel);
      } else if (outputType === "resumeOptimization") {
        fallbackContent = generateFallbackResumeOptimization(jobTitle, requiresVisaSponsorship, roleLevel);
      } else if (outputType === "platformMessage") {
        fallbackContent = generateFallbackPlatformMessage(jobTitle, companyName, platform || "linkedin", resumeContent || undefined, profileResearch);
      } else if (outputType === "coldEmail") {
        // Use personalized cold email with resume content and profile research
        fallbackContent = generatePersonalizedColdEmail(jobTitle, companyName, undefined, resumeContent || undefined, linkedinResearch);
      }

      // Return the fallback content as a plain text response
      return new Response(fallbackContent, {
        headers: {
          'Content-Type': 'text/plain',
        },
      });
    }
  } catch (error) {
    console.error("Error generating content:", error);
    return NextResponse.json(
      { error: "Failed to generate content" },
      { status: 500 }
    );
  }
}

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
      // Parse the request body to determine generation type
      const body = await req.json();
      const { outputType } = body;

      if (!outputType) {
        return NextResponse.json(
          { error: "Missing required field: outputType" },
          { status: 400 }
        );
      }

      // Create a new request with the same body for the handler
      const newReq = new NextRequest(req.url, {
        method: req.method,
        headers: req.headers,
        body: JSON.stringify(body),
      });

      // Generate content (credit checking and deduction handled by middleware)
      return await handleGeneration(newReq);
    } catch (error) {
      console.error("Error in POST handler:", error);
      return NextResponse.json(
        { error: "Failed to process request" },
        { status: 500 }
      );
    }
  });
}