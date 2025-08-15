import * as cheerio from 'cheerio';
import type { ProfileResearch, CompanySize } from './profile-research';

interface ProfileAnalysisResult {
    name?: string;
    headline?: string;
    location?: string;
    company?: string;
    experience?: string;
    connections?: string;
    followers?: string;
    skills?: string[];
    recentActivity?: string[];
    professionalInsights?: string[];
    messagingStrategy?: string[];
}

export class ProfileAnalyzer {
    private static readonly USER_AGENTS = [
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
    ];

    private static getRandomUserAgent(): string {
        return this.USER_AGENTS[Math.floor(Math.random() * this.USER_AGENTS.length)];
    }

    /**
     * Enhanced LinkedIn profile analysis using multiple data sources
     */
    static async analyzeLinkedInProfile(
        profileUrl: string,
        username: string,
        companySize: CompanySize
    ): Promise<ProfileResearch> {
        console.log(`🔍 Starting enhanced LinkedIn analysis for: ${profileUrl || username}`);

        const research: ProfileResearch = {
            platform: 'linkedin',
            name: 'Unknown',
            headline: 'Professional',
            location: 'Unknown',
            company: 'Unknown',
            experience: 'Unknown',
            connections: 'Unknown',
            followers: 'Unknown',
            profileUrl: profileUrl || '',
            recentActivity: [],
            professionalInsights: [],
            messagingStrategy: [],
            riskFactors: [],
            roleType: 'unknown',
            appropriateForReferral: false
        };

        try {
            // Method 1: Try to fetch profile data using web search with structured queries
            const searchAnalysis = await this.performSearchAnalysis(username);
            this.mergeAnalysisResults(research, searchAnalysis);

            // Method 2: Try to extract data from public profile information
            if (profileUrl) {
                const directAnalysis = await this.performDirectAnalysis(profileUrl);
                this.mergeAnalysisResults(research, directAnalysis);
            }

            // Method 3: Use social media intelligence gathering
            const socialAnalysis = await this.performSocialAnalysis(username);
            this.mergeAnalysisResults(research, socialAnalysis);

            // Classify and enhance the research
            research.roleType = ProfileAnalyzer.classifyRoleType(research.headline ?? '', research.professionalInsights);
            research.appropriateForReferral = ProfileAnalyzer.shouldAskForReferral(research.roleType, companySize);

            // Generate messaging strategies based on analysis
            ProfileAnalyzer.generateMessagingStrategies(research);

            console.log(`✅ Enhanced LinkedIn analysis completed for ${username}`);
            console.log(`📊 Analysis results:`, {
                insights: research.professionalInsights.length,
                strategies: research.messagingStrategy.length,
                roleType: research.roleType
            });

            return research;
        } catch (error) {
            console.error(`❌ Enhanced LinkedIn analysis failed:`, error);
            return research;
        }
    }

    /**
     * Perform search-based analysis using multiple search engines and queries
     */
    private static async performSearchAnalysis(username: string): Promise<ProfileAnalysisResult> {
        const result: ProfileAnalysisResult = {
            professionalInsights: [],
            messagingStrategy: []
        };

        const searchQueries = [
            `"${username}" LinkedIn profile recruiter`,
            `"${username}" talent acquisition specialist`,
            `"${username}" hiring manager experience`,
            `"${username}" LinkedIn professional background`,
            `"${username}" work experience career`,
            `site:linkedin.com/in/${username}`,
            `"${username}" professional summary LinkedIn`
        ];

        for (const query of searchQueries) {
            try {
                console.log(`🔍 Search analysis: ${query}`);
                const { searchWeb } = await import('./web-search');
                const searchResults = await searchWeb(query);

                if (searchResults && searchResults.trim()) {
                    console.log(`✅ Search results found: ${searchResults.substring(0, 100)}...`);
                    this.extractInsightsFromText(searchResults, result);
                }

                // Add delay to avoid rate limiting
                await new Promise(resolve => setTimeout(resolve, 500));
            } catch (error) {
                console.warn(`❌ Search query failed: ${query}`, error);

                // Check if it's a JSON parsing error from the AI API
                if (error instanceof Error && error.message.includes('Unexpected token')) {
                    console.error('🚨 JSON parsing error in search - AI API returned HTML instead of JSON');
                }

                // Continue with other queries even if one fails
                continue;
            }
        }

        return result;
    }

