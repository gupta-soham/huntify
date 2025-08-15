// Profile research functionality for LinkedIn, Twitter and Y Combinator using Google Search grounding
export interface ProfileResearch {
    platform: 'linkedin' | 'twitter' | 'yc';
    name?: string;
    headline?: string;
    location?: string;
    company?: string;
    experience?: string;
    connections?: string;
    followers?: string;
    profileUrl?: string;
    recentActivity?: string[];
    professionalInsights: string[];
    messagingStrategy: string[];
    riskFactors: string[];
    roleType: 'hiring_manager' | 'decision_maker' | 'non_hiring_manager' | 'unknown';
    appropriateForReferral: boolean;
}

export type CompanySize = 'startup' | 'small' | 'medium' | 'large' | 'unknown';

/**
 * Classify role type based on profile information
 */
function classifyRoleType(headline?: string, professionalInsights: string[] = []): 'hiring_manager' | 'decision_maker' | 'non_hiring_manager' | 'unknown' {
    const content = (headline || '').toLowerCase() + ' ' + professionalInsights.join(' ').toLowerCase();

    // Decision makers (CEO, CTO, founders, VPs)
    const decisionMakerKeywords = ['ceo', 'cto', 'coo', 'founder', 'co-founder', 'president', 'vp', 'vice president', 'head of', 'director', 'chief'];
    if (decisionMakerKeywords.some(keyword => content.includes(keyword))) {
        return 'decision_maker';
    }

    // Hiring managers and recruiters
    const hiringManagerKeywords = ['recruiter', 'talent acquisition', 'hiring manager', 'hr manager', 'human resources', 'people operations', 'talent partner'];
    if (hiringManagerKeywords.some(keyword => content.includes(keyword))) {
        return 'hiring_manager';
    }

    // Non-hiring managers (engineers, designers, product managers, etc.)
    const nonHiringKeywords = ['engineer', 'developer', 'designer', 'product manager', 'analyst', 'consultant', 'specialist', 'coordinator', 'associate'];
    if (nonHiringKeywords.some(keyword => content.includes(keyword))) {
        return 'non_hiring_manager';
    }

    return 'unknown';
}

/**
 * Determine if referral request is appropriate based on role and company size
 */
function shouldAskForReferral(roleType: string, companySize: CompanySize): boolean {
    // Never ask decision makers or hiring managers for referrals
    if (roleType === 'decision_maker' || roleType === 'hiring_manager') {
        return false;
    }

    // Startups are too small/informal for referrals - go direct
    if (companySize === 'startup') {
        return false;
    }

    // Medium and large companies benefit from referrals
    if (roleType === 'non_hiring_manager' && (companySize === 'medium' || companySize === 'large')) {
        return true;
    }

    return false;
}

/**
 * Research LinkedIn profile using Google Search grounding
 */
