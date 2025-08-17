import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { extractResumeSignature, formatEmailSignature, getRecruiterGreeting } from "./resume-signature-extractor";

// Check if API key is set
const hasApiKey = !!process.env.GOOGLE_API_KEY;

// Only log during runtime, not during build
if (typeof window !== 'undefined' || process.env.NODE_ENV !== 'production') {
  console.log("AI initialization - API key status:", hasApiKey ? "Set" : "Not set");
}

// Initialize the Google Generative AI model with error handling
let geminiPro: any;
let isValidApiKey = false;

try {
  if (!hasApiKey) {
    // Don't throw error during build time
    if (process.env.NODE_ENV === 'production' && typeof window === 'undefined') {
      // During build, just set up fallback
      throw new Error("Build time - using fallback");
    } else {
      throw new Error("GOOGLE_API_KEY environment variable is not set");
    }
  }

  const google = createGoogleGenerativeAI({
    apiKey: process.env.GOOGLE_API_KEY || ''
  });

  // Export the Gemini Flash model for use with the AI SDK (faster, higher rate limits)
  geminiPro = google('gemini-2.0-flash-exp');
  isValidApiKey = true;
} catch (error) {
  // Only log warnings during runtime, not during build
  if (typeof window !== 'undefined' || process.env.NODE_ENV !== 'production') {
    console.warn("Failed to initialize AI model:", error);
  }

  // Create a fallback implementation that provides realistic content
  geminiPro = {
    _isFallback: true,
    generateContent: async () => {
      return {
        response: {
          text: () => "This is a fallback response. The AI service is not available."
        }
      };
    }
  };
}

// Export the model (either real or fallback)
export { geminiPro, isValidApiKey };

// Fallback content generation functions
export function generateFallbackCoverLetter(jobTitle: string, companyName: string, companySize: string = "medium", requiresVisaSponsorship: boolean = false, roleLevel: string = "mid-level") {
  const visaSponsorshipText = requiresVisaSponsorship ?
    "\n\nI am authorized to work in the United States and am open to remote work arrangements to ensure seamless collaboration with your team. My international background brings diverse perspectives and cross-cultural communication skills that can benefit your global initiatives." : "";

  const roleLevelText = roleLevel === "intern" ? "internship opportunity" :
    roleLevel === "entry-level" ? "entry-level position" :
      roleLevel === "senior" ? "senior position" :
        roleLevel === "vp" || roleLevel === "cto" ? "leadership position" :
          roleLevel === "founding-engineer" ? "founding engineer role" :
            "position";

  return `Dear Hiring Manager,

I am writing to express my interest in the ${jobTitle} ${roleLevelText} at ${companyName}. With my background in software development and passion for creating efficient, user-friendly applications, I believe I would be a valuable addition to your team.

Throughout my career, I have developed strong skills in problem-solving, collaboration and delivering high-quality code. My experience with modern development frameworks and methodologies aligns well with the requirements outlined in your job description.

I am particularly drawn to ${companyName}'s innovative approach to technology solutions and your commitment to excellence. I am excited about the opportunity to contribute to your projects and help drive your continued success.${visaSponsorshipText}

Thank you for considering my application. I look forward to the possibility of discussing how my skills and experience can benefit ${companyName}.

Sincerely,
[Your Name]`;
}