    /**
     * Enhanced direct profile analysis with anti-detection measures
     */
    private static async performDirectAnalysis(profileUrl: string): Promise<ProfileAnalysisResult> {
        const result: ProfileAnalysisResult = {
            professionalInsights: [],
            messagingStrategy: []
        };

        try {
            console.log(`🌐 Attempting enhanced direct analysis of: ${profileUrl}`);

            // Enhanced scraping with anti-detection measures for development
            const scrapedData = await this.scrapeLinkedInProfile(profileUrl);
            this.mergeAnalysisResults(result as any, scrapedData);

            // Fallback to URL analysis if scraping fails
            if (!result.name && !result.headline) {
                const urlInsights = this.analyzeUrlStructure(profileUrl);
                Object.assign(result, urlInsights);
            }

        } catch (error) {
            console.warn(`❌ Direct analysis failed, using URL analysis:`, error);
            const urlInsights = this.analyzeUrlStructure(profileUrl);
            Object.assign(result, urlInsights);
        }

        return result;
    }

    /**
     * Enhanced LinkedIn profile scraping with anti-detection measures
     */
    private static async scrapeLinkedInProfile(profileUrl: string): Promise<ProfileAnalysisResult> {
        const result: ProfileAnalysisResult = {
            professionalInsights: [],
            messagingStrategy: []
        };

        try {
            console.log(`🕷️ Starting enhanced LinkedIn profile scraping...`);

            // Enhanced headers with anti-detection measures
            const headers = {
                'User-Agent': this.getRandomUserAgent(),
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
                'Accept-Language': 'en-US,en;q=0.9',
                'Accept-Encoding': 'gzip, deflate, br',
                'DNT': '1',
                'Connection': 'keep-alive',
                'Upgrade-Insecure-Requests': '1',
                'Sec-Fetch-Dest': 'document',
                'Sec-Fetch-Mode': 'navigate',
                'Sec-Fetch-Site': 'none',
                'Sec-Fetch-User': '?1',
                'Cache-Control': 'max-age=0',
                'sec-ch-ua': '"Not_A Brand";v="8", "Chromium";v="120", "Google Chrome";v="120"',
                'sec-ch-ua-mobile': '?0',
                'sec-ch-ua-platform': '"Windows"'
            };

            // Add random delay to avoid detection
            await new Promise(resolve => setTimeout(resolve, Math.random() * 2000 + 1000));

            const response = await fetch(profileUrl, {
                method: 'GET',
                headers,
                signal: AbortSignal.timeout(15000)
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const html = await response.text();
            console.log(`✅ Successfully fetched profile HTML (${html.length} chars)`);

            // Parse HTML with Cheerio
            const $ = cheerio.load(html);

            // Enhanced LinkedIn profile data extraction
            await this.extractLinkedInProfileData($, result);

            console.log(`🎯 Profile scraping completed with ${result.professionalInsights?.length || 0} insights`);

        } catch (error) {
            console.error(`❌ LinkedIn profile scraping failed:`, error);
            throw error;
        }

        return result;
    }

    /**
     * Extract comprehensive LinkedIn profile data using enhanced selectors
     */
    private static async extractLinkedInProfileData($: cheerio.CheerioAPI, result: ProfileAnalysisResult): Promise<void> {
        try {
            // Extract name using multiple selector strategies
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
                '.profile-photo-edit__preview',
                'h1.inline.t-24.v-align-middle.break-words',
                '.pv-top-card-profile-picture__container + div h1'
            ];

            for (const selector of nameSelectors) {
                const nameEl = $(selector).first();
                if (nameEl.length && nameEl.text().trim()) {
                    result.name = nameEl.text().trim();
                    console.log(`👤 Name extracted: ${result.name}`);
                    break;
                }
            }

            // Extract headline using enhanced selectors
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
                '.profile-photo-edit__preview + div .text-body-medium'
            ];

            for (const selector of headlineSelectors) {
                const headlineEl = $(selector).first();
                if (headlineEl.length && headlineEl.text().trim()) {
                    result.headline = headlineEl.text().trim();
                    console.log(`💼 Headline extracted: ${result.headline}`);
                    break;
                }
            }

            // Extract location
            const locationSelectors = [
                '.text-body-small.inline.t-black--light.break-words',
                '.pv-text-details__left-panel .text-body-small',
                '[data-anonymize="location"]',
                '.pv-top-card--list-bullet li',
                '.text-body-small.t-black--light',
                '.pv-text-details__left-panel .text-body-small.t-black--light'
            ];

            for (const selector of locationSelectors) {
                const locationEl = $(selector).first();
                if (locationEl.length && locationEl.text().trim()) {
                    const locationText = locationEl.text().trim();
                    // Filter out connection counts and other non-location text
                    if (!locationText.match(/\d+\s*(connection|follower)/i) && locationText.length > 2) {
                        result.location = locationText;
                        console.log(`📍 Location extracted: ${result.location}`);
                        break;
                    }
                }
            }

            // Extract connection count
            const connectionSelectors = [
                'span.t-bold',
                '.pv-top-card--list-bullet li span',
                'button[aria-label*="connection"]',
                '.pv-top-card-v2-ctas button span',
                '.artdeco-button--secondary span'
            ];

            for (const selector of connectionSelectors) {
                $(selector).each((_, el) => {
                    const text = $(el).text().trim();
                    if (text.includes('connection') || /\d+\+?\s*connection/i.test(text)) {
                        const match = text.match(/(\d+[\+,\d]*)/);
                        if (match) {
                            result.connections = match[1];
                            console.log(`🔗 Connections extracted: ${result.connections}`);
                            return false; // Break out of each loop
                        }
                    }
                });
                if (result.connections) break;
            }

            // Extract about/summary section
            const aboutSelectors = [
                '#about ~ * .pv-shared-text-with-see-more',
                '.pv-about-section .pv-about__summary-text',
                '[data-section="summary"] .pv-shared-text-with-see-more',
                '.pv-about-section .full-width .pv-shared-text-with-see-more',
                '.core-section-container__content .pv-shared-text-with-see-more'
            ];

            for (const selector of aboutSelectors) {
                const aboutEl = $(selector).first();
                if (aboutEl.length && aboutEl.text().trim()) {
                    const aboutText = aboutEl.text().trim();
                    if (aboutText.length > 50) { // Ensure it's substantial content
                        result.professionalInsights?.push(`About: ${aboutText.substring(0, 200)}...`);
                        console.log(`📝 About section extracted (${aboutText.length} chars)`);
                        break;
                    }
                }
            }

            // Extract current company from experience section
            const experienceSelectors = [
                '.pv-entity__summary-info h3',
                '.experience-item__title',
                '.pv-entity__summary-info-v2 h3',
                '.pv-experience-section .pv-entity__summary-info h3',
                '.experience-section .pv-entity__summary-info h3'
            ];

            for (const selector of experienceSelectors) {
                const companyEl = $(selector).first();
                if (companyEl.length && companyEl.text().trim()) {
                    result.company = companyEl.text().trim();
                    console.log(`🏢 Company extracted: ${result.company}`);
                    break;
                }
            }

            // Extract skills
            const skillSelectors = [
                '.pv-skill-category-entity__name span',
                '.pv-skill-entity__skill-name',
                '.skill-category-entity__skill-name',
                '.pv-skills-section .pv-skill-category-entity__name'
            ];

            result.skills = [];
            for (const selector of skillSelectors) {
                $(selector).each((_, el) => {
                    const skill = $(el).text().trim();
                    if (skill && skill.length > 1 && !result.skills?.includes(skill)) {
                        result.skills?.push(skill);
                    }
                });
                if (result.skills && result.skills.length >= 10) break; // Limit to avoid noise
            }

            if (result.skills && result.skills.length > 0) {
                console.log(`🎯 Skills extracted: ${result.skills.slice(0, 5).join(', ')}${result.skills.length > 5 ? '...' : ''}`);
            }

            // Generate insights based on extracted data
            this.generateProfileInsights(result);

        } catch (error) {
            console.error(`❌ Error extracting LinkedIn profile data:`, error);
        }
    }