async function researchLinkedInProfile(
    research: ProfileResearch,
    profileUrl?: string,
    username?: string,
    companySize: CompanySize = 'unknown'
): Promise<ProfileResearch> {
    if (!username && !profileUrl) {
        throw new Error('Username or profile URL required for LinkedIn research');
    }

    console.log(`🔍 Starting LinkedIn profile research for: ${username || profileUrl}`);

    // Store the profile URL for reference
    if (profileUrl) {
        research.profileUrl = profileUrl;
    }

    const { searchWeb } = await import('./web-search');

    try {
        // Query 1: Get basic profile information (name, title, company)
        const profileQuery = `"${username}" LinkedIn profile name title company current role`;
        console.log(`🔍 Searching for profile details: ${profileQuery}`);

        const profileResults = await searchWeb(profileQuery);
        if (profileResults && profileResults.trim()) {
            console.log(`✅ Profile search successful: ${profileResults.substring(0, 200)}...`);

            // Extract name from search results
            const nameMatch = profileResults.match(/([A-Z][a-z]+ [A-Z][a-z]+(?:\s[A-Z][a-z]+)?)/);
            if (nameMatch && !nameMatch[0].includes('LinkedIn') && !nameMatch[0].includes('Profile')) {
                research.name = nameMatch[0];
                console.log(`👤 Name extracted: ${research.name}`);
            }

            // Extract job title/headline - look for common title patterns
            const titlePatterns = [
                /(?:Senior|Lead|Principal|Staff|Director|VP|Head of|Chief)\s+[A-Za-z\s]+(?:Engineer|Manager|Developer|Designer|Analyst|Specialist)/gi,
                /(?:Software|Frontend|Backend|Full Stack|Data|Product|Marketing|Sales)\s+(?:Engineer|Manager|Developer|Designer|Analyst|Lead)/gi,
                /(?:Founder|Co-Founder|CEO|CTO|COO|CFO|VP)/gi,
                /(?:Hiring Manager|Talent Acquisition|Recruiter|HR)/gi
            ];

            for (const pattern of titlePatterns) {
                const titleMatch = profileResults.match(pattern);
                if (titleMatch && titleMatch[0]) {
                    research.headline = titleMatch[0];
                    console.log(`💼 Job title extracted: ${research.headline}`);
                    break;
                }
            }

            // Extract company information - look for "at Company" patterns
            const companyMatch = profileResults.match(/(?:at|@)\s+([A-Z][a-zA-Z\s&.]+?)(?:\s|,|\.|$)/);
            if (companyMatch && companyMatch[1] && companyMatch[1].length < 50) {
                research.company = companyMatch[1].trim();
                console.log(`🏢 Company extracted: ${research.company}`);
            }

            // Extract experience information
            const experiencePatterns = [
                /(\d+)\+?\s*years?\s*(?:of\s*)?experience/gi,
                /(\d+)\+?\s*years?\s*(?:at|with)/gi,
                /experienced?\s*(?:in|with)/gi
            ];

            for (const pattern of experiencePatterns) {
                const expMatch = profileResults.match(pattern);
                if (expMatch && expMatch[0]) {
                    research.experience = expMatch[0];
                    console.log(`📅 Experience extracted: ${research.experience}`);
                    break;
                }
            }
        }

        // Query 2: Get professional background and role-specific information
        const roleQuery = `"${username}" LinkedIn professional background role responsibilities hiring recruiting`;
        console.log(`🔍 Searching for role information: ${roleQuery}`);

        const roleResults = await searchWeb(roleQuery);
        if (roleResults && roleResults.trim()) {
            console.log(`✅ Role search successful: ${roleResults.substring(0, 200)}...`);
            const content = roleResults.toLowerCase();

            // Extract professional insights using Google Search results
            if (content.includes('talent acquisition') || content.includes('recruiter')) {
                research.professionalInsights.push('Experienced talent acquisition professional');
                research.messagingStrategy.push('Use professional language and highlight relevant experience');
                console.log(`👔 Talent acquisition role detected`);
            }

            if (content.includes('hiring manager') || content.includes('hr')) {
                research.professionalInsights.push('HR/Hiring manager role');
                research.messagingStrategy.push('Focus on cultural fit and team dynamics');
                console.log(`👥 HR/Hiring manager role detected`);
            }

            if (content.includes('senior') || content.includes('lead') || content.includes('director')) {
                research.professionalInsights.push('Senior-level professional');
                research.messagingStrategy.push('Be concise and respect their time - senior professionals prefer brief, direct messages');
                console.log(`⭐ Senior-level professional detected`);
            }

            if (content.includes('engineer') || content.includes('developer') || content.includes('technical')) {
                research.professionalInsights.push('Technical background - values technical depth');
                research.messagingStrategy.push('Mention specific technologies and technical achievements');
                console.log(`💻 Technical role detected`);
            }

            if (content.includes('founder') || content.includes('ceo') || content.includes('cto')) {
                research.professionalInsights.push('Leadership/Executive role - decision maker');
                research.messagingStrategy.push('Focus on business impact and strategic value');
                console.log(`👑 Executive/Leadership role detected`);
            }

            // Extract company information if not already found
            if (!research.company) {
                const companies = ['google', 'microsoft', 'amazon', 'meta', 'apple', 'netflix', 'uber', 'airbnb', 'stripe', 'shopify', 'salesforce'];
                for (const company of companies) {
                    if (content.includes(company)) {
                        research.company = company.charAt(0).toUpperCase() + company.slice(1);
                        research.professionalInsights.push(`Works at ${research.company} - high-volume recruiting environment`);
                        research.messagingStrategy.push('Stand out with specific achievements and quantified results');
                        console.log(`🏢 Big tech company detected: ${research.company}`);
                        break;
                    }
                }

                // Years of experience indicators (if not already extracted)
                if (!research.experience && (content.includes('5+ years') || content.includes('experienced'))) {
                    research.experience = '5+ years';
                    research.messagingStrategy.push('They value proven track records - mention specific accomplishments');
                    console.log(`📅 Experienced professional (5+ years) detected`);
                }
            }
        }

        // Add summary of extracted information
        if (research.name || research.headline || research.company || research.experience) {
            console.log(`📋 Profile extraction summary:`, {
                name: research.name || 'Not found',
                headline: research.headline || 'Not found',
                company: research.company || 'Not found',
                experience: research.experience || 'Not found'
            });
        }

    } catch (error) {
        console.error(`❌ LinkedIn research failed:`, error);
        // Don't throw error, continue with fallback insights
        research.professionalInsights.push('LinkedIn profile research unavailable - using general approach');
    }

    // Classify role type and determine referral appropriateness
    research.roleType = classifyRoleType(research.headline, research.professionalInsights);
    research.appropriateForReferral = shouldAskForReferral(research.roleType, companySize);

    // Company size and role-specific messaging strategies
    if (companySize === 'startup') {
        research.messagingStrategy.push('Use friendly, direct tone - startup culture is informal');
        research.messagingStrategy.push('Emphasize versatility and ability to wear multiple hats');
        research.messagingStrategy.push('Show enthusiasm for the company mission and growth stage');
        if (research.roleType === 'decision_maker') {
            research.messagingStrategy.push('Address directly as decision maker - no referral needed');
        }
    } else if (companySize === 'large') {
        research.messagingStrategy.push('Use formal, respectful tone - corporate environment');
        research.messagingStrategy.push('Emphasize specific qualifications and proven track record');
        research.messagingStrategy.push('Reference company values and recent initiatives');
        if (research.appropriateForReferral) {
            research.messagingStrategy.push('Ask for referral to hiring manager - they can make introductions');
        }
    } else {
        research.messagingStrategy.push('Use professional but approachable tone');
        if (research.appropriateForReferral) {
            research.messagingStrategy.push('Consider asking for referral if appropriate');
        }
    }

    // Role-specific strategies
    if (research.roleType === 'hiring_manager') {
        research.messagingStrategy.push('They ARE the hiring decision maker - ask for consideration, not referral');
        research.messagingStrategy.push('Focus on how you meet job requirements');
    } else if (research.roleType === 'decision_maker') {
        research.messagingStrategy.push('They make hiring decisions - be direct about your interest');
        research.messagingStrategy.push('Emphasize business impact and value you can bring');
    } else if (research.roleType === 'non_hiring_manager') {
        research.messagingStrategy.push('They can provide insights about team culture and role');
        if (research.appropriateForReferral) {
            research.messagingStrategy.push('Appropriate to ask for referral to hiring team');
        }
    }

    // LinkedIn-specific messaging strategies
    research.messagingStrategy.push('Reference mutual connections if available');
    research.messagingStrategy.push('Mention specific job posting or company initiative');
    research.messagingStrategy.push('Keep message under 300 characters for mobile viewing');

    // Call-to-action based on role and referral appropriateness
    if (research.appropriateForReferral) {
        research.messagingStrategy.push('Call-to-action: Ask for referral to hiring manager');
    } else if (research.roleType === 'hiring_manager') {
        research.messagingStrategy.push('Call-to-action: Request opportunity to discuss qualifications');
    } else if (research.roleType === 'decision_maker') {
        research.messagingStrategy.push('Call-to-action: Request brief conversation about the role');
    } else {
        research.messagingStrategy.push('Call-to-action: Ask about the role and team');
    }

    return research;
}

