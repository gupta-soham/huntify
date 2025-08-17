import { NextRequest, NextResponse } from "next/server";
import * as cheerio from 'cheerio';

// Simple in-memory rate limiter for profile research endpoint
class ProfileResearchRateLimiter {
    private requests: Map<string, number[]> = new Map();
    private readonly maxRequestsPerMinute = 50;
    private readonly windowMs = 60 * 1000; // 1 minute

    canMakeRequest(ip: string): boolean {
        const now = Date.now();
        const requests = this.requests.get(ip) || [];

        // Remove requests older than the window
        const validRequests = requests.filter(time => now - time < this.windowMs);

        // Update the requests array
        this.requests.set(ip, validRequests);

        // Check if we're under the limit
        return validRequests.length < this.maxRequestsPerMinute;
    }

    recordRequest(ip: string): void {
        const now = Date.now();
        const requests = this.requests.get(ip) || [];
        requests.push(now);
        this.requests.set(ip, requests);
    }

    getTimeUntilReset(ip: string): number {
        const requests = this.requests.get(ip) || [];
        if (requests.length === 0) return 0;

        const oldestRequest = Math.min(...requests);
        const timeUntilReset = this.windowMs - (Date.now() - oldestRequest);
        return Math.max(0, timeUntilReset);
    }

    // Clean up old entries periodically
    cleanup(): void {
        const now = Date.now();
        const entries = Array.from(this.requests.entries());
        for (const [ip, requests] of entries) {
            const validRequests = requests.filter(time => now - time < this.windowMs);
            if (validRequests.length === 0) {
                this.requests.delete(ip);
            } else {
                this.requests.set(ip, validRequests);
            }
        }
    }
}

const rateLimiter = new ProfileResearchRateLimiter();

// Simple in-memory cache for profile data
class ProfileCache {
    private cache: Map<string, { data: any; timestamp: number }> = new Map();
    private readonly cacheTimeMs = 5 * 60 * 1000; // 5 minutes

    get(url: string): any | null {
        const cached = this.cache.get(url);
        if (cached && Date.now() - cached.timestamp < this.cacheTimeMs) {
            return cached.data;
        }
        return null;
    }

    set(url: string, data: any): void {
        this.cache.set(url, { data, timestamp: Date.now() });
    }

    cleanup(): void {
        const now = Date.now();
        for (const [url, cached] of this.cache.entries()) {
            if (now - cached.timestamp >= this.cacheTimeMs) {
                this.cache.delete(url);
            }
        }
    }
}

const profileCache = new ProfileCache();

// Cleanup old entries every 5 minutes
setInterval(() => {
    rateLimiter.cleanup();
    profileCache.cleanup();
}, 5 * 60 * 1000);