    /**
     * Generate professional insights based on extracted profile data
     */
    private static generateProfileInsights(result: ProfileAnalysisResult): void {
        if (!result.professionalInsights) result.professionalInsights = [];
        if (!result.messagingStrategy) result.messagingStrategy = [];

        // Analyze headline for role insights
        if (result.headline) {
            const headline = result.headline.toLowerCase();

            if (headline.includes('recruiter') || headline.includes('talent acquisition')) {
                result.professionalInsights.push('Professional recruiter - experienced in talent acquisition');
                result.messagingStrategy.push('Use professional language and highlight relevant experience');
                result.messagingStrategy.push('Focus on specific qualifications and cultural fit');
            }

            if (headline.includes('hiring manager') || headline.includes('hr')) {
                result.professionalInsights.push('HR/Hiring manager role - decision maker');
                result.messagingStrategy.push('They ARE the hiring decision maker - ask for consideration, not referral');
                result.messagingStrategy.push('Focus on how you meet job requirements');
            }

            if (headline.includes('senior') || headline.includes('director') ||
                headline.includes('vp') || headline.includes('head of') ||
                headline.includes('chief') || headline.includes('lead')) {
                result.professionalInsights.push('Senior-level professional with decision-making authority');
                result.messagingStrategy.push('Be concise and respect their time - senior professionals prefer brief, direct messages');
                result.messagingStrategy.push('Emphasize business impact and value you can bring');
            }

            if (headline.includes('founder') || headline.includes('ceo') || headline.includes('entrepreneur')) {
                result.professionalInsights.push('Entrepreneurial background - likely decision maker');
                result.messagingStrategy.push('Focus on business impact and innovation');
                result.messagingStrategy.push('Emphasize how you can contribute to company growth');
            }

            if (headline.includes('engineer') || headline.includes('developer') || headline.includes('architect')) {
                result.professionalInsights.push('Technical professional - understands technical challenges');
                result.messagingStrategy.push('Discuss technical challenges and solutions');
                result.messagingStrategy.push('Share relevant projects and technical expertise');
            }
        }

        // Analyze connections for networking insights
        if (result.connections) {
            const connectionCount = parseInt(result.connections.replace(/[^\d]/g, ''));
            if (connectionCount > 500) {
                result.professionalInsights.push('Well-connected professional with extensive network');
                result.messagingStrategy.push('Reference mutual connections if available');
            }
            if (connectionCount > 1000) {
                result.professionalInsights.push('Highly networked individual - likely influential in their field');
                result.messagingStrategy.push('Approach with high-quality, personalized message');
            }
        }

        // Analyze company for industry insights
        if (result.company) {
            const company = result.company.toLowerCase();
            const bigTechCompanies = ['google', 'microsoft', 'amazon', 'meta', 'apple', 'netflix', 'uber', 'airbnb', 'stripe', 'shopify', 'salesforce'];

            for (const bigTech of bigTechCompanies) {
                if (company.includes(bigTech)) {
                    result.professionalInsights.push(`Works at ${result.company} - high-volume recruiting environment`);
                    result.messagingStrategy.push('Stand out with specific achievements and quantified results');
                    result.messagingStrategy.push('Highlight scale and performance metrics');
                    break;
                }
            }
        }

        // Add LinkedIn-specific messaging strategies
        result.messagingStrategy.push('Keep message under 300 characters for mobile viewing');
        result.messagingStrategy.push('Mention specific job posting or company initiative');
        result.messagingStrategy.push('Include clear call-to-action');

        console.log(`💡 Generated ${result.professionalInsights.length} insights and ${result.messagingStrategy.length} strategies`);
    }