/**
 * Research Twitter profile using Google Search grounding
 */
async function researchTwitterProfile(
    research: ProfileResearch,
    profileUrl?: string,
    username?: string,
    companySize: CompanySize = 'unknown'
): Promise<ProfileResearch> {
    if (!username && !profileUrl) {
        throw new Error('Username or profile URL required for Twitter research');
    }

    console.log(`🔍 Starting Twitter profile research for: ${username || profileUrl}`);

    // Store the profile URL for reference
    if (profileUrl) {
        research.profileUrl = profileUrl;
    }

    const { searchWeb } = await import('./web-search');

    try {
        // Query 1: Get basic profile information (name, bio, role)
        const profileQuery = `"${username}" Twitter profile bio name role company`;
        console.log(`🔍 Searching for Twitter profile details: ${profileQuery}`);

        const profileResults = await searchWeb(profileQuery);
        if (profileResults && profileResults.trim()) {
            console.log(`✅ Twitter profile search successful: ${profileResults.substring(0, 200)}...`);

            // Extract name from search results
            const nameMatch = profileResults.match(/([A-Z][a-z]+ [A-Z][a-z]+(?:\s[A-Z][a-z]+)?)/);
            if (nameMatch && !nameMatch[0].includes('Twitter') && !nameMatch[0].includes('Profile')) {
                research.name = nameMatch[0];
                console.log(`👤 Name extracted: ${research.name}`);
            }

            // Extract bio/headline information
            const bioPatterns = [
                /(?:Senior|Lead|Principal|Staff|Director|VP|Head of|Chief)\s+[A-Za-z\s]+(?:Engineer|Manager|Developer|Designer|Analyst|Specialist)/gi,
                /(?:Software|Frontend|Backend|Full Stack|Data|Product|Marketing|Sales)\s+(?:Engineer|Manager|Developer|Designer|Analyst|Lead)/gi,
                /(?:Founder|Co-Founder|CEO|CTO|COO|CFO|VP)/gi,
                /(?:Hiring Manager|Talent Acquisition|Recruiter|HR)/gi
            ];

            for (const pattern of bioPatterns) {
                const bioMatch = profileResults.match(pattern);
                if (bioMatch && bioMatch[0]) {
                    research.headline = bioMatch[0];
                    console.log(`💼 Bio/role extracted: ${research.headline}`);
                    break;
                }
            }

            // Extract company information - look for "at Company" patterns
            const companyMatch = profileResults.match(/(?:at|@)\s+([A-Z][a-zA-Z\s&.]+?)(?:\s|,|\.|$)/);
            if (companyMatch && companyMatch[1] && companyMatch[1].length < 50) {
                research.company = companyMatch[1].trim();
                console.log(`🏢 Company extracted: ${research.company}`);
            }
        }

        // Query 2: Get professional activity and role information
        const activityQuery = `"${username}" Twitter recruiter hiring professional activity`;
        console.log(`🔍 Searching for Twitter activity: ${activityQuery}`);

        const activityResults = await searchWeb(activityQuery);
        if (activityResults && activityResults.trim()) {
            console.log(`✅ Twitter activity search successful: ${activityResults.substring(0, 200)}...`);
            const content = activityResults.toLowerCase();

            // Focus on bio and professional indicators
            if (content.includes('recruiter') || content.includes('talent')) {
                research.professionalInsights.push('Professional recruiter active on Twitter');
                research.messagingStrategy.push('Keep message professional despite casual platform');
            }

            if (content.includes('dm open') || content.includes('dms open')) {
                research.professionalInsights.push('Open to direct messages');
                research.messagingStrategy.push('They welcome DMs - safe to reach out directly');
            } else {
                research.riskFactors.push('DM preferences unclear - approach cautiously');
            }

            // Check for professional activity patterns
            if (content.includes('hiring') || content.includes('job')) {
                research.professionalInsights.push('Actively posts about hiring');
                research.messagingStrategy.push('Reference their recent hiring posts if relevant');
            }

            if (content.includes('engineer') || content.includes('developer') || content.includes('technical')) {
                research.professionalInsights.push('Technical background - active in tech Twitter');
                research.messagingStrategy.push('Mention technical skills and projects');
            }

            if (content.includes('founder') || content.includes('startup')) {
                research.professionalInsights.push('Startup/founder background');
                research.messagingStrategy.push('Emphasize entrepreneurial spirit and adaptability');
            }

            // Warning signs to avoid
            if (content.includes('personal account') || content.includes('views my own')) {
                research.riskFactors.push('Personal account - may not be appropriate for job outreach');
            }
        }

        // Add summary of extracted information
        if (research.name || research.headline || research.company) {
            console.log(`📋 Twitter profile extraction summary:`, {
                name: research.name || 'Not found',
                headline: research.headline || 'Not found',
                company: research.company || 'Not found'
            });
        }

    } catch (error) {
        console.error(`❌ Twitter research failed:`, error);
        // Don't throw error, continue with fallback insights
        research.professionalInsights.push('Twitter profile research unavailable - using general approach');
    }

    // Classify role type and determine referral appropriateness
    research.roleType = classifyRoleType(research.headline, research.professionalInsights);
    research.appropriateForReferral = shouldAskForReferral(research.roleType, companySize);

    // Twitter-specific messaging strategies
    research.messagingStrategy.push('Keep message under 280 characters');
    research.messagingStrategy.push('Be more casual but still professional');
    research.messagingStrategy.push('Consider public reply first, then DM if they engage');
    research.messagingStrategy.push('Avoid during weekends - lower professional engagement');

    // Company size considerations for Twitter
    if (companySize === 'startup') {
        research.messagingStrategy.push('Startups on Twitter are often more casual - friendly tone works');
        research.riskFactors.push('Twitter less common for startup recruiting - consider LinkedIn');
    } else if (companySize === 'large') {
        research.messagingStrategy.push('Large companies rarely recruit via Twitter - high risk approach');
        research.riskFactors.push('Corporate recruiters may not be active on Twitter professionally');
    }

    // Role-specific Twitter strategies
    if (research.roleType === 'decision_maker' && companySize === 'startup') {
        research.messagingStrategy.push('Startup founders/CTOs may be active on Twitter - worth trying');
    } else if (research.roleType === 'hiring_manager') {
        research.riskFactors.push('Recruiters on Twitter may mix personal/professional - approach carefully');
    }

    // Twitter risk factors
    research.riskFactors.push('Platform mixing personal/professional content');
    research.riskFactors.push('Lower response rates than LinkedIn for job inquiries');
    research.riskFactors.push('Messages may be seen as spam if not carefully crafted');

    // Referral guidance for Twitter (generally not recommended)
    if (research.appropriateForReferral) {
        research.riskFactors.push('Referral requests on Twitter are unusual - consider LinkedIn instead');
    }

    return research;
}

