import { neon, NeonQueryFunction } from '@neondatabase/serverless'
import { drizzle, NeonHttpDatabase } from 'drizzle-orm/neon-http'
import { sql } from 'drizzle-orm'
import * as schema from './schema'
import { loadEnvConfig } from '@next/env'

// Load environment configuration
loadEnvConfig(process.cwd())

/**
 * Enhanced connection pooling configuration for Neon
 * 
 * While Neon serverless handles connection pooling automatically,
 * these settings optimize the connection behavior for different environments
 */
export const connectionPoolConfig = {
    development: {
        max: 5,           // Maximum number of connections
        min: 1,           // Minimum number of connections
        idle: 10000,      // Idle timeout in milliseconds
        acquire: 30000,   // Acquire timeout in milliseconds
        evict: 1000,      // Eviction run interval in milliseconds
    },
    production: {
        max: 20,          // Higher connection limit for production
        min: 5,           // Maintain minimum connections
        idle: 30000,      // Longer idle timeout
        acquire: 60000,   // Longer acquire timeout
        evict: 5000,      // More frequent eviction checks
        connectionTimeoutMillis: 10000, // Connection timeout
        statementTimeoutMillis: 30000,  // Statement timeout
        idleTimeoutMillis: 30000,       // Idle in transaction timeout
    },
    test: {
        max: 3,           // Fewer connections for test environment
        min: 1,
        idle: 5000,
        acquire: 10000,
        evict: 1000,
    }
}

/**
 * Get connection pool configuration based on current environment
 */
export function getPoolConfig() {
    const env = process.env.NODE_ENV || 'development'
    return connectionPoolConfig[env as keyof typeof connectionPoolConfig] || connectionPoolConfig.development
}

/**
 * Create an optimized Neon connection with proper pooling configuration
 * @param url Database connection URL
 * @returns Neon SQL query function
 */
export function createOptimizedNeonConnection(url: string): any {
    const poolConfig = getPoolConfig()

    // Create Neon connection with optimized settings
    return neon(url, {
        // connectionTimeoutMillis: poolConfig.connectionTimeoutMillis,
        // statementTimeoutMillis: poolConfig.statementTimeoutMillis,
        // idleTimeoutMillis: poolConfig.idleTimeoutMillis,
        // Additional Neon-specific optimizations
        fullResults: true, // Get full result objects with metadata
        fetchOptions: {
            cache: 'no-store', // Disable fetch cache for database queries
            keepalive: true,   // Keep connection alive for better performance
        }
    })
}

/**
 * Create an optimized Drizzle database instance with performance settings
 * @param url Database connection URL
 * @returns Optimized Drizzle database instance
 */
export function createOptimizedDb(url: string): NeonHttpDatabase<typeof schema> {
    const optimizedSql = createOptimizedNeonConnection(url)

    return drizzle(optimizedSql, {
        schema,
        logger: process.env.NODE_ENV === 'development',
        // Additional Drizzle performance optimizations
        // queryBatchLimit: 50, // Limit for query batching - not supported in this version
    })
}

/**
 * Database performance monitoring utilities
 */
export class DatabasePerformance {
    /**
     * Get query execution statistics
     * @param db Database instance
     * @returns Query statistics
     */
    static async getQueryStats(db: NeonHttpDatabase<typeof schema>) {
        const result = await db.execute(sql`
      SELECT 
        query,
        calls,
        total_time,
        min_time,
        max_time,
        mean_time,
        stddev_time,
        rows
      FROM pg_stat_statements
      ORDER BY total_time DESC
      LIMIT 20
    `)

        return result
    }

    /**
     * Get index usage statistics
     * @param db Database instance
     * @returns Index usage statistics
     */
    static async getIndexUsageStats(db: NeonHttpDatabase<typeof schema>) {
        const result = await db.execute(sql`
      SELECT
        schemaname,
        relname as table_name,
        indexrelname as index_name,
        idx_scan as index_scans,
        idx_tup_read as tuples_read,
        idx_tup_fetch as tuples_fetched
      FROM pg_stat_user_indexes
      ORDER BY idx_scan DESC
      LIMIT 20
    `)

        return result
    }