    /**
     * Perform social media intelligence analysis
     */
    private static async performSocialAnalysis(username: string): Promise<ProfileAnalysisResult> {
        const result: ProfileAnalysisResult = {
            professionalInsights: [],
            messagingStrategy: []
        };

        try {
            console.log(`📱 Social analysis for: ${username}`);

            // Analyze professional patterns and industry indicators
            const industryQueries = [
                `"${username}" software engineer developer`,
                `"${username}" product manager`,
                `"${username}" data scientist`,
                `"${username}" marketing manager`,
                `"${username}" sales director`,
                `"${username}" startup founder`,
                `"${username}" venture capital`,
                `"${username}" consulting`,
                `"${username}" finance banking`
            ];

            for (const query of industryQueries) {
                try {
                    const { searchWeb } = await import('./web-search');
                    const searchResults = await searchWeb(query);

                    if (searchResults && searchResults.trim()) {
                        this.extractIndustryInsights(searchResults, result);
                    }

                    // Rate limiting
                    await new Promise(resolve => setTimeout(resolve, 300));
                } catch (error) {
                    console.warn(`❌ Industry query failed: ${query}`, error);

                    // Check if it's a JSON parsing error from the AI API
                    if (error instanceof Error && error.message.includes('Unexpected token')) {
                        console.error('🚨 JSON parsing error in industry analysis - AI API returned HTML');
                    }

                    // Continue with other queries even if one fails
                    continue;
                }
            }
        } catch (error) {
            console.warn(`❌ Social analysis failed:`, error);
        }

        return result;
    }