/**
 * Research a recruiter's profile for optimized messaging using Google Search grounding
 */
export async function researchRecruiterProfile(
    platform: 'linkedin' | 'twitter' | 'yc',
    profileUrl?: string,
    username?: string,
    companySize: CompanySize = 'unknown'
): Promise<ProfileResearch> {
    const research: ProfileResearch = {
        platform: platform as 'linkedin' | 'twitter', // Keep original type for compatibility
        professionalInsights: [],
        messagingStrategy: [],
        riskFactors: [],
        roleType: 'unknown',
        appropriateForReferral: false
    };

    if (profileUrl) {
        console.log(`🔍 Starting profile research for ${platform}: ${profileUrl}`);
    } else if (username) {
        console.log(`🔍 Starting profile research for ${platform} username: ${username}`);
    } else if (platform === 'yc') {
        console.log(`🔍 Starting Y Combinator platform research`);
    }

    if (platform === 'linkedin') {
        return await researchLinkedInProfile(research, profileUrl, username, companySize);
    } else if (platform === 'twitter') {
        return await researchTwitterProfile(research, profileUrl, username, companySize);
    } else if (platform === 'yc') {
        return await researchYCombinatorProfile(research, companySize);
    } else {
        throw new Error(`Unsupported platform: ${platform}`);
    }
}