    /**
     * Get table access statistics
     * @param db Database instance
     * @returns Table access statistics
     */
    static async getTableStats(db: NeonHttpDatabase<typeof schema>) {
        const result = await db.execute(sql`
      SELECT
        schemaname,
        relname as table_name,
        seq_scan as sequential_scans,
        seq_tup_read as sequential_tuples_read,
        idx_scan as index_scans,
        idx_tup_fetch as index_tuples_fetched,
        n_tup_ins as tuples_inserted,
        n_tup_upd as tuples_updated,
        n_tup_del as tuples_deleted
      FROM pg_stat_user_tables
      ORDER BY seq_scan DESC
      LIMIT 20
    `)

        return result
    }

    /**
     * Analyze tables to update statistics for query planner
     * @param db Database instance
     * @param tables Optional array of table names to analyze
     */
    static async analyzeTables(db: NeonHttpDatabase<typeof schema>, tables?: string[]) {
        if (tables && tables.length > 0) {
            for (const table of tables) {
                await db.execute(sql.raw(`ANALYZE ${table}`))
            }
        } else {
            await db.execute(sql`ANALYZE`)
        }
    }

    /**
     * Identify missing indexes based on query patterns
     * @param db Database instance
     * @returns Recommendations for missing indexes
     */
    static async identifyMissingIndexes(db: NeonHttpDatabase<typeof schema>) {
        const result = await db.execute(sql`
      SELECT
        schemaname,
        relname as table_name,
        seq_scan as sequential_scans,
        idx_scan as index_scans,
        seq_scan - idx_scan as potential_improvement,
        n_live_tup as estimated_rows
      FROM pg_stat_user_tables
      WHERE seq_scan > idx_scan
        AND n_live_tup > 1000
      ORDER BY potential_improvement DESC
      LIMIT 10
    `)

        return result
    }
}

/**
 * Database query optimization utilities
 */
export class QueryOptimization {
    /**
     * Create prepared statement for frequently executed queries
     * @param db Database instance
     * @param name Statement name
     * @param query SQL query
     * @returns Prepared statement function
     */
    static async prepareStatement(db: NeonHttpDatabase<typeof schema>, name: string, query: string) {
        await db.execute(sql.raw(`PREPARE ${name} AS ${query}`))

        return async (params: any[]) => {
            const paramPlaceholders = params.map((_, i) => `$${i + 1}`).join(', ')
            return await db.execute(sql.raw(`EXECUTE ${name}(${paramPlaceholders})`))
        }
    }

    /**
     * Optimize a specific query by analyzing its execution plan
     * @param db Database instance
     * @param query SQL query to analyze
     * @returns Query execution plan
     */
    static async analyzeQueryPlan(db: NeonHttpDatabase<typeof schema>, query: string) {
        const result = await db.execute(sql.raw(`EXPLAIN ANALYZE ${query}`))
        return result
    }
}

/**
 * Database maintenance utilities for performance optimization
 */
export class DatabaseMaintenance {
    /**
     * Vacuum tables to reclaim storage and update statistics
     * @param db Database instance
     * @param tables Optional array of table names to vacuum
     * @param full Whether to perform full vacuum (more intensive)
     */
    static async vacuumTables(db: NeonHttpDatabase<typeof schema>, tables?: string[], full = false) {
        const vacuumType = full ? 'VACUUM FULL' : 'VACUUM'

        if (tables && tables.length > 0) {
            for (const table of tables) {
                await db.execute(sql.raw(`${vacuumType} ${table}`))
            }
        } else {
            await db.execute(sql.raw(vacuumType))
        }
    }

    /**
     * Reindex tables to improve index performance
     * @param db Database instance
     * @param tables Optional array of table names to reindex
     */
    static async reindexTables(db: NeonHttpDatabase<typeof schema>, tables?: string[]) {
        if (tables && tables.length > 0) {
            for (const table of tables) {
                await db.execute(sql.raw(`REINDEX TABLE ${table}`))
            }
        } else {
            await db.execute(sql.raw('REINDEX DATABASE current_database()'))
        }
    }
}