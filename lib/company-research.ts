// Company research functionality using web search

export interface CompanyResearch {
    fundingStatus: string;
    recentNews: string[];
    companySize: string;
    industry: string;
    keyInsights: string[];
    growthStage: 'startup' | 'scale-up' | 'established' | 'enterprise';
    fundingRounds?: {
        amount?: string;
        date?: string;
        investors?: string[];
    }[];
}

/**
 * Research a company using web search to find funding status and recent news
 */
export async function researchCompany(
    companyName: string,
    companyWebsite?: string
): Promise<CompanyResearch> {
    try {
        const research: CompanyResearch = {
            fundingStatus: 'Unknown',
            recentNews: [],
            companySize: 'Unknown',
            industry: 'Unknown',
            keyInsights: [],
            growthStage: 'established',
            fundingRounds: []
        };

        // Search for company funding information
        const fundingSearchQueries = [
            `${companyName} funding rounds 2024 2025`,
            `${companyName} series A B C funding investment`,
            `${companyName} startup funding venture capital`,
            `${companyName} recent news hiring growth`
        ];

        for (const query of fundingSearchQueries) {
            try {
                console.log(`🔍 Searching for: ${query}`);
                // Import and call the web search function directly instead of making HTTP calls
                const { searchWeb } = await import('./web-search');
                const searchResults = await searchWeb(query);

                if (searchResults && searchResults.trim()) {
                    console.log(`✅ Found results for "${query}": ${searchResults.substring(0, 200)}...`);

                    // Extract funding information from search results
                    const content = searchResults.toLowerCase();

                    // Look for funding indicators
                    if (content.includes('series a') || content.includes('series b') || content.includes('series c')) {
                        research.growthStage = 'scale-up';
                        research.fundingStatus = 'Recently funded (Series funding detected)';
                        console.log(`💰 Series funding detected for ${companyName}`);
                    }

                    if (content.includes('seed funding') || content.includes('pre-seed')) {
                        research.growthStage = 'startup';
                        research.fundingStatus = 'Early stage funding (Seed/Pre-seed detected)';
                        console.log(`🌱 Seed funding detected for ${companyName}`);
                    }

                    if (content.includes('ipo') || content.includes('public company')) {
                        research.growthStage = 'enterprise';
                        research.fundingStatus = 'Public company';
                        console.log(`🏢 Public company detected for ${companyName}`);
                    }

                    // Look for Y Combinator or accelerator mentions
                    if (content.includes('y combinator') || content.includes('yc') || content.includes('accelerator')) {
                        research.keyInsights.push('Y Combinator or accelerator backed startup');
                        console.log(`🚀 Accelerator backing detected for ${companyName}`);
                    }

                    // Look for recent hiring/growth indicators
                    if (content.includes('hiring') || content.includes('expanding') || content.includes('growth')) {
                        research.keyInsights.push('Company is actively hiring and expanding');
                        console.log(`📈 Growth/hiring activity detected for ${companyName}`);
                    }

                    // Extract funding amounts if found
                    const fundingMatches = content.match(/\$[\d,]+[mk]?/gi);
                    if (fundingMatches) {
                        research.keyInsights.push(`Recent funding mentions: ${fundingMatches.slice(0, 3).join(', ')}`);
                        console.log(`💵 Funding amounts found: ${fundingMatches.slice(0, 3).join(', ')}`);
                    }

                    // Look for investor names
                    const investorKeywords = ['sequoia', 'andreessen', 'a16z', 'founders fund', 'accel', 'greylock', 'kleiner perkins', 'y combinator'];
                    const foundInvestors = investorKeywords.filter(investor => content.includes(investor));
                    if (foundInvestors.length > 0) {
                        research.keyInsights.push(`Notable investors: ${foundInvestors.join(', ')}`);
                        console.log(`🏦 Notable investors found: ${foundInvestors.join(', ')}`);
                    }

                    // Store raw search results for debugging
                    research.recentNews.push(`Query: "${query}" - Results: ${searchResults.substring(0, 300)}`);
                } else {
                    console.log(`❌ No results for: ${query}`);
                }
            } catch (error) {
                console.warn(`❌ Failed to search for: ${query}`, error);
            }
        }

        // If we have a company website, try to get more specific information
        if (companyWebsite) {
            try {
                console.log(`🌐 Researching company website: ${companyWebsite}`);
                // Import and call the web search function directly instead of making HTTP calls
                const { searchWeb } = await import('./web-search');
                const websiteContent = await searchWeb(`${companyName} company website about`);

                if (websiteContent && websiteContent.trim()) {
                    console.log(`✅ Website content found: ${websiteContent.substring(0, 200)}...`);
                    const content = websiteContent.toLowerCase();

                    // Determine company stage from website content
                    if (content.includes('startup') || content.includes('founded in 202')) {
                        research.growthStage = 'startup';
                        console.log(`🆕 Startup stage detected from website`);
                    }

                    // Look for industry indicators
                    const industries = ['fintech', 'healthtech', 'edtech', 'saas', 'ai', 'machine learning', 'blockchain', 'e-commerce', 'automation', 'browser automation'];
                    for (const industry of industries) {
                        if (content.includes(industry)) {
                            research.industry = industry.charAt(0).toUpperCase() + industry.slice(1);
                            console.log(`🏭 Industry detected: ${research.industry}`);
                            break;
                        }
                    }

                    // Look for team size indicators
                    if (content.includes('team of') || content.includes('employees')) {
                        const teamMatches = content.match(/team of (\d+)|(\d+) employees/i);
                        if (teamMatches) {
                            const size = parseInt(teamMatches[1] || teamMatches[2]);
                            if (size < 50) research.companySize = 'Small (1-50)';
                            else if (size < 200) research.companySize = 'Medium (50-200)';
                            else research.companySize = 'Large (200+)';
                            console.log(`👥 Team size detected: ${research.companySize}`);
                        }
                    }

                    // Look for recent product launches or milestones
                    if (content.includes('launch') || content.includes('milestone') || content.includes('achievement')) {
                        research.keyInsights.push('Recent product launches or milestones mentioned');
                        console.log(`🎯 Recent milestones detected`);
                    }
                } else {
                    console.log(`❌ No website content found for ${companyWebsite}`);
                }
            } catch (error) {
                console.warn(`❌ Failed to fetch company website: ${companyWebsite}`, error);
            }
        }

        // Add strategic insights based on research
        if (research.growthStage === 'startup' || research.growthStage === 'scale-up') {
            research.keyInsights.push('High growth potential - emphasize adaptability and startup experience');
            research.keyInsights.push('Likely values innovation and quick execution');
        }

        if (research.fundingStatus.includes('Recently funded')) {
            research.keyInsights.push('Company has capital for growth - good time to join');
            research.keyInsights.push('Likely expanding team and looking for talent');
        }

        return research;
    } catch (error) {
        console.error('Error researching company:', error);
        return {
            fundingStatus: 'Research unavailable',
            recentNews: [],
            companySize: 'Unknown',
            industry: 'Unknown',
            keyInsights: ['Unable to research company - focus on job requirements'],
            growthStage: 'established'
        };
    }
}

/**
 * Generate application strategy based on company research
 */
export function generateApplicationStrategy(research: CompanyResearch): string {
    const strategies = [];

    if (research.growthStage === 'startup') {
        strategies.push('Emphasize your ability to work in fast-paced environments and wear multiple hats');
        strategies.push('Highlight experience with early-stage companies or building from scratch');
    }

    if (research.growthStage === 'scale-up') {
        strategies.push('Focus on your experience scaling systems and processes');
        strategies.push('Mention your ability to work in rapidly growing teams');
    }

    if (research.fundingStatus.includes('Recently funded')) {
        strategies.push('Reference the company\'s recent funding as a sign of growth and opportunity');
        strategies.push('Express enthusiasm about joining during an exciting growth phase');
    }

    if (research.keyInsights.some(insight => insight.includes('hiring'))) {
        strategies.push('Mention your awareness of their expansion and your eagerness to contribute');
    }

    return strategies.join('\n• ');
}