/**
 * Research Y Combinator platform for messaging strategies
 */
async function researchYCombinatorProfile(
    research: ProfileResearch,
    companySize: CompanySize
): Promise<ProfileResearch> {
    try {
        console.log(`🔍 Starting Y Combinator platform research`);

        // Y Combinator specific research using web search
        const query = `Y Combinator startup application messaging best practices hiring`;
        const { searchWeb } = await import('./web-search');
        const searchResults = await searchWeb(query);

        if (searchResults && searchResults.trim()) {
            console.log(`✅ Y Combinator research successful: ${searchResults.substring(0, 200)}...`);

            // Extract insights from search results
            const content = searchResults.toLowerCase();

            // Y Combinator specific insights
            research.professionalInsights.push('Y Combinator values direct, concise communication');
            research.professionalInsights.push('Focus on technical skills and problem-solving ability');
            research.professionalInsights.push('Emphasize startup experience and adaptability');
            research.professionalInsights.push('Show understanding of fast-paced startup environment');

            // Look for specific YC-related insights in search results
            if (content.includes('demo day') || content.includes('batch')) {
                research.professionalInsights.push('Company may be part of YC batch - mention YC connection');
            }

            if (content.includes('founder') || content.includes('ceo')) {
                research.professionalInsights.push('YC founders appreciate direct founder-to-candidate communication');
                research.roleType = 'decision_maker';
            }

            if (content.includes('technical') || content.includes('engineering')) {
                research.professionalInsights.push('Technical depth is highly valued in YC companies');
            }

        } else {
            console.log(`❌ No Y Combinator research results`);
        }
    } catch (error) {
        console.error(`❌ Y Combinator research failed:`, error);
    }

    // Y Combinator specific messaging strategies
    research.messagingStrategy.push('Keep message under 200 words - YC founders value brevity');
    research.messagingStrategy.push('Lead with your most impressive technical achievement');
    research.messagingStrategy.push('Mention specific technologies from the job description');
    research.messagingStrategy.push('Show enthusiasm for startup culture and rapid growth');
    research.messagingStrategy.push('Reference YC values: building something people want');

    // Company size considerations for YC
    if (companySize === 'startup') {
        research.messagingStrategy.push('Perfect fit - emphasize startup experience and adaptability');
        research.messagingStrategy.push('Mention ability to wear multiple hats and work independently');
    }

    // YC companies typically have decision makers accessible
    if (research.roleType === 'unknown') {
        research.roleType = 'decision_maker'; // Most YC contacts are founders/decision makers
    }
    research.appropriateForReferral = shouldAskForReferral(research.roleType, companySize);

    // YC-specific risk factors
    research.riskFactors.push('YC companies move fast - delayed responses may hurt chances');
    research.riskFactors.push('High competition - many candidates apply to YC companies');
    research.riskFactors.push('Technical bar is typically high - ensure skills match requirements');

    return research;
}