export async function GET(req: NextRequest) {
    try {
        // Get client IP for rate limiting
        const clientIP = req.headers.get('x-forwarded-for') ||
            req.headers.get('x-real-ip') ||
            req.headers.get('cf-connecting-ip') ||
            'unknown';

        // Check rate limit
        if (!rateLimiter.canMakeRequest(clientIP)) {
            const timeUntilReset = rateLimiter.getTimeUntilReset(clientIP);
            return NextResponse.json({
                error: "Rate limit exceeded",
                message: `Too many profile research requests. Try again in ${Math.ceil(timeUntilReset / 1000)} seconds.`,
                retryAfter: Math.ceil(timeUntilReset / 1000)
            }, {
                status: 429,
                headers: {
                    'Retry-After': Math.ceil(timeUntilReset / 1000).toString(),
                    'X-RateLimit-Limit': '50',
                    'X-RateLimit-Remaining': '0',
                    'X-RateLimit-Reset': new Date(Date.now() + timeUntilReset).toISOString()
                }
            });
        }

        // Record the request
        rateLimiter.recordRequest(clientIP);

        const { searchParams } = new URL(req.url);
        const profileUrl = searchParams.get('url');
        const platform = searchParams.get('platform');

        if (!profileUrl || !platform) {
            return NextResponse.json({
                error: "Both 'url' and 'platform' parameters are required"
            }, { status: 400 });
        }

        if (!['linkedin', 'twitter', 'x'].includes(platform.toLowerCase())) {
            return NextResponse.json({
                error: "Platform must be 'linkedin', 'twitter', or 'x'"
            }, { status: 400 });
        }

        // Check cache first
        const cachedData = profileCache.get(profileUrl);
        if (cachedData) {
            return NextResponse.json({
                success: true,
                platform: platform.toLowerCase(),
                profileUrl,
                data: cachedData,
                timestamp: new Date().toISOString(),
                cached: true,
                extractionMethod: cachedData.fallbackReason ? 'fallback' : 'scraping'
            }, {
                headers: {
                    'Cache-Control': 'public, max-age=300',
                    'X-Cache': 'HIT',
                    'X-RateLimit-Limit': '50',
                    'X-RateLimit-Remaining': (50 - (rateLimiter as any).requests.get(clientIP)?.length || 0).toString()
                }
            });
        }

        let profileData: any = {};

        try {
            // Try to use enhanced ProfileAnalyzer first
            if (platform.toLowerCase() === 'linkedin') {
                try {
                    const { ProfileAnalyzer } = await import('../../../lib/profile-analyzer');
                    const username = profileUrl.match(/linkedin\.com\/in\/([^\/\?]+)/)?.[1];

                    if (username) {
                        console.log(`🚀 Using enhanced ProfileAnalyzer for LinkedIn research`);
                        const enhancedData = await ProfileAnalyzer.analyzeLinkedInProfile(profileUrl, username, 'unknown');

                        // Convert ProfileResearch to API format
                        profileData = {
                            name: enhancedData.name,
                            headline: enhancedData.headline,
                            location: enhancedData.location,
                            company: enhancedData.company,
                            experience: enhancedData.experience,
                            connections: enhancedData.connections,
                            about: null,
                            skills: [],
                            education: null,
                            profileInsights: enhancedData.professionalInsights,
                            messagingStrategy: enhancedData.messagingStrategy,
                            riskFactors: enhancedData.riskFactors,
                            roleType: enhancedData.roleType,
                            appropriateForReferral: enhancedData.appropriateForReferral,
                            enhancedAnalysis: true
                        };

                        console.log(`✅ Enhanced analysis completed with ${profileData.profileInsights.length} insights`);
                    } else {
                        throw new Error('Could not extract username from LinkedIn URL');
                    }
                } catch (enhancedError) {
                    console.warn(`⚠️ Enhanced analysis failed, falling back to direct scraping:`, enhancedError);

                    // Check if it's a JSON parsing error from the AI API
                    if (enhancedError instanceof Error && enhancedError.message.includes('Unexpected token')) {
                        console.error('🚨 JSON parsing error detected - likely HTML response from AI API');
                    }

                    throw enhancedError; // Fall through to direct scraping
                }
            } else {
                // For non-LinkedIn platforms, attempt direct scraping
                const response = await fetch(profileUrl, {
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
                        'Accept-Language': 'en-US,en;q=0.5',
                        'Accept-Encoding': 'gzip, deflate, br',
                        'Connection': 'keep-alive',
                        'Upgrade-Insecure-Requests': '1',
                    },
                    // Add timeout to prevent hanging
                    signal: AbortSignal.timeout(10000)
                });

                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                }

                const html = await response.text();
                const $ = cheerio.load(html);

                if (platform.toLowerCase() === 'twitter' || platform.toLowerCase() === 'x') {
                    profileData = extractTwitterProfile($, profileUrl);
                }
            }

        } catch (fetchError) {
            console.warn(`Failed to fetch profile from ${profileUrl}:`, fetchError);

            // Determine the type of error for better fallback strategy
            let errorType = 'unknown';
            if (fetchError instanceof Error) {
                if (fetchError.message.includes('403') || fetchError.message.includes('401')) {
                    errorType = 'access_denied';
                } else if (fetchError.message.includes('404')) {
                    errorType = 'not_found';
                } else if (fetchError.message.includes('timeout') || fetchError.name === 'AbortError') {
                    errorType = 'timeout';
                } else if (fetchError.message.includes('429')) {
                    errorType = 'rate_limited';
                }
            }

            // Generate intelligent fallback based on URL analysis and error type
            profileData = generateProfileFallback(profileUrl, platform, errorType);
        }

        // Cache the result (both successful extractions and fallbacks)
        profileCache.set(profileUrl, profileData);

        return NextResponse.json({
            success: true,
            platform: platform.toLowerCase(),
            profileUrl,
            data: profileData,
            timestamp: new Date().toISOString(),
            cached: false,
            extractionMethod: profileData.fallbackReason ? 'fallback' : 'scraping'
        }, {
            headers: {
                'Cache-Control': 'public, max-age=300', // Cache for 5 minutes
                'X-RateLimit-Limit': '50',
                'X-RateLimit-Remaining': (50 - (rateLimiter as any).requests.get(clientIP)?.length || 0).toString()
            }
        });

    } catch (error) {
        console.error('Profile research error:', error);
        return NextResponse.json({
            error: "Profile research failed",
            details: error instanceof Error ? error.message : "Unknown error"
        }, { status: 500 });
    }
}