    /**
     * Extract insights from text content using NLP-like patterns
     */
    private static extractInsightsFromText(text: string, result: ProfileAnalysisResult): void {
        const content = text.toLowerCase();

        // Role detection
        if (content.includes('talent acquisition') || content.includes('recruiter')) {
            result.professionalInsights?.push('Experienced talent acquisition professional');
            result.messagingStrategy?.push('Use professional language and highlight relevant experience');
        }

        if (content.includes('hiring manager') || content.includes('hr manager')) {
            result.professionalInsights?.push('HR/Hiring manager role');
            result.messagingStrategy?.push('Focus on cultural fit and team dynamics');
        }

        if (content.includes('senior') || content.includes('lead') || content.includes('director')) {
            result.professionalInsights?.push('Senior-level professional');
            result.messagingStrategy?.push('Be concise and respect their time');
        }

        if (content.includes('founder') || content.includes('ceo') || content.includes('entrepreneur')) {
            result.professionalInsights?.push('Entrepreneurial background');
            result.messagingStrategy?.push('Emphasize innovation and business impact');
        }

        // Experience level detection
        const experiencePatterns = [
            /(\d+)\+?\s*years?\s*(of\s*)?experience/gi,
            /(\d+)\+?\s*years?\s*in/gi,
            /over\s*(\d+)\s*years/gi
        ];

        for (const pattern of experiencePatterns) {
            const matches = content.match(pattern);
            if (matches) {
                const years = matches[0].match(/\d+/)?.[0];
                if (years && parseInt(years) >= 5) {
                    result.experience = `${years}+ years`;
                    result.professionalInsights?.push(`${years}+ years of experience`);
                    result.messagingStrategy?.push('They value proven track records - mention specific accomplishments');
                }
            }
        }

        // Company detection
        const companies = [
            'google', 'microsoft', 'amazon', 'meta', 'apple', 'netflix', 'uber', 'airbnb',
            'stripe', 'shopify', 'salesforce', 'adobe', 'oracle', 'ibm', 'tesla', 'spacex'
        ];

        for (const company of companies) {
            if (content.includes(company)) {
                result.company = company.charAt(0).toUpperCase() + company.slice(1);
                result.professionalInsights?.push(`Works at ${result.company} - high-volume recruiting environment`);
                result.messagingStrategy?.push('Stand out with specific achievements and quantified results');
                break;
            }
        }

        // Skills extraction
        const skillPatterns = [
            /skilled?\s+in\s+([^.]+)/gi,
            /expertise\s+in\s+([^.]+)/gi,
            /proficient\s+in\s+([^.]+)/gi,
            /experience\s+with\s+([^.]+)/gi
        ];

        for (const pattern of skillPatterns) {
            const matches = content.match(pattern);
            if (matches) {
                matches.forEach(match => {
                    const skills = match.split(/,|\sand\s/).map(s => s.trim()).filter(s => s.length > 2);
                    if (!result.skills) result.skills = [];
                    result.skills.push(...skills.slice(0, 3)); // Limit to avoid noise
                });
            }
        }
    }