/**
 * Generate optimized message based on profile research
 */
export function generateOptimizedMessage(
    research: ProfileResearch,
    jobTitle: string,
    companyName: string,
    companySize: CompanySize,
    candidateName: string = '[Your Name]'
): string {
    if (research.platform === 'linkedin') {
        return generateLinkedInMessage(research, jobTitle, companyName, companySize, candidateName);
    } else {
        return generateTwitterMessage(research, jobTitle, companyName, companySize, candidateName);
    }
}

function generateLinkedInMessage(
    research: ProfileResearch,
    jobTitle: string,
    companyName: string,
    companySize: CompanySize,
    candidateName: string
): string {
    let message = `Hi ${research.name || '[Name]'},\n\n`;

    // Opening based on company size and role
    if (companySize === 'startup') {
        if (research.roleType === 'decision_maker') {
            message += `I'm excited about ${companyName}'s mission and would love to discuss the ${jobTitle} role.\n\n`;
        } else {
            message += `I came across ${companyName} and am really interested in the ${jobTitle} position.\n\n`;
        }
    } else {
        if (research.roleType === 'hiring_manager') {
            message += `I'm writing regarding the ${jobTitle} position at ${companyName}.\n\n`;
        } else {
            message += `I noticed the ${jobTitle} opening at ${companyName} and would appreciate your insights.\n\n`;
        }
    }

    // Value proposition based on company size
    if (companySize === 'startup') {
        message += `My experience in [relevant skill] and passion for early-stage growth could be valuable as ${companyName} scales.\n\n`;
    } else if (companySize === 'large') {
        message += `With my proven track record in [relevant area] and [specific achievement], I believe I could contribute meaningfully to your team.\n\n`;
    } else {
        message += `My background in [relevant skill] aligns well with what you're looking for.\n\n`;
    }

    // Call-to-action based on role and referral appropriateness
    if (research.appropriateForReferral) {
        message += `Would you be willing to refer me to the hiring manager for this role?\n\n`;
    } else if (research.roleType === 'hiring_manager') {
        message += `Would you be open to discussing my qualifications for this position?\n\n`;
    } else if (research.roleType === 'decision_maker') {
        message += `Would you be available for a brief conversation about this opportunity?\n\n`;
    } else {
        message += `Would you be open to sharing insights about the role and team?\n\n`;
    }

    // Closing based on company culture
    if (companySize === 'startup') {
        message += `Thanks for your time!\n${candidateName}`;
    } else {
        message += `Best regards,\n${candidateName}`;
    }

    return message;
}