function extractLinkedInProfile($: cheerio.CheerioAPI, profileUrl: string) {
    const profile: any = {
        name: null,
        headline: null,
        location: null,
        company: null,
        experience: null,
        connections: null,
        about: null,
        skills: [],
        education: null,
        profileInsights: [],
        messagingStrategy: []
    };

    try {
        // Enhanced name extraction with more current LinkedIn selectors
        const nameSelectors = [
            'h1.text-heading-xlarge',
            'h1[data-anonymize="person-name"]',
            '.pv-text-details__left-panel h1',
            '.ph5 h1',
            'h1.break-words',
            '.pv-top-card .pv-top-card__name',
            '.pv-top-card--list .pv-top-card__name',
            'h1.top-card-layout__title',
            '.artdeco-entity-lockup__title h1',
            '.pv-text-details__left-panel .text-heading-xlarge',
            'h1.inline.t-24.v-align-middle.break-words',
            '.pv-top-card-profile-picture__container + div h1',
            // Additional selectors for 2024+ LinkedIn structure
            '[data-generated-suggestion-target="urn:li:fsd_profile"] h1',
            '.pv-text-details__left-panel .text-heading-xlarge',
            '.core-section-container__content h1'
        ];

        for (const selector of nameSelectors) {
            const nameEl = $(selector).first();
            if (nameEl.length && nameEl.text().trim()) {
                const nameText = nameEl.text().trim();
                // Filter out common non-name text
                if (!nameText.includes('LinkedIn') && !nameText.includes('Profile') && nameText.length > 1) {
                    profile.name = nameText;
                    console.log(`👤 Name extracted: ${profile.name}`);
                    break;
                }
            }
        }

        // Enhanced headline extraction with more current selectors
        const headlineSelectors = [
            '.text-body-medium.break-words',
            '.pv-text-details__left-panel .text-body-medium',
            '[data-anonymize="headline"]',
            '.ph5 .text-body-medium',
            '.pv-top-card .pv-top-card__headline',
            '.top-card-layout__headline',
            '.artdeco-entity-lockup__subtitle',
            '.pv-shared-text-with-see-more .visually-hidden',
            '.text-body-medium.t-black',
            '.pv-text-details__left-panel .text-body-medium.break-words',
            // Additional selectors for current LinkedIn structure
            '.pv-text-details__left-panel .text-body-medium.t-black',
            '.pv-top-card__headline .pv-shared-text-with-see-more',
            '.core-section-container__content .text-body-medium'
        ];

        for (const selector of headlineSelectors) {
            const headlineEl = $(selector).first();
            if (headlineEl.length && headlineEl.text().trim()) {
                const headlineText = headlineEl.text().trim();
                // Filter out location text and other non-headline content
                if (!headlineText.match(/^\d+\s*(connection|follower)/i) &&
                    !headlineText.includes('LinkedIn Member') &&
                    headlineText.length > 3) {
                    profile.headline = headlineText;
                    console.log(`💼 Headline extracted: ${profile.headline}`);
                    break;
                }
            }
        }

        // Try to extract location
        const locationSelectors = [
            '.text-body-small.inline.t-black--light.break-words',
            '.pv-text-details__left-panel .text-body-small',
            '[data-anonymize="location"]'
        ];

        for (const selector of locationSelectors) {
            const locationEl = $(selector).first();
            if (locationEl.length && locationEl.text().trim()) {
                profile.location = locationEl.text().trim();
                break;
            }
        }

        // Try to extract connection count
        const connectionSelectors = [
            'span.t-bold',
            '.pv-top-card--list-bullet li span',
            'button[aria-label*="connection"]'
        ];

        for (const selector of connectionSelectors) {
            $(selector).each((_, el) => {
                const text = $(el).text().trim();
                if (text.includes('connection') || /\d+\+?\s*connection/i.test(text)) {
                    const match = text.match(/(\d+[\+,\d]*)/);
                    if (match) {
                        profile.connections = match[1];
                        return false; // Break out of each loop
                    }
                }
            });
            if (profile.connections) break;
        }

        // Try to extract about section
        const aboutSelectors = [
            '#about ~ * .pv-shared-text-with-see-more',
            '.pv-about-section .pv-about__summary-text',
            '[data-section="summary"] .pv-shared-text-with-see-more'
        ];

        for (const selector of aboutSelectors) {
            const aboutEl = $(selector).first();
            if (aboutEl.length && aboutEl.text().trim()) {
                profile.about = aboutEl.text().trim();
                break;
            }
        }

        // Try to extract current company from experience
        const experienceSelectors = [
            '.pv-entity__summary-info h3',
            '.experience-item__title',
            '.pv-entity__summary-info-v2 h3'
        ];

        for (const selector of experienceSelectors) {
            const companyEl = $(selector).first();
            if (companyEl.length && companyEl.text().trim()) {
                profile.company = companyEl.text().trim();
                break;
            }
        }

        // Generate insights based on extracted data
        if (profile.headline) {
            if (profile.headline.toLowerCase().includes('recruiter') ||
                profile.headline.toLowerCase().includes('talent acquisition')) {
                profile.profileInsights.push('Professional recruiter - experienced in talent acquisition');
                profile.messagingStrategy.push('Use professional language and highlight relevant experience');
                profile.messagingStrategy.push('Focus on specific qualifications and cultural fit');
            }

            if (profile.headline.toLowerCase().includes('hiring manager') ||
                profile.headline.toLowerCase().includes('hr')) {
                profile.profileInsights.push('HR/Hiring manager role - decision maker');
                profile.messagingStrategy.push('They ARE the hiring decision maker - ask for consideration, not referral');
                profile.messagingStrategy.push('Focus on how you meet job requirements');
            }

            if (profile.headline.toLowerCase().includes('senior') ||
                profile.headline.toLowerCase().includes('director') ||
                profile.headline.toLowerCase().includes('vp') ||
                profile.headline.toLowerCase().includes('head of')) {
                profile.profileInsights.push('Senior-level professional with decision-making authority');
                profile.messagingStrategy.push('Be concise and respect their time - senior professionals prefer brief, direct messages');
                profile.messagingStrategy.push('Emphasize business impact and value you can bring');
            }
        }

        if (profile.connections) {
            const connectionCount = parseInt(profile.connections.replace(/[^\d]/g, ''));
            if (connectionCount > 500) {
                profile.profileInsights.push('Well-connected professional with extensive network');
                profile.messagingStrategy.push('Reference mutual connections if available');
            }
        }

        // Add LinkedIn-specific messaging strategies
        profile.messagingStrategy.push('Keep message under 300 characters for mobile viewing');
        profile.messagingStrategy.push('Mention specific job posting or company initiative');
        profile.messagingStrategy.push('Include clear call-to-action');

        // Add role-specific call-to-action guidance
        if (profile.headline) {
            if (profile.headline.toLowerCase().includes('recruiter') ||
                profile.headline.toLowerCase().includes('talent acquisition')) {
                profile.messagingStrategy.push('Call-to-action: Request opportunity to discuss qualifications');
            } else if (profile.headline.toLowerCase().includes('hiring manager') ||
                profile.headline.toLowerCase().includes('hr')) {
                profile.messagingStrategy.push('Call-to-action: Ask for consideration for the role');
            } else if (profile.headline.toLowerCase().includes('senior') ||
                profile.headline.toLowerCase().includes('director') ||
                profile.headline.toLowerCase().includes('vp')) {
                profile.messagingStrategy.push('Call-to-action: Request brief conversation about the opportunity');
            } else {
                profile.messagingStrategy.push('Call-to-action: Ask about the role and team culture');
            }
        }

    } catch (error) {
        console.warn('Error extracting LinkedIn profile data:', error);
    }

    return profile;
}

