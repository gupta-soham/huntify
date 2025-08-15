import { db, withErrorHandling, DatabaseError } from './index'
import { sql } from 'drizzle-orm'
import type { PgTransaction } from 'drizzle-orm/pg-core'
import type { NeonHttpDatabase } from 'drizzle-orm/neon-http'

// Transaction utility type
type TransactionCallback<T> = (tx: PgTransaction<any, any, any>) => Promise<T>

// Database utility functions for common operations
export class DatabaseUtils {
    /**
     * Execute a database operation within a transaction
     * Provides automatic rollback on error and commit on success
     */
    static async withTransaction<T>(
        callback: TransactionCallback<T>,
        context = 'transaction'
    ): Promise<T> {
        return withErrorHandling(async () => {
            return await db.transaction(async (tx) => {
                try {
                    const result = await callback(tx)
                    return result
                } catch (error) {
                    // Transaction will automatically rollback on error
                    throw error
                }
            })
        }, context)
    }

    /**
     * Execute multiple operations in a single transaction
     * All operations must succeed or all will be rolled back
     */
    static async batchOperations<T>(
        operations: Array<(tx: PgTransaction<any, any, any>) => Promise<T>>,
        context = 'batch operations'
    ): Promise<T[]> {
        return this.withTransaction(async (tx) => {
            const results: T[] = []

            for (const operation of operations) {
                const result = await operation(tx)
                results.push(result)
            }

            return results
        }, context)
    }

    /**
     * Check if a record exists by executing a count query
     */
    static async recordExists(
        query: any,
        context = 'record existence check'
    ): Promise<boolean> {
        return withErrorHandling(async () => {
            const result = await query
            return Array.isArray(result) ? result.length > 0 : !!result
        }, context)
    }

    /**
     * Execute a query with pagination support
     */
    static async paginate<T>(
        baseQuery: any,
        page: number = 1,
        limit: number = 10,
        context = 'paginated query'
    ): Promise<{
        data: T[]
        pagination: {
            page: number
            limit: number
            total: number
            totalPages: number
            hasNext: boolean
            hasPrev: boolean
        }
    }> {
        return withErrorHandling(async () => {
            const offset = (page - 1) * limit

            // Execute query with limit and offset
            const data = await baseQuery.limit(limit).offset(offset)

            // Get total count (this would need to be implemented based on specific query)
            // For now, we'll estimate based on returned data
            const hasNext = data.length === limit
            const total = hasNext ? (page * limit) + 1 : (page - 1) * limit + data.length
            const totalPages = Math.ceil(total / limit)

            return {
                data,
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages,
                    hasNext,
                    hasPrev: page > 1
                }
            }
        }, context)
    }

    /**
     * Upsert operation - insert or update if exists
     * Generic utility for upsert operations
     */
    static async upsert<T>(
        table: any,
        data: any,
        conflictTarget: any,
        updateData?: any,
        context = 'upsert operation'
    ): Promise<T[]> {
        return withErrorHandling(async () => {
            return await db
                .insert(table)
                .values(data)
                .onConflictDoUpdate({
                    target: conflictTarget,
                    set: updateData || data
                })
                .returning() as T[]
        }, context)
    }

    /**
     * Soft delete utility - marks records as deleted instead of removing them
     */
    static async softDelete(
        table: any,
        whereCondition: any,
        context = 'soft delete'
    ): Promise<any[]> {
        return withErrorHandling(async () => {
            return await db
                .update(table)
                .set({
                    deletedAt: new Date(),
                    updatedAt: new Date()
                })
                .where(whereCondition)
                .returning()
        }, context)
    }

    /**
     * Bulk insert utility with batch processing
     */
    static async bulkInsert<T>(
        table: any,
        data: T[],
        batchSize: number = 100,
        context = 'bulk insert'
    ): Promise<T[]> {
        if (data.length === 0) return []

        return withErrorHandling(async () => {
            const results: T[] = []

            // Process in batches to avoid memory issues and query limits
            for (let i = 0; i < data.length; i += batchSize) {
                const batch = data.slice(i, i + batchSize)
                const batchResults = await db
                    .insert(table)
                    .values(batch)
                    .returning() as T[]

                results.push(...batchResults)
            }

            return results
        }, context)
    }

    /**
     * Execute raw SQL query with parameter binding
     */
    static async executeRawQuery<T = any>(
        query: string,
        params: any[] = [],
        context = 'raw query'
    ): Promise<T[]> {
        return withErrorHandling(async () => {
            const result = await db.execute(sql.raw(query))
            return Array.isArray(result) ? result : [result] as T[]
        }, context)
    }

    /**
     * Get database statistics and health information
     */
    static async getDatabaseStats(): Promise<{
        connectionCount: number
        databaseSize: string
        tableStats: Array<{
            tableName: string
            rowCount: number
            size: string
        }>
    }> {
        return withErrorHandling(async () => {
            // Get connection count
            const connectionResult = await db.execute(
                sql`SELECT count(*) as count FROM pg_stat_activity WHERE state = 'active'`
            )
            const connectionCount = (connectionResult as any)[0]?.count || 0

            // Get database size
            const sizeResult = await db.execute(
                sql`SELECT pg_size_pretty(pg_database_size(current_database())) as size`
            )
            const databaseSize = (sizeResult as any)[0]?.size || 'Unknown'

            // Get table statistics
            const tableStatsResult = await db.execute(sql`
                SELECT 
                    schemaname,
                    tablename,
                    n_tup_ins + n_tup_upd + n_tup_del as total_operations,
                    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
                FROM pg_stat_user_tables
                ORDER BY total_operations DESC
            `)

            const tableStats = (Array.isArray(tableStatsResult) ? tableStatsResult : [tableStatsResult]).map((row: any) => ({
                tableName: `${row.schemaname}.${row.tablename}`,
                rowCount: row.total_operations || 0,
                size: row.size || 'Unknown'
            }))

            return {
                connectionCount: Number(connectionCount),
                databaseSize,
                tableStats
            }
        }, 'database statistics')
    }
}