    /**
     * Extract industry-specific insights
     */
    private static extractIndustryInsights(text: string, result: ProfileAnalysisResult): void {
        const content = text.toLowerCase();

        const industries = {
            'fintech': 'financial technology',
            'healthtech': 'healthcare technology',
            'edtech': 'education technology',
            'saas': 'software as a service',
            'ai': 'artificial intelligence',
            'blockchain': 'blockchain and crypto',
            'cybersecurity': 'cybersecurity',
            'devops': 'DevOps and infrastructure',
            'data science': 'data science and analytics',
            'mobile': 'mobile development'
        };

        for (const [key, description] of Object.entries(industries)) {
            if (content.includes(key)) {
                result.professionalInsights?.push(`Specializes in ${description}`);
                result.messagingStrategy?.push(`Emphasize your ${description} experience and knowledge`);
                break;
            }
        }
    }

    /**
     * Analyze URL structure for insights
     */
    private static analyzeUrlStructure(url: string): ProfileAnalysisResult {
        const result: ProfileAnalysisResult = {
            professionalInsights: [],
            messagingStrategy: []
        };

        try {
            // Extract username from LinkedIn URL
            const match = url.match(/linkedin\.com\/in\/([^\/\?]+)/);
            if (match) {
                const username = match[1];

                // Analyze username patterns
                if (username.includes('-')) {
                    result.professionalInsights?.push('Uses professional URL format');
                }

                if (username.length > 20) {
                    result.professionalInsights?.push('Detailed professional identifier');
                }
            }
        } catch (error) {
            console.warn('URL analysis failed:', error);
        }

        return result;
    }

    /**
     * Merge analysis results from different sources
     */
    private static mergeAnalysisResults(research: ProfileResearch, analysis: ProfileAnalysisResult): void {
        if (analysis.name) research.name = analysis.name;
        if (analysis.headline) research.headline = analysis.headline;
        if (analysis.location) research.location = analysis.location;
        if (analysis.company) research.company = analysis.company;
        if (analysis.experience) research.experience = analysis.experience;
        if (analysis.connections) research.connections = analysis.connections;
        if (analysis.followers) research.followers = analysis.followers;

        if (analysis.recentActivity) {
            research.recentActivity?.push(...analysis.recentActivity);
        }

        if (analysis.professionalInsights) {
            // Avoid duplicates
            const existingInsights = new Set(research.professionalInsights);
            analysis.professionalInsights.forEach(insight => {
                if (!existingInsights.has(insight)) {
                    research.professionalInsights.push(insight);
                    existingInsights.add(insight);
                }
            });
        }

        if (analysis.messagingStrategy) {
            // Avoid duplicates
            const existingStrategies = new Set(research.messagingStrategy);
            analysis.messagingStrategy.forEach(strategy => {
                if (!existingStrategies.has(strategy)) {
                    research.messagingStrategy.push(strategy);
                    existingStrategies.add(strategy);
                }
            });
        }
    }

    /**
     * Generate messaging strategies based on analysis
     */
    private static generateMessagingStrategies(research: ProfileResearch): void {
        // Add role-specific strategies
        if (research.roleType === 'hiring_manager') {
            research.messagingStrategy.push('Be direct about your interest and qualifications');
            research.messagingStrategy.push('Include specific examples of your achievements');
        } else if (research.roleType === 'decision_maker') {
            research.messagingStrategy.push('Focus on business impact and strategic thinking');
            research.messagingStrategy.push('Keep message concise and value-focused');
        } else if (research.roleType === 'non_hiring_manager') {
            research.messagingStrategy.push('Discuss technical challenges and solutions');
            research.messagingStrategy.push('Share relevant projects and technical expertise');
        }

        // Add company size specific strategies
        if (research.company && ['Google', 'Microsoft', 'Amazon', 'Meta', 'Apple'].includes(research.company)) {
            research.messagingStrategy.push('Highlight scale and performance metrics');
            research.messagingStrategy.push('Demonstrate ability to work in fast-paced environments');
        }
    }