function extractTwitterProfile($: cheerio.CheerioAPI, profileUrl: string) {
    const profile: any = {
        name: null,
        username: null,
        bio: null,
        location: null,
        website: null,
        followers: null,
        following: null,
        verified: false,
        profileInsights: [],
        messagingStrategy: [],
        riskFactors: []
    };

    try {
        // Try to extract display name (updated selectors for X/Twitter)
        const nameSelectors = [
            '[data-testid="UserName"] span',
            '.css-901oao.css-16my406.r-poiln3.r-bcqeeo.r-qvutc0',
            'h1[role="heading"]',
            '[data-testid="UserName"] div span',
            '.css-901oao.r-18jsvk2.r-37j5jr.r-a023e6.r-16dba41.r-rjixqe.r-bcqeeo.r-qvutc0',
            'h2[role="heading"] span'
        ];

        for (const selector of nameSelectors) {
            const nameEl = $(selector).first();
            if (nameEl.length && nameEl.text().trim()) {
                profile.name = nameEl.text().trim();
                break;
            }
        }

        // Try to extract username from URL or page
        const usernameMatch = profileUrl.match(/(?:twitter\.com|x\.com)\/([^\/\?]+)/);
        if (usernameMatch) {
            profile.username = usernameMatch[1];
        }

        // Try to extract bio
        const bioSelectors = [
            '[data-testid="UserDescription"]',
            '.css-901oao.css-16my406.r-poiln3.r-bcqeeo.r-qvutc0'
        ];

        for (const selector of bioSelectors) {
            const bioEl = $(selector).first();
            if (bioEl.length && bioEl.text().trim()) {
                profile.bio = bioEl.text().trim();
                break;
            }
        }

        // Try to extract location
        const locationSelectors = [
            '[data-testid="UserLocation"]',
            'span[data-testid="UserLocation"]'
        ];

        for (const selector of locationSelectors) {
            const locationEl = $(selector).first();
            if (locationEl.length && locationEl.text().trim()) {
                profile.location = locationEl.text().trim();
                break;
            }
        }

        // Try to extract follower count
        const followerSelectors = [
            'a[href*="/followers"] span',
            '[data-testid="UserFollowers"] span'
        ];

        for (const selector of followerSelectors) {
            const followerEl = $(selector).first();
            if (followerEl.length && followerEl.text().trim()) {
                const text = followerEl.text().trim();
                if (/\d/.test(text)) {
                    profile.followers = text;
                    break;
                }
            }
        }

        // Generate insights based on extracted data
        if (profile.bio) {
            if (profile.bio.toLowerCase().includes('dm open') ||
                profile.bio.toLowerCase().includes('dms open')) {
                profile.profileInsights.push('Open to direct messages');
                profile.messagingStrategy.push('They welcome DMs - safe to reach out directly');
            } else {
                profile.riskFactors.push('DM preferences unclear - approach cautiously');
            }

            if (profile.bio.toLowerCase().includes('recruiter') ||
                profile.bio.toLowerCase().includes('talent')) {
                profile.profileInsights.push('Professional recruiter active on Twitter');
                profile.messagingStrategy.push('Keep message professional despite casual platform');
            }

            if (profile.bio.toLowerCase().includes('personal account') ||
                profile.bio.toLowerCase().includes('views my own')) {
                profile.riskFactors.push('Personal account - may not be appropriate for job outreach');
            }
        }

        // Add Twitter-specific messaging strategies and risk factors
        profile.messagingStrategy.push('Keep message under 280 characters');
        profile.messagingStrategy.push('Be more casual but still professional');
        profile.messagingStrategy.push('Consider public reply first, then DM if they engage');
        profile.messagingStrategy.push('Avoid during weekends - lower professional engagement');

        profile.riskFactors.push('Platform mixing personal/professional content');
        profile.riskFactors.push('Lower response rates than LinkedIn for job inquiries');
        profile.riskFactors.push('Messages may be seen as spam if not carefully crafted');

    } catch (error) {
        console.warn('Error extracting Twitter profile data:', error);
    }

    return profile;
}

