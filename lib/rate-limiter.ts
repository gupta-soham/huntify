// Simple in-memory rate limiter for API calls
class RateLimiter {
    private requests: Map<string, number[]> = new Map();
    private readonly windowMs: number;
    private readonly maxRequests: number;

    constructor(windowMs: number = 60000, maxRequests: number = 10) {
        this.windowMs = windowMs;
        this.maxRequests = maxRequests;
    }

    canMakeRequest(key: string = 'default'): boolean {
        const now = Date.now();
        const requests = this.requests.get(key) || [];

        // Remove old requests outside the window
        const validRequests = requests.filter(time => now - time < this.windowMs);

        if (validRequests.length >= this.maxRequests) {
            return false;
        }

        // Add current request
        validRequests.push(now);
        this.requests.set(key, validRequests);

        return true;
    }

    getTimeUntilReset(key: string = 'default'): number {
        const requests = this.requests.get(key) || [];
        if (requests.length === 0) return 0;

        const oldestRequest = Math.min(...requests);
        const resetTime = oldestRequest + this.windowMs;

        return Math.max(0, resetTime - Date.now());
    }
}

// Export a singleton instance
export const aiRateLimiter = new RateLimiter(60000, 15); // 15 requests per minute (more lenient)