import { loadEnvConfig } from '@next/env'
import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import * as schema from './schema'
import { createOptimizedNeonConnection, createOptimizedDb } from './performance'

// Load environment configuration
loadEnvConfig(process.cwd())

// Environment variable validation
function validateDatabaseUrl(): string {
    const databaseUrl = process.env.DATABASE_URL

    if (!databaseUrl) {
        throw new Error('DATABASE_URL environment variable is required')
    }

    if (!databaseUrl.startsWith('postgresql://') && !databaseUrl.startsWith('postgres://')) {
        throw new Error('DATABASE_URL must be a valid PostgreSQL connection string')
    }

    return databaseUrl
}

// Validate environment on module load
const DATABASE_URL = validateDatabaseUrl()

// Create optimized Neon connection with validated URL and proper pooling
const sql = createOptimizedNeonConnection(DATABASE_URL)

// Create optimized Drizzle database instance with performance settings
export const db = createOptimizedDb(DATABASE_URL)

// Connection retry configuration
const RETRY_CONFIG = {
    maxRetries: 3,
    baseDelay: 1000, // 1 second
    maxDelay: 5000,  // 5 seconds
}

// Connection test utility with retry logic
export async function testConnection(retries = RETRY_CONFIG.maxRetries): Promise<boolean> {
    try {
        await sql`SELECT 1 as test`
        console.log('✅ Database connection successful')
        return true
    } catch (error) {
        console.error(`❌ Database connection failed (${RETRY_CONFIG.maxRetries - retries + 1}/${RETRY_CONFIG.maxRetries}):`, error)

        if (retries > 0) {
            const delay = Math.min(
                RETRY_CONFIG.baseDelay * Math.pow(2, RETRY_CONFIG.maxRetries - retries),
                RETRY_CONFIG.maxDelay
            )
            console.log(`⏳ Retrying connection in ${delay}ms...`)
            await new Promise(resolve => setTimeout(resolve, delay))
            return testConnection(retries - 1)
        }

        return false
    }
}

// Database error handling utility
export class DatabaseError extends Error {
    constructor(message: string, public cause?: Error) {
        super(message)
        this.name = 'DatabaseError'
    }
}

// Enhanced error handling with retry logic
export async function withErrorHandling<T>(
    operation: () => Promise<T>,
    context: string,
    retries = 2
): Promise<T> {
    try {
        return await operation()
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error'
        console.error(`Database error in ${context}:`, error)

        // Check if error is retryable (connection issues, timeouts, etc.)
        const isRetryable = isRetryableError(error)

        if (isRetryable && retries > 0) {
            console.log(`🔄 Retrying ${context} (${retries} attempts remaining)...`)
            await new Promise(resolve => setTimeout(resolve, 1000))
            return withErrorHandling(operation, context, retries - 1)
        }

        throw new DatabaseError(
            `Failed to ${context}: ${errorMessage}`,
            error instanceof Error ? error : undefined
        )
    }
}

// Helper function to determine if an error is retryable
function isRetryableError(error: unknown): boolean {
    if (!(error instanceof Error)) return false

    const retryablePatterns = [
        /connection/i,
        /timeout/i,
        /network/i,
        /temporary/i,
        /unavailable/i,
        /ECONNRESET/i,
        /ENOTFOUND/i,
        /ETIMEDOUT/i,
    ]

    return retryablePatterns.some(pattern => pattern.test(error.message))
}

// Connection health check utility
export async function healthCheck(): Promise<{
    status: 'healthy' | 'unhealthy'
    latency?: number
    error?: string
}> {
    const startTime = Date.now()

    try {
        await sql`SELECT 1 as health_check`
        const latency = Date.now() - startTime

        return {
            status: 'healthy',
            latency
        }
    } catch (error) {
        return {
            status: 'unhealthy',
            error: error instanceof Error ? error.message : 'Unknown error'
        }
    }
}

// Initialize connection on module load (optional, for early validation)
export async function initializeConnection(): Promise<void> {
    try {
        const isConnected = await testConnection()
        if (!isConnected) {
            throw new Error('Failed to establish database connection after retries')
        }
    } catch (error) {
        console.error('Failed to initialize database connection:', error)
        throw error
    }
}

// Re-export utilities for convenience (only the ones that exist and don't cause circular imports)
export {
    DatabasePerformance,
    QueryOptimization,
    createOptimizedNeonConnection,
    createOptimizedDb
} from './performance'

// Note: Other exports are commented out to avoid circular import issues
// They can be imported directly from their respective modules if needed