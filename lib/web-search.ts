import { GoogleGenAI } from '@google/genai';

// Initialize Google GenAI client for search grounding
let genAI: GoogleGenAI | null = null;
let isValidApiKey = false;

try {
    if (process.env.GOOGLE_API_KEY) {
        genAI = new GoogleGenAI({
            apiKey: process.env.GOOGLE_API_KEY
        });
        isValidApiKey = true;
        console.log('✅ Google GenAI initialized for search grounding');
    } else {
        console.warn('❌ GOOGLE_API_KEY not found for search grounding');
    }
} catch (error) {
    console.warn('Failed to initialize Google GenAI for search:', error);
}

// Extract the search logic into a reusable function
export async function searchWeb(query: string): Promise<string> {
    // Uses Google Search grounding for real-time, accurate company research

    if (!isValidApiKey || !genAI) {
        console.warn('Google API key not configured, returning fallback response');
        return generateFallbackSearchResult(query);
    }

    console.log(`🔍 Using Google Search grounding for query: ${query}`);

    try {
        const response = await genAI.models.generateContent({
            model: "gemini-2.0-flash-exp",
            contents: `Search for current information about: ${query}
            
            Focus on finding:
            - Recent news and developments
            - Company funding and growth information
            - Current business status and hiring activity
            - Industry insights and market position
            
            Provide a comprehensive summary of the most relevant and recent information found.`,
            config: {
                tools: [{ googleSearch: {} }],
            },
        });

        // Extract grounding metadata for debugging and source information
        const candidate = response.candidates?.[0];
        const groundingMetadata = candidate?.groundingMetadata;

        if (groundingMetadata) {
            console.log(`📊 Search metadata:`, {
                queries: groundingMetadata.webSearchQueries?.length || 0,
                chunks: groundingMetadata.groundingChunks?.length || 0,
                supports: groundingMetadata.groundingSupports?.length || 0
            });

            // Log source URLs for debugging
            const sourceUrls = groundingMetadata.groundingChunks
                ?.filter(chunk => chunk.web?.uri)
                .map(chunk => chunk.web!.uri)
                .slice(0, 5); // Limit to first 5 URLs

            if (sourceUrls && sourceUrls.length > 0) {
                console.log(`🔗 Sources found:`, sourceUrls);
            }
        }

        const searchResults = response.text?.trim() || '';

        if (searchResults && searchResults.length > 50) { // Ensure we have substantial content
            console.log(`✅ Google Search grounding successful: ${searchResults.substring(0, 100)}...`);
            return searchResults;
        } else {
            console.warn('❌ Google Search grounding returned insufficient results, using fallback');
            return generateFallbackSearchResult(query);
        }

    } catch (error) {
        console.error('❌ Google AI API error:', error);

        // Check for specific error types
        if (error instanceof Error) {
            if (error.message.includes('API_KEY_INVALID')) {
                console.error('🚨 Invalid API key for Google GenAI');
            } else if (error.message.includes('RATE_LIMIT_EXCEEDED')) {
                console.error('🚨 Rate limit exceeded for Google GenAI');
            } else if (error.message.includes('Unexpected token')) {
                console.error('🚨 Received HTML response instead of JSON from Google AI API');
            }
        }

        // Return fallback response instead of throwing
        console.log('🔄 Using fallback search result due to API error');
        return generateFallbackSearchResult(query);
    }
}

// Generate a fallback search result when the API fails
function generateFallbackSearchResult(query: string): string {
    console.log(`🔄 Generating fallback search result for: ${query}`);

    // Extract company name from query if possible
    const companyMatch = query.match(/(?:company|about|information)\s+(.+?)(?:\s|$)/i);
    const companyName = companyMatch ? companyMatch[1].trim() : 'the company';

    // Generate a generic but useful fallback response
    return `Based on available information about ${companyName}:

• This appears to be an established company in their industry
• They are likely actively hiring and growing their team
• The company operates in a competitive market environment
• They value innovation and professional development
• Recent industry trends suggest continued growth opportunities

Note: This is a general assessment. For the most current and specific information about ${companyName}, consider checking their official website, recent press releases, and industry publications.

Search functionality is currently limited due to API constraints. Please verify company details through official sources.`;
}