    /**
     * Classify role type based on analysis
     */
    private static classifyRoleType(headline: string, insights: string[]): 'hiring_manager' | 'decision_maker' | 'non_hiring_manager' | 'unknown' {
        const headlineLower = headline.toLowerCase();
        const insightsText = insights.join(' ').toLowerCase();

        if (headlineLower.includes('recruiter') || insightsText.includes('talent acquisition')) {
            return 'hiring_manager';
        }

        if (headlineLower.includes('hr') || headlineLower.includes('human resources')) {
            return 'hiring_manager';
        }

        if (headlineLower.includes('hiring manager') || insightsText.includes('hiring manager')) {
            return 'hiring_manager';
        }

        if (headlineLower.includes('founder') || headlineLower.includes('ceo') || headlineLower.includes('cto')) {
            return 'decision_maker';
        }

        if (headlineLower.includes('engineer') || headlineLower.includes('developer')) {
            return 'non_hiring_manager';
        }

        return 'unknown';
    }

    /**
     * Determine if referral request is appropriate
     */
    private static shouldAskForReferral(roleType: string, companySize: CompanySize): boolean {
        // Don't ask for referrals from recruiters or HR managers
        if (roleType === 'hiring_manager') {
            return false;
        }

        // For startups, referrals from any employee can be valuable
        if (companySize === 'startup') {
            return true;
        }

        // For larger companies, focus on technical peers and managers
        return roleType === 'non_hiring_manager' || roleType === 'decision_maker';
    }

    /**
     * Enhanced web scraping with Cheerio for structured data extraction
     */
    static async scrapeProfileData(url: string): Promise<ProfileAnalysisResult> {
        try {
            console.log(`🌐 Attempting to scrape profile data from: ${url}`);

            // Use the enhanced LinkedIn scraping if it's a LinkedIn URL
            if (url.includes('linkedin.com')) {
                return await this.scrapeLinkedInProfile(url);
            }

            // For other platforms, use generic scraping
            return await this.performGenericScraping(url);

        } catch (error) {
            console.error(`❌ Profile scraping failed:`, error);
            return {
                professionalInsights: ['Profile scraping failed - using fallback analysis'],
                messagingStrategy: ['Use general professional approach']
            };
        }
    }