function getErrorMessage(errorType: string): string {
    switch (errorType) {
        case 'access_denied':
            return 'Profile access denied - authentication required or private profile';
        case 'not_found':
            return 'Profile not found - URL may be incorrect or profile deleted';
        case 'timeout':
            return 'Request timed out - platform may be slow or blocking requests';
        case 'rate_limited':
            return 'Rate limited by platform - too many requests';
        default:
            return 'Direct profile access blocked or failed';
    }
}

function generateProfileFallback(profileUrl: string, platform: string, errorType: string = 'unknown') {
    const fallback: any = {
        name: null,
        profileInsights: [],
        messagingStrategy: [],
        riskFactors: [],
        fallbackReason: getErrorMessage(errorType),
        errorType
    };

    // Add error-specific insights
    switch (errorType) {
        case 'access_denied':
            fallback.profileInsights.push('Profile access restricted - likely private or requires login');
            fallback.riskFactors.push('Profile may be private or have restricted access');
            break;
        case 'not_found':
            fallback.profileInsights.push('Profile not found - URL may be incorrect or profile deleted');
            fallback.riskFactors.push('Profile URL may be invalid or outdated');
            break;
        case 'timeout':
            fallback.profileInsights.push('Profile request timed out - server may be slow or blocking requests');
            fallback.riskFactors.push('Platform may be detecting and blocking automated requests');
            break;
        case 'rate_limited':
            fallback.profileInsights.push('Rate limited by platform - too many requests');
            fallback.riskFactors.push('Platform is actively rate limiting requests');
            break;
        default:
            fallback.profileInsights.push('Profile data extraction unavailable - using URL analysis');
    }

    // Extract username from URL
    let username = null;
    if (platform.toLowerCase() === 'linkedin') {
        const match = profileUrl.match(/linkedin\.com\/in\/([^\/\?]+)/);
        username = match ? match[1] : null;
    } else {
        const match = profileUrl.match(/(?:twitter\.com|x\.com)\/([^\/\?]+)/);
        username = match ? match[1] : null;
    }

    if (username) {
        fallback.username = username;
        fallback.profileInsights.push(`Username: ${username}`);
    }

    // Platform-specific fallback strategies
    if (platform.toLowerCase() === 'linkedin') {
        fallback.messagingStrategy = [
            'Use professional tone and language',
            'Reference specific job posting or company',
            'Highlight 2-3 most relevant qualifications',
            'Include clear call-to-action',
            'Keep message concise (under 300 characters)',
            'Mention mutual connections if available'
        ];

        fallback.profileInsights.push('LinkedIn profile - professional networking platform');
        fallback.profileInsights.push('Higher response rates for job-related inquiries');
    } else {
        fallback.messagingStrategy = [
            'Keep message under 280 characters',
            'Be professional but slightly more casual',
            'Focus on specific role interest',
            'Avoid overly formal language',
            'Consider timing (weekday business hours)'
        ];

        fallback.riskFactors = [
            'Lower professional response rates on Twitter/X',
            'Mixed personal/professional content environment',
            'Platform primarily used for personal expression'
        ];

        fallback.profileInsights.push('Twitter/X profile - social media platform');
        fallback.profileInsights.push('Approach with caution for professional outreach');
    }

    return fallback;
}