export function generateFallbackResumeOptimization(jobTitle: string, requiresVisaSponsorship: boolean = false, roleLevel: string = "mid-level") {
  const visaSponsorshipSection = requiresVisaSponsorship ? `

## Visa Sponsorship Considerations:
- Highlight remote work experience and capabilities
- Emphasize international collaboration and cross-cultural communication
- Show flexibility with time zones and distributed teams
- Include any previous work authorization experience
- Position international background as an asset` : "";

  const roleLevelSection = roleLevel === "intern" ? `

## Intern-Specific Optimizations:
- Emphasize academic projects and coursework
- Highlight internship experiences and learning outcomes
- Focus on potential and eagerness to learn
- Include relevant certifications and technical skills` :
    roleLevel === "entry-level" ? `

## Entry-Level Optimizations:
- Focus on education and academic achievements
- Highlight personal projects and contributions
- Emphasize transferable skills from other experiences
- Show enthusiasm for learning and growth` :
      roleLevel === "senior" ? `

## Senior-Level Optimizations:
- Emphasize leadership and mentoring experience
- Highlight strategic contributions and decision-making
- Focus on team building and cross-functional collaboration
- Show impact on business outcomes and technical direction` :
        roleLevel === "founding-engineer" ? `

## Founding Engineer Optimizations:
- Highlight startup experience and versatility
- Emphasize ownership mindset and initiative
- Show experience with building from scratch
- Focus on adaptability and wearing multiple hats` : "";

  return `# Resume Optimization for ${jobTitle} Position (${roleLevel})

## Keywords to Add or Emphasize:
- Agile development methodologies
- Cross-functional collaboration
- CI/CD pipeline experience
- Test-driven development
- Performance optimization

## Skills to Highlight:
1. Problem-solving and analytical thinking
2. Technical leadership
3. Project management
4. Communication skills
5. Adaptability and continuous learning

## Experiences to Expand Upon:
- Detail specific projects where you led development teams
- Quantify performance improvements you've achieved
- Highlight experience with relevant technologies
- Emphasize cross-team collaboration examples

## Sections to Reorganize:
- Move technical skills section to the top
- Group projects by relevance to the position
- Create a dedicated section for leadership experience
- Add a brief professional summary at the beginning

## Content to Consider Removing:
- Outdated technologies not relevant to the position
- Generic soft skills without specific examples
- Early career positions with limited relevance
- Excessive personal details${roleLevelSection}${visaSponsorshipSection}`;
}

export function generateFallbackPlatformMessage(
  jobTitle: string,
  companyName: string,
  platform: string = "linkedin",
  resumeContent?: string,
  profileResearch?: string
) {
  // Extract user signature from resume (this is the sender's info)
  const signature = resumeContent ? extractResumeSignature(resumeContent) : {};

  // Get appropriate greeting for the recruiter
  const greeting = getRecruiterGreeting(profileResearch);

  // Use extracted details from resume or fallback placeholders
  const senderName = signature.name || '[Your Name]';

  if (platform === "linkedin") {
    const recipientName = profileResearch ? getRecruiterName(profileResearch) : '[Recipient Name]';

    return `Hi ${recipientName},

I noticed your company ${companyName} is hiring for the ${jobTitle} position and I'm very interested in this opportunity. My background includes 5+ years of experience in similar roles, with particular expertise in [relevant skill] and [relevant skill].

I'd love to discuss how my experience could benefit your team. Would you be open to a brief conversation about the role?

Thanks for considering,
${senderName}`;
  } else if (platform === "twitter") {
    return `Hi @[CompanyHandle]! I'm excited about your ${jobTitle} opening. With experience in [key skill] and [key skill], I'd love to connect about how I can contribute to ${companyName}. DM open! - ${senderName}`;
  } else {
    return `Hello,

I'm reaching out regarding the ${jobTitle} position at ${companyName}. With my background in [relevant field] and proven track record of [relevant achievement], I believe I could be a great fit for your team.

I'd appreciate the opportunity to discuss this role further. Would you be available for a brief conversation?

Best regards,
${senderName}`;
  }
}

// Helper function to extract recruiter name from profile research
function getRecruiterName(profileResearch?: string): string | null {
  if (!profileResearch || profileResearch === "No profile research available." || profileResearch === "No LinkedIn profile research available.") {
    return null;
  }

  try {
    const research = JSON.parse(profileResearch);

    if (research.name && typeof research.name === 'string' && research.name.trim().length > 0) {
      const recruiterName = research.name.trim();
      // Validate it looks like a real name
      if (recruiterName.match(/^[A-Za-z\s\-\.]+$/) && recruiterName.length > 1 && recruiterName.length < 50) {
        // Extract first name if full name is provided
        return recruiterName.split(' ')[0];
      }
    }
  } catch (error) {
    console.warn('Error parsing profile research for recruiter name:', error);
  }

  return null;
}