function generateTwitterMessage(
    research: ProfileResearch,
    jobTitle: string,
    companyName: string,
    companySize: CompanySize,
    candidateName: string
): string {
    const isDMOpen = research.professionalInsights.some(insight =>
        insight.includes('Open to direct messages')
    );

    let message = `Hi! `;

    if (isDMOpen) {
        message += `Saw you're open to DMs. `;
    }

    // Startup-friendly approach
    if (companySize === 'startup' && research.roleType === 'decision_maker') {
        message += `Love what ${companyName} is building! `;
        message += `Interested in the ${jobTitle} role. `;
        message += `My [relevant skill] experience could help you scale. `;
    } else {
        message += `Interested in the ${jobTitle} role at ${companyName}. `;
        message += `My background in [relevant skill] could be a great fit. `;
    }

    // Call-to-action (no referrals on Twitter)
    if (research.roleType === 'decision_maker') {
        message += `Would love to chat! `;
    } else {
        message += `Any insights about the role? `;
    }

    if (research.riskFactors.length > 0) {
        message += `Thanks!`;
    } else {
        message += `DM open!`;
    }

    return message;
}

/**
 * Validate if profile research should be performed
 */
export function shouldResearchProfile(platform: string, profileUrl?: string, username?: string): boolean {
    if (platform !== 'linkedin' && platform !== 'twitter' && platform !== 'yc') {
        return false;
    }

    // For Y Combinator, we can research even without a specific profile URL
    if (platform === 'yc') {
        return true;
    }

    // For LinkedIn and Twitter, only research if we have some identifier
    return !!(profileUrl || username);
}

/**
 * Extract username from profile URL
 */
export function extractUsernameFromUrl(url: string, platform: 'linkedin' | 'twitter'): string | null {
    try {
        const urlObj = new URL(url);

        if (platform === 'linkedin') {
            // LinkedIn URLs: https://linkedin.com/in/username
            const match = urlObj.pathname.match(/\/in\/([^\/]+)/);
            return match ? match[1] : null;
        } else {
            // Twitter URLs: https://twitter.com/username or https://x.com/username
            const match = urlObj.pathname.match(/\/([^\/]+)$/);
            return match ? match[1] : null;
        }
    } catch {
        return null;
    }
}