    /**
     * Generic profile scraping for non-LinkedIn platforms
     */
    private static async performGenericScraping(url: string): Promise<ProfileAnalysisResult> {
        const result: ProfileAnalysisResult = {
            professionalInsights: [],
            messagingStrategy: []
        };

        try {
            const headers = {
                'User-Agent': this.getRandomUserAgent(),
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.5',
                'Accept-Encoding': 'gzip, deflate',
                'Connection': 'keep-alive',
                'Upgrade-Insecure-Requests': '1'
            };

            const response = await fetch(url, {
                method: 'GET',
                headers,
                signal: AbortSignal.timeout(10000)
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const html = await response.text();
            const $ = cheerio.load(html);

            // Generic profile data extraction
            await this.extractGenericProfileData($, result);

            console.log(`✅ Generic profile data extraction completed`);

        } catch (error) {
            console.error(`❌ Generic profile scraping failed:`, error);
            throw error;
        }

        return result;
    }

    /**
     * Extract profile data using generic selectors
     */
    private static async extractGenericProfileData($: cheerio.CheerioAPI, result: ProfileAnalysisResult): Promise<void> {
        // Generic selectors for common profile elements
        const nameSelectors = ['h1', '.name', '.full-name', '[data-name]', '.profile-name'];
        const headlineSelectors = ['.headline', '.title', '.position', '.job-title', '.bio'];
        const locationSelectors = ['.location', '.geo', '.address', '.city'];

        // Extract name
        for (const selector of nameSelectors) {
            const nameEl = $(selector).first();
            if (nameEl.length && nameEl.text().trim()) {
                result.name = nameEl.text().trim();
                break;
            }
        }

        // Extract headline/title
        for (const selector of headlineSelectors) {
            const headlineEl = $(selector).first();
            if (headlineEl.length && headlineEl.text().trim()) {
                result.headline = headlineEl.text().trim();
                break;
            }
        }

        // Extract location
        for (const selector of locationSelectors) {
            const locationEl = $(selector).first();
            if (locationEl.length && locationEl.text().trim()) {
                result.location = locationEl.text().trim();
                break;
            }
        }

        // Extract skills from various possible structures
        const skillSelectors = ['.skills li', '.skill-item', '.tag', '.skill'];
        result.skills = [];

        for (const selector of skillSelectors) {
            $(selector).each((_, el) => {
                const skill = $(el).text().trim();
                if (skill && skill.length > 1 && !result.skills?.includes(skill)) {
                    result.skills?.push(skill);
                }
            });
            if (result.skills && result.skills.length > 0) break;
        }

        // Generate basic insights
        if (result.headline) {
            const headline = result.headline.toLowerCase();
            if (headline.includes('senior') || headline.includes('lead')) {
                result.professionalInsights?.push('Senior-level professional');
                result.messagingStrategy?.push('Respect their seniority and experience');
            }
            if (headline.includes('manager') || headline.includes('director')) {
                result.professionalInsights?.push('Management role');
                result.messagingStrategy?.push('Focus on team impact and leadership');
            }
        }
    }

    /**
     * Parse HTML content for professional information
     */
    static parseProfileHTML(html: string): ProfileAnalysisResult {
        const result: ProfileAnalysisResult = {
            professionalInsights: [],
            messagingStrategy: []
        };

        try {
            const $ = cheerio.load(html);

            // Common selectors for professional profiles
            const selectors = {
                name: ['h1', '.name', '.full-name', '[data-name]'],
                headline: ['.headline', '.title', '.position', '.job-title'],
                location: ['.location', '.geo', '.address'],
                company: ['.company', '.employer', '.organization'],
                experience: ['.experience', '.years-experience', '.tenure'],
                skills: ['.skills li', '.skill-item', '.tag']
            };

            // Extract data using multiple selector strategies
            for (const [field, selectorList] of Object.entries(selectors)) {
                for (const selector of selectorList) {
                    const elements = $(selector);
                    if (elements.length > 0) {
                        if (field === 'skills') {
                            result.skills = [];
                            elements.each((_, el) => {
                                const skill = $(el).text().trim();
                                if (skill && skill.length > 1) {
                                    result.skills?.push(skill);
                                }
                            });
                        } else {
                            const text = elements.first().text().trim();
                            if (text) {
                                (result as any)[field] = text;
                                break; // Use first successful match
                            }
                        }
                    }
                }
            }

            // Extract insights from meta tags
            $('meta[property^="og:"], meta[name^="description"], meta[name^="keywords"]').each((_, el) => {
                const content = $(el).attr('content');
                if (content) {
                    this.extractInsightsFromText(content, result);
                }
            });

            // Extract insights from structured data (JSON-LD)
            $('script[type="application/ld+json"]').each((_, el) => {
                try {
                    const jsonData = JSON.parse($(el).html() || '{}');
                    if (jsonData['@type'] === 'Person' || jsonData['@type'] === 'ProfilePage') {
                        if (jsonData.name) result.name = jsonData.name;
                        if (jsonData.jobTitle) result.headline = jsonData.jobTitle;
                        if (jsonData.worksFor) result.company = jsonData.worksFor.name || jsonData.worksFor;
                    }
                } catch (error) {
                    // Ignore JSON parsing errors
                }
            });

        } catch (error) {
            console.error('HTML parsing failed:', error);
        }

        return result;
    }
}