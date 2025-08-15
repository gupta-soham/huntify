import { createGoogleGenerativeAI } from '@ai-sdk/google';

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

export function generateFallbackPlatformMessage(jobTitle: string, companyName: string, platform: string = "linkedin") {
  if (platform === "linkedin") {
    return `Hi [Recipient Name],

I noticed your company ${companyName} is hiring for the ${jobTitle} position and I'm very interested in this opportunity. My background includes 5+ years of experience in similar roles, with particular expertise in [relevant skill] and [relevant skill].

I'd love to discuss how my experience could benefit your team. Would you be open to a brief conversation about the role?

Thanks for considering,
[Your Name]`;
  } else if (platform === "twitter") {
    return `Hi @[CompanyHandle]! I'm excited about your ${jobTitle} opening. With experience in [key skill] and [key skill], I'd love to connect about how I can contribute to ${companyName}. DM open!`;
  } else {
    return `Hello,

I'm reaching out regarding the ${jobTitle} position at ${companyName}. With my background in [relevant field] and proven track record of [relevant achievement], I believe I could be a great fit for your team.

I'd appreciate the opportunity to discuss this role further. Would you be available for a brief conversation?

Best regards,
[Your Name]`;
  }
}

export function generateFallbackColdEmail(jobTitle: string, companyName: string) {
  return `SUBJECT LINE OPTIONS:
1. Experienced [Your Profession] Interested in ${jobTitle} Role at ${companyName}
2. Adding Value to ${companyName} as Your Next ${jobTitle}
3. [Mutual Connection Name] Suggested I Contact You About the ${jobTitle} Position

EMAIL BODY:
Dear [Recipient Name],

I hope this email finds you well. I recently came across the ${jobTitle} position at ${companyName} and was immediately drawn to the opportunity based on my background in [relevant field] and your company's impressive work in [company achievement or project].

My experience includes:
• [Relevant achievement with metrics]
• [Relevant skill or qualification]
• [Relevant project or responsibility]

What particularly excites me about ${companyName} is [specific company initiative, value, or project]. I believe my skills in [key skill] and [key skill] would allow me to make meaningful contributions to your team.

I'd welcome the opportunity to discuss how my background aligns with your needs for this role. Would you be available for a 15-minute call next week?

Thank you for considering my application. I look forward to potentially working together.

Best regards,
[Your Name]
[Your Phone]
[Your LinkedIn]`;
}

// Prompt templates for different generation types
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
Create a cold email for a {jobTitle} role at {companyName} using a sequential thinking approach to maximize personalization and impact. Follow these guidelines:

1. **Length**: If the email exceeds 1200 characters, include a TL;DR summary at the top to keep it short and impactful.
2. **Personalization**: If possible, address the recipient by their first name and mention any mutual connections, shared background, or your genuine interest in the company's mission.
3. **Accomplishments**: Mention 1-2 key achievements that are directly relevant to the role, e.g., specific projects or results.
4. **Clear Ask**: Be direct about your request, such as, "I'd like to interview for the [specific role] at [Company]."

Job description:
{jobDescription}

The company size is {companySize}.
Role level: {roleLevel}
Requires visa sponsorship: {requiresVisaSponsorship}

Company Research Insights:
{companyResearch}

LinkedIn Profile Research:
{linkedinResearch}

User Profile Information:
{userProfile}

Use the user's actual profile to create a personalized email:
1. Include their real name, contact information and professional details
2. Reference their specific skills, experience and achievements relevant to the {roleLevel} role
3. Mention their current role and years of experience
4. Highlight relevant projects, technologies, or certifications
5. Use their actual educational background if relevant
6. Include proper email signature with their contact information

Role level considerations:
- Tailor the tone and approach to match {roleLevel} expectations
- For senior roles, emphasize leadership experience and strategic thinking
- For entry-level roles, focus on potential, education and enthusiasm
- For founding engineer roles, highlight startup experience and versatility

Visa sponsorship considerations:
{requiresVisaSponsorship} === "true" ? "- Address visa sponsorship professionally and positively
- Emphasize remote work capabilities and flexibility
- Highlight international experience as an asset
- Mention cross-cultural collaboration skills
- Position global perspective as valuable to the company" : ""}

Use the research insights to:
1. Reference specific funding rounds, growth milestones, or recent news
2. Show understanding of the company's industry and current trajectory
3. Align their actual value proposition with the company's growth stage and needs
4. Create subject lines that reference timely company developments
5. If LinkedIn profile research is available, subtly incorporate personal branding elements

Apply a step-by-step, sequential thinking process to:
- Break down the email into logical sections (subject, greeting, intro, achievements, ask, closing, signature, follow-up)
- Ensure each section is concise, relevant and personalized
- Check for clarity, impact and adherence to the above guidelines

Create a professional, personalized cold email that:
- Uses the candidate's real information (no placeholders)
- Demonstrates genuine knowledge of the company
- Highlights their most relevant qualifications for this specific role level
- Shows clear value proposition based on their actual background
- Addresses visa sponsorship considerations if applicable
- Includes proper professional email formatting
- Has compelling subject lines that stand out

Format the response as follows:

SUBJECT LINE OPTIONS:
1. [First subject line - reference company growth/funding with candidate's expertise]
2. [Second subject line - focus on candidate's specific value for the role level]
3. [Third subject line - industry/stage-specific approach with personal touch]

EMAIL BODY:
[Complete email text with natural integration of company insights and candidate's actual profile]

EMAIL SIGNATURE:
[Professional signature with candidate's actual contact information]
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