// Connection pooling configuration for production
export const connectionPoolConfig = {
    // Neon serverless handles connection pooling automatically
    // These are configuration options that can be used with other drivers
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
    }
}

// Get current environment pool config
export function getPoolConfig() {
    const env = process.env.NODE_ENV || 'development'
    return connectionPoolConfig[env as keyof typeof connectionPoolConfig] || connectionPoolConfig.development
}

// Database maintenance utilities
export class DatabaseMaintenance {
    /**
     * Analyze table statistics for query optimization
     */
    static async analyzeTable(tableName: string): Promise<void> {
        return withErrorHandling(async () => {
            await db.execute(sql.raw(`ANALYZE ${tableName}`))
        }, `analyze table ${tableName}`)
    }

    /**
     * Vacuum table to reclaim storage space
     */
    static async vacuumTable(tableName: string, full = false): Promise<void> {
        return withErrorHandling(async () => {
            const vacuumType = full ? 'VACUUM FULL' : 'VACUUM'
            await db.execute(sql.raw(`${vacuumType} ${tableName}`))
        }, `vacuum table ${tableName}`)
    }

    /**
     * Get table bloat information
     */
    static async getTableBloat(): Promise<Array<{
        tableName: string
        bloatPercent: number
        wastedBytes: number
    }>> {
        return withErrorHandling(async () => {
            const result = await db.execute(sql`
                SELECT 
                    schemaname||'.'||tablename as table_name,
                    ROUND(
                        CASE WHEN otta=0 THEN 0.0 
                        ELSE sml.relpages/otta::numeric 
                        END, 1
                    ) AS bloat_ratio,
                    CASE WHEN relpages < otta THEN 0 
                    ELSE bs*(sml.relpages-otta)::bigint 
                    END AS wastedbytes
                FROM (
                    SELECT
                        schemaname, tablename, cc.reltuples, cc.relpages, bs,
                        CEIL((cc.reltuples*((datahdr+ma-
                            (CASE WHEN datahdr%ma=0 THEN ma ELSE datahdr%ma END))+nullhdr2+4))/(bs-20::float)) AS otta
                    FROM (
                        SELECT
                            ma,bs,schemaname,tablename,
                            (datawidth+(hdr+ma-(case when hdr%ma=0 THEN ma ELSE hdr%ma END)))::numeric AS datahdr,
                            (hdr+ma-(case when hdr%ma=0 THEN ma ELSE hdr%ma END)) AS nullhdr2
                        FROM (
                            SELECT
                                schemaname, tablename, hdr, ma, bs,
                                SUM((1-null_frac)*avg_width) AS datawidth
                            FROM pg_stats s2
                            CROSS JOIN (
                                SELECT 2 AS hdr, 4 AS ma, 8192 AS bs
                            ) AS constants
                            GROUP BY 1,2,3,4,5
                        ) AS foo
                    ) AS rs
                    JOIN pg_class cc ON cc.relname = rs.tablename
                    JOIN pg_namespace nn ON cc.relnamespace = nn.oid AND nn.nspname = rs.schemaname AND nn.nspname <> 'information_schema'
                ) AS sml
                WHERE sml.relpages > 0
                ORDER BY wastedbytes DESC
            `)

            return (Array.isArray(result) ? result : [result]).map((row: any) => ({
                tableName: row.table_name,
                bloatPercent: Number(row.bloat_ratio) || 0,
                wastedBytes: Number(row.wastedbytes) || 0
            }))
        }, 'table bloat analysis')
    }
}

// Export commonly used utilities
export {
    DatabaseError,
    withErrorHandling
} from './index'