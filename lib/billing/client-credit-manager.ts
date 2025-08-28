/**
 * Client-side credit management system
 * Handles credit checking for navigation and UI state management
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { FREE_TIER } from './plans';

export interface CreditStatus {
    creditsRemaining: number;
    totalCredits: number;
    nextResetDate: Date | null;
    daysUntilReset: number;
    canGenerate: boolean;
    isLoading: boolean;
    error?: string;
}

export interface GenerationCapability {
    canGenerate: boolean;
    creditsRemaining: number;
    reason?: string;
}

class ClientCreditManager {
    private static instance: ClientCreditManager;
    private cache: Map<string, { data: any; timestamp: number }> = new Map();
    private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
    private listeners: Set<(status: CreditStatus) => void> = new Set();

    static getInstance(): ClientCreditManager {
        if (!ClientCreditManager.instance) {
            ClientCreditManager.instance = new ClientCreditManager();
        }
        return ClientCreditManager.instance;
    }

    /**
     * Get cached data if available and not expired
     */
    private getCachedData(key: string): any | null {
        const cached = this.cache.get(key);
        if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
            return cached.data;
        }
        return null;
    }

    /**
     * Set cached data with timestamp
     */
    private setCachedData(key: string, data: any): void {
        this.cache.set(key, { data, timestamp: Date.now() });
    }

    /**
     * Fetch user credits with caching
     */
    async fetchCredits(): Promise<CreditStatus> {
        const cacheKey = 'user-credits';
        const cached = this.getCachedData(cacheKey);

        if (cached) {
            return cached;
        }

        try {
            const response = await fetch('/api/billing/credits', {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const result = await response.json();

            if (!result.success) {
                throw new Error(result.error || 'Failed to fetch credits');
            }

            const creditStatus: CreditStatus = {
                ...result.data,
                nextResetDate: result.data.nextResetDate ? new Date(result.data.nextResetDate) : null,
                canGenerate: result.data.creditsRemaining > 0,
                isLoading: false
            };

            this.setCachedData(cacheKey, creditStatus);
            this.notifyListeners(creditStatus);

            return creditStatus;
        } catch (error) {
            console.error('Error fetching credits:', error);

            // Return fallback status based on free tier
            const fallbackStatus: CreditStatus = {
                creditsRemaining: 0,
                totalCredits: FREE_TIER.generationLimit,
                nextResetDate: null,
                daysUntilReset: 0,
                canGenerate: false,
                isLoading: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            };

            return fallbackStatus;
        }
    }

    /**
     * Check if user can generate content
     */
    async checkGenerationCapability(): Promise<GenerationCapability> {
        const cacheKey = 'generation-capability';
        const cached = this.getCachedData(cacheKey);

        if (cached) {
            return cached;
        }

        try {
            const response = await fetch('/api/billing/credits', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const result = await response.json();

            if (!result.success) {
                throw new Error(result.error || 'Failed to check generation capability');
            }

            const capability: GenerationCapability = result.data;
            this.setCachedData(cacheKey, capability);

            return capability;
        } catch (error) {
            console.error('Error checking generation capability:', error);

            // Return conservative fallback
            return {
                canGenerate: false,
                creditsRemaining: 0,
                reason: 'Unable to check credits'
            };
        }
    }

    /**
     * Invalidate cache (call after credit-consuming operations)
     */
    invalidateCache(): void {
        this.cache.clear();
    }

    /**
     * Subscribe to credit status changes
     */
    subscribe(listener: (status: CreditStatus) => void): () => void {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    }

    /**
     * Notify all listeners of credit status changes
     */
    private notifyListeners(status: CreditStatus): void {
        this.listeners.forEach(listener => listener(status));
    }

    /**
     * Refresh credits and notify listeners
     */
    async refreshCredits(): Promise<void> {
        this.invalidateCache();
        await this.fetchCredits();
    }
}

/**
 * React hook for credit management
 */
export function useCredits() {
    const [creditStatus, setCreditStatus] = useState<CreditStatus>({
        creditsRemaining: 0,
        totalCredits: FREE_TIER.generationLimit,
        nextResetDate: null,
        daysUntilReset: 0,
        canGenerate: false,
        isLoading: true
    });

    const manager = ClientCreditManager.getInstance();

    const fetchCredits = useCallback(async () => {
        setCreditStatus(prev => ({ ...prev, isLoading: true }));
        const status = await manager.fetchCredits();
        setCreditStatus(status);
    }, [manager]);

    const checkCanGenerate = useCallback(async () => {
        return await manager.checkGenerationCapability();
    }, [manager]);

    const refreshCredits = useCallback(async () => {
        await manager.refreshCredits();
    }, [manager]);

    const invalidateCache = useCallback(() => {
        manager.invalidateCache();
    }, [manager]);

    useEffect(() => {
        // Initial fetch
        fetchCredits();

        // Subscribe to changes
        const unsubscribe = manager.subscribe(setCreditStatus);

        return unsubscribe;
    }, [fetchCredits, manager]);

    return {
        creditStatus,
        fetchCredits,
        checkCanGenerate,
        refreshCredits,
        invalidateCache,
        isLoading: creditStatus.isLoading
    };
}

/**
 * Hook for checking credits before navigation or operations
 */
export function useCreditCheck() {
    const { checkCanGenerate, invalidateCache } = useCredits();

    const checkBeforeOperation = useCallback(async (operationType: string = 'generation') => {
        console.log(`Checking credits before ${operationType}...`);
        const capability = await checkCanGenerate();

        if (!capability.canGenerate) {
            console.warn(`Cannot perform ${operationType}: ${capability.reason}`);
            return {
                allowed: false,
                reason: capability.reason || 'Insufficient credits'
            };
        }

        return { allowed: true };
    }, [checkCanGenerate]);

    const markOperationComplete = useCallback(() => {
        // Invalidate cache after successful operation
        invalidateCache();
    }, [invalidateCache]);

    return {
        checkBeforeOperation,
        markOperationComplete
    };
}

export default ClientCreditManager;