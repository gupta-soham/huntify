import { NextRequest, NextResponse } from 'next/server';
import { geminiPro, isValidApiKey } from '@/lib/ai';
import { aiRateLimiter } from '@/lib/rate-limiter';

// Simple cache to avoid repeated tests
let lastTestResult: { result: any; timestamp: number } | null = null;
const CACHE_DURATION = 30000; // 30 seconds

export async function GET(request: NextRequest) {
    try {
        console.log('Testing AI connection...');

        // Check cache first
        if (lastTestResult && (Date.now() - lastTestResult.timestamp) < CACHE_DURATION) {
            console.log('Returning cached test result');
            return NextResponse.json(lastTestResult.result);
        }

        // Check rate limiting
        if (!aiRateLimiter.canMakeRequest('test-ai')) {
            const timeUntilReset = aiRateLimiter.getTimeUntilReset('test-ai');
            const result = {
                success: false,
                error: 'RATE_LIMITED',
                message: `Rate limit exceeded. Try again in ${Math.ceil(timeUntilReset / 1000)} seconds.`
            };
            lastTestResult = { result, timestamp: Date.now() };
            return NextResponse.json(result, { status: 429 });
        }

        // First check if we have a valid API key
        if (!isValidApiKey) {
            console.log('Invalid or missing API key');
            return NextResponse.json({
                success: false,
                error: 'INVALID_API_KEY',
                message: 'Google Gemini API key is invalid or not configured'
            }, { status: 400 });
        }

        // Check if we're using fallback implementation
        if (geminiPro._isFallback) {
            console.log('Using fallback implementation');
            return NextResponse.json({
                success: false,
                error: 'FALLBACK_MODE',
                message: 'AI service is using fallback implementation'
            }, { status: 503 });
        }

        // Test actual API connection with a simple request
        console.log('Testing actual API connection...');

        try {
            // Import the generateText function from AI SDK
            const { generateText } = await import('ai');

            const result = await generateText({
                model: geminiPro,
                prompt: 'Test',
                maxTokens: 5,
            });

            console.log('API test result:', result.text);

            const successResult = {
                success: true,
                message: 'AI service is working correctly',
                testResponse: result.text
            };

            lastTestResult = { result: successResult, timestamp: Date.now() };
            return NextResponse.json(successResult);

        } catch (apiError: any) {
            console.error('API test failed:', apiError);

            // Handle specific API errors
            if (apiError.message?.includes('quota') || apiError.message?.includes('rate limit') || apiError.message?.includes('exceeded your current quota')) {
                const errorResult = {
                    success: false,
                    error: 'RATE_LIMIT_EXCEEDED',
                    message: 'Google Gemini API quota exceeded. Please check your plan and billing details or get a new API key from https://ai.google.dev/'
                };
                lastTestResult = { result: errorResult, timestamp: Date.now() };
                return NextResponse.json(errorResult, { status: 429 });
            }

            if (apiError.message?.includes('API key') || apiError.message?.includes('authentication')) {
                return NextResponse.json({
                    success: false,
                    error: 'INVALID_API_KEY',
                    message: 'Google Gemini API key is invalid'
                }, { status: 401 });
            }

            // Generic API error
            return NextResponse.json({
                success: false,
                error: 'API_ERROR',
                message: `API test failed: ${apiError.message || 'Unknown error'}`
            }, { status: 500 });
        }

    } catch (error: any) {
        console.error('Error testing AI connection:', error);

        return NextResponse.json({
            success: false,
            error: 'CONNECTION_ERROR',
            message: `Failed to test AI connection: ${error.message || 'Unknown error'}`
        }, { status: 500 });
    }
}