export function generatePersonalizedColdEmail(
  jobTitle: string,
  companyName: string,
  linkedinProfile?: { name?: string, headline?: string, url?: string },
  resumeContent?: string,
  profileResearch?: string
) {
  // Extract user signature from resume (this is the sender's info)
  const signature = resumeContent ? extractResumeSignature(resumeContent) : {};

  // Get appropriate greeting for the recruiter
  const greeting = getRecruiterGreeting(profileResearch);

  // Use extracted details from resume or fallback placeholders
  const senderName = signature.name || linkedinProfile?.name || '[Your Name]';
  const senderPhone = signature.phone || '[Your Phone]';
  const senderEmail = signature.email || '[Your Email]';
  const senderLinkedIn = signature.linkedinUrl || linkedinProfile?.url || '[Your LinkedIn]';
  const senderHeadline = linkedinProfile?.headline ? ` (${linkedinProfile.headline})` : '';

  return `SUBJECT LINE OPTIONS:
1. ${jobTitle} Application – ${senderName} Ready to Add Value to ${companyName}
2. ${jobTitle} at ${companyName} – Experienced Professional with Proven Results
3. ${jobTitle} Inquiry – ${senderName} Interested in Contributing to ${companyName}'s Success

EMAIL BODY:
${greeting},

I am reaching out to express my interest in the ${jobTitle} position at ${companyName}. With a proven track record in [relevant field], I am eager to bring my skills and experience to your team.

My background includes:
• [Relevant achievement with metrics]
• [Relevant skill or qualification]
• [Relevant project or responsibility]

I am particularly drawn to ${companyName} because of [specific company initiative, value, or project]. I believe my expertise in [key skill] and [key skill] aligns well with your current needs and future goals.

I would appreciate the opportunity to discuss how I can contribute to ${companyName} in this role. Are you available for a brief call next week?

Thank you for your time and consideration. I look forward to your response.

Best regards,
${senderName}${senderHeadline}
${senderPhone}
${senderEmail}
${senderLinkedIn}
`;
}// Prompt templates for different generation types
export const COVER_LETTER_PROMPT = `
Create a professional cover letter for a {jobTitle} position at {companyName} with the following job description:

{jobDescription}

The company size is {companySize}.
Role level: {roleLevel}
Requires visa sponsorship: {requiresVisaSponsorship}

Company Research Insights:
{companyResearch}

User Profile Information:
{userProfile}

Use the user's actual profile information to:
1. Include their real name, contact information and location
2. Reference their specific skills, experience and achievements
3. Mention relevant projects and technologies they've worked with
4. Highlight their educational background if relevant
5. Use their actual years of experience and current/previous roles

Use the company research to:
1. Reference specific company achievements, funding, or growth milestones
2. Align their experience with the company's current growth stage and needs
3. Show knowledge of their industry and recent developments
4. Demonstrate genuine interest based on their trajectory

Role-specific considerations:
- Tailor the tone and content to match the {roleLevel} level (intern, entry-level, mid-level, senior, etc.)
- For senior roles, emphasize leadership and strategic thinking
- For entry-level roles, focus on potential and learning ability
- For founding engineer roles, highlight startup experience and versatility

Visa sponsorship considerations:
{requiresVisaSponsorship} === "true" ? "- Address visa sponsorship needs professionally and positively
- Emphasize remote work capabilities and flexibility
- Highlight international experience or cross-cultural collaboration
- Mention willingness to work across time zones if relevant
- Position visa sponsorship as bringing diverse perspectives" : ""}

Create a personalized, professional cover letter that:
- Uses the candidate's real information (no placeholders like [Your Name])
- Highlights their most relevant skills and experience for this specific role level
- Shows genuine knowledge of the company
- Demonstrates clear value proposition
- Includes proper contact information and professional formatting
- Has a compelling introduction, 2-3 body paragraphs and strong conclusion
- Addresses visa sponsorship considerations if applicable

Make it sound natural, professional and authentically represent the candidate's background.
`;

export const RESUME_OPTIMIZATION_PROMPT = `
Analyze this job description for a {jobTitle} position at {companyName}:

{jobDescription}

The company size is {companySize}.
Role level: {roleLevel}
Requires visa sponsorship: {requiresVisaSponsorship}

Company Research Insights:
{companyResearch}

Current User Profile:
{userProfile}

Based on the user's actual profile, experience and skills, along with the company's growth stage, funding status and industry, provide specific resume optimization suggestions:

**Profile-Specific Recommendations:**
1. Which of their existing skills should be emphasized most for this {roleLevel} role
2. Which work experiences should be highlighted or expanded upon
3. Which projects are most relevant and should be featured prominently
4. Which achievements should be quantified and emphasized
5. How to better position their educational background
6. Which certifications or technical skills to prioritize

**Role Level Optimizations:**
For {roleLevel} positions:
- Intern: Focus on academic projects, internships and learning potential
- Entry-level: Emphasize education, projects and transferable skills
- Mid-level: Highlight specific achievements and growing responsibilities
- Senior: Focus on leadership, mentoring and strategic contributions
- Staff/Principal: Emphasize technical leadership and cross-team impact
- VP/CTO: Highlight strategic vision, team building and business impact
- Founding Engineer: Show versatility, startup experience and ownership mindset

**Company-Specific Optimizations:**
1. Keywords to add or emphasize (including industry-specific terms)
2. How to align their experience with the company's growth stage
3. Which aspects of their background fit the company culture
4. How to position their experience for this specific company size/stage

**Visa Sponsorship Considerations:**
{requiresVisaSponsorship} === "true" ? "- Highlight remote work experience and capabilities
- Emphasize international collaboration and cross-cultural communication
- Show flexibility with time zones and distributed teams
- Include any previous visa/work authorization experience
- Position international background as an asset" : ""}

**Content Recommendations:**
1. Sections to reorganize for better visibility
2. Any irrelevant content that could be removed
3. Specific achievements to emphasize based on company needs and role level
4. How to tailor their professional summary for this role

**Company Stage Considerations:**
If the company is a startup/scale-up, emphasize from their profile:
- Examples of adaptability and wearing multiple hats
- Any experience with rapid growth and scaling
- Early-stage company experience or startup-like environments

If recently funded, highlight from their background:
- Experience with growth phases
- Ability to work in expanding teams
- Track record of delivering results during scaling

Return specific, actionable suggestions based on their actual profile data that can be applied to optimize their resume for this specific role level and company.
`;

export const PLATFORM_MESSAGE_PROMPT = `
Create a brief, compelling message for {platform} to express interest in a {jobTitle} position at {companyName}:

{jobDescription}

The company size is {companySize}.
Role level: {roleLevel}
Requires visa sponsorship: {requiresVisaSponsorship}

Company Research Insights:
{companyResearch}

Profile Research Insights:
{profileResearch}

User Profile Information:
{userProfile}

IMPORTANT PLATFORM-SPECIFIC GUIDELINES:

For LinkedIn:
- Use professional tone and language
- Keep under 300 characters for mobile viewing
- Reference specific job posting or company initiative
- Mention mutual connections if available
- Include clear call-to-action (schedule call, review resume)
- Focus on relevant experience and cultural fit

For Twitter/X:
- Keep under 280 characters
- Be professional but slightly more casual
- Avoid overly formal language
- Consider public reply first, then DM
- Focus on specific role interest
- Be mindful of personal/professional content mix

Role level considerations:
- Tailor confidence level and tone to match {roleLevel} expectations
- For senior roles, emphasize leadership and strategic thinking
- For entry-level roles, focus on enthusiasm and learning potential
- For founding engineer roles, highlight startup experience and versatility

Visa sponsorship considerations:
{requiresVisaSponsorship} === "true" ? "- Mention remote work capabilities if relevant
- Highlight international experience positively
- Keep visa sponsorship mention brief and professional" : ""}

Use the user's actual profile to:
1. Include their real name (no placeholders)
2. Reference their specific skills and experience relevant to the role level
3. Mention their current role or most relevant experience
4. Use their actual years of experience appropriately
5. Reference specific technologies or achievements if relevant

Use the research insights to:
1. Tailor tone to recruiter's seniority level and company culture
2. Reference company developments appropriately
3. Highlight most relevant qualifications from their actual background
4. Choose appropriate level of formality for the role level
5. Include platform-appropriate call-to-action

Create a personalized message that feels authentic and represents the candidate's actual background, not a generic template.
`;

export const COLD_EMAIL_PROMPT = `
Create a professional cold email FROM the job candidate TO a recruiter/hiring manager for a {jobTitle} role at {companyName}. 

IMPORTANT: This email is written BY the candidate TO apply for the job, NOT from a recruiter reaching out to the candidate.

1. **Length**: If the email exceeds 1200 characters, include a TL;DR summary at the top to keep it short and impactful.
2. **Personalization**: If possible, address the recipient by their first name and mention any mutual connections, shared background, or your genuine interest in the company's mission.
3. **Accomplishments**: Mention 1-2 key achievements that are directly relevant to the role, e.g., specific projects or results.
4. **Clear Ask**: Be direct about your request, such as, "I'd like to interview for the {jobTitle} at {companyName}."

Job description:
{jobDescription}

The company size is {companySize}.
Role level: {roleLevel}
Requires visa sponsorship: {requiresVisaSponsorship}

Company Research Insights:
{companyResearch}

Recruiter/Hiring Manager LinkedIn Research (JSON format):
{linkedinResearch}

Candidate's Profile Information:
{userProfile}

Email Guidelines:
1. **Perspective**: Write from the candidate's perspective expressing interest in the role
2. **Greeting**: If recruiter research JSON contains a "name" field, address them by first name (e.g., "Dear [FirstName]" or "Hi [FirstName]"), otherwise use "Dear Sir/Madam"
3. **Opening**: Express genuine interest in the specific role and company
4. **Body**: Highlight the candidate's relevant experience, skills and achievements
5. **Value Proposition**: Explain why the candidate would be a good fit for this role
6. **Call to Action**: Request an interview or conversation about the opportunity
7. **Professional Tone**: Maintain a professional, respectful and enthusiastic tone

Use the candidate's actual profile to create a personalized email:
1. Include their real name and contact information in the signature
2. Reference their specific skills, experience and achievements relevant to the {roleLevel} role
3. Mention their current role and years of experience
4. Highlight relevant projects, technologies, or certifications
5. Use their actual educational background if relevant

If recruiter research JSON is available and valid, parse it to:
1. Extract the recruiter's name from the "name" field and use their first name in greeting
2. Reference their role/headline if appropriate for context
3. Tailor the messaging based on their "roleType" and "messagingStrategy" fields
4. Use insights from "professionalInsights" to customize the approach

Visa sponsorship considerations:
If {requiresVisaSponsorship} is true:
- Address visa sponsorship professionally and positively
- Emphasize remote work capabilities and flexibility
- Highlight international experience as an asset
- Mention cross-cultural collaboration skills
- Position global perspective as valuable to the company

Create a professional, personalized cold email that:
- Demonstrates genuine knowledge of the company
- Shows clear value proposition based on their actual background
- Addresses visa sponsorship considerations if applicable
- Has compelling subject lines that stand out

Format the response as:

SUBJECT LINE OPTIONS:
1. [Professional subject line mentioning the role and candidate's key strength]
2. [Subject line referencing company growth/mission with candidate's expertise]  
3. [Direct subject line with role title and candidate's value proposition]

EMAIL BODY:
[Complete email FROM the candidate TO the recruiter expressing interest in the role]
`;

export const CONTACT_FINDER_PROMPT = `
Based on this job posting for {jobTitle} at {companyName}:

{jobDescription}

The company size is {companySize}.

Provide a strategy to find the hiring manager or relevant team contact. Include:

1. Potential job titles of the hiring manager
2. Specific departments to target
3. LinkedIn search strategies
4. Email pattern guesses based on the company domain
5. Alternative contact methods

The goal is to bypass the standard application process and reach decision-makers directly.
`;