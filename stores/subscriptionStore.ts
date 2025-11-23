import { create } from 'zustand'

interface Subscription {
    id: string | number
    name: string
    cost?: number
    category?: 'DEVTOOLS' | 'INFRA' | 'PRODUCTIVITY' | 'OTHER'
    renewalDate?: Date
    isAutoRenew?: boolean
    usagePercent?: number
    description?: string
    website?: string
    createdAt?: Date
    updatedAt?: Date
    isPaid?: boolean
}

interface SubscriptionStore {
    subscriptions: Subscription[]
    loading: boolean
    error: string | null
    fetchSubscriptions: () => Promise<void>
    addSubscription: (sub: Subscription) => void
    updateSubscription: (id: string | number, updates: Partial<Subscription>) => void
    removeSubscription: (id: string | number) => void
    removeMultipleSubscriptions: (ids: (string | number)[]) => void
    clearSubscriptions: () => void
    setLoading: (loading: boolean) => void
    setError: (error: string | null) => void
    getSubscriptionById: (id: string | number) => Subscription | undefined
    getSubscriptionsByCategory: (category: string) => Subscription[]
    getTotalMonthlyCost: () => number
    getTotalYearlyCost: () => number
    getExpiringSoon: (days?: number) => Subscription[]
    getOverdue: () => Subscription[]
    // New payment status methods
    markAsPaid: (id: string | number) => Promise<void>
    markAsUnpaid: (id: string | number) => Promise<void>
    togglePaymentStatus: (id: string | number) => Promise<void>
}

export const useSubscriptionStore = create<SubscriptionStore>((set, get) => ({
    subscriptions: [],
    loading: true,
    error: null,

    fetchSubscriptions: async (): Promise<void> => {
        set({ loading: true, error: null })
        try {
            const res: Response = await fetch('/api/subscriptions')
            if (!res.ok) {
                throw new Error(`Failed to fetch subscriptions: ${res.status} ${res.statusText}`)
            }
            const data: Subscription[] = await res.json()
            set({ 
                subscriptions: data, 
                loading: false,
                error: null 
            })
        } catch (err) {
            console.error('Error fetching subscriptions:', err)
            const errorMessage = err instanceof Error ? err.message : 'Failed to fetch subscriptions'
            set({ 
                loading: false, 
                error: errorMessage 
            })
        }
    },

    addSubscription: (sub: Subscription): void =>
        set((state: SubscriptionStore) => {
            // Remove any existing subscription with the same ID, then add the new one
            const filtered = state.subscriptions.filter((s) => s.id !== sub.id)
            return { 
                subscriptions: [sub, ...filtered],
                error: null 
            }
        }),

    updateSubscription: (id: string | number, updates: Partial<Subscription>): void =>
        set((state: SubscriptionStore) => ({
            subscriptions: state.subscriptions.map((sub) =>
                sub.id === id ? { ...sub, ...updates } : sub
            ),
            error: null
        })),

    removeSubscription: (id: string | number): void =>
        set((state: SubscriptionStore) => ({
            subscriptions: state.subscriptions.filter((sub) => sub.id !== id),
            error: null
        })),

    removeMultipleSubscriptions: (ids: (string | number)[]): void =>
        set((state: SubscriptionStore) => ({
            subscriptions: state.subscriptions.filter((sub) => !ids.includes(sub.id)),
            error: null
        })),

    clearSubscriptions: (): void =>
        set({ 
            subscriptions: [], 
            error: null 
        }),

    setLoading: (loading: boolean): void =>
        set({ loading }),

    setError: (error: string | null): void =>
        set({ error }),

    // New payment status methods
    markAsPaid: async (id: string | number): Promise<void> => {
        try {
            const response = await fetch(`/api/subscriptions/${id}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ isPaid: true }),
            })

            if (!response.ok) {
                const errorData = await response.json()
                throw new Error(errorData.error || 'Failed to mark subscription as paid')
            }

            // Update local state
            set((state: SubscriptionStore) => ({
                subscriptions: state.subscriptions.map((sub) =>
                    sub.id === id ? { ...sub, isPaid: true } : sub
                ),
                error: null
            }))
        } catch (err) {
            console.error('Error marking subscription as paid:', err)
            const errorMessage = err instanceof Error ? err.message : 'Failed to mark subscription as paid'
            set({ error: errorMessage })
            throw err
        }
    },

    markAsUnpaid: async (id: string | number): Promise<void> => {
        try {
            const response = await fetch(`/api/subscriptions/${id}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ isPaid: false }),
            })

            if (!response.ok) {
                const errorData = await response.json()
                throw new Error(errorData.error || 'Failed to mark subscription as unpaid')
            }

            // Update local state
            set((state: SubscriptionStore) => ({
                subscriptions: state.subscriptions.map((sub) =>
                    sub.id === id ? { ...sub, isPaid: false } : sub
                ),
                error: null
            }))
        } catch (err) {
            console.error('Error marking subscription as unpaid:', err)
            const errorMessage = err instanceof Error ? err.message : 'Failed to mark subscription as unpaid'
            set({ error: errorMessage })
            throw err
        }
    },

    togglePaymentStatus: async (id: string | number): Promise<void> => {
        const subscription = get().getSubscriptionById(id)
        if (!subscription) {
            throw new Error('Subscription not found')
        }

        const newStatus = !subscription.isPaid
        try {
            const response = await fetch(`/api/subscriptions/${id}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ isPaid: newStatus }),
            })

            if (!response.ok) {
                const errorData = await response.json()
                throw new Error(errorData.error || 'Failed to update payment status')
            }

            // Update local state
            set((state: SubscriptionStore) => ({
                subscriptions: state.subscriptions.map((sub) =>
                    sub.id === id ? { ...sub, isPaid: newStatus } : sub
                ),
                error: null
            }))
        } catch (err) {
            console.error('Error toggling payment status:', err)
            const errorMessage = err instanceof Error ? err.message : 'Failed to update payment status'
            set({ error: errorMessage })
            throw err
        }
    },

    // Utility functions
    getSubscriptionById: (id: string | number): Subscription | undefined => {
        const state = get()
        return state.subscriptions.find((sub) => sub.id === id)
    },

    getSubscriptionsByCategory: (category: string): Subscription[] => {
        const state = get()
        if (category === 'all') return state.subscriptions
        return state.subscriptions.filter((sub) => sub.category === category)
    },

    getTotalMonthlyCost: (): number => {
        const state = get()
        return state.subscriptions.reduce((total, sub) => total + (sub.cost || 0), 0)
    },

    getTotalYearlyCost: (): number => {
        const monthlyCost = get().getTotalMonthlyCost()
        return monthlyCost * 12
    },

    getExpiringSoon: (days: number = 7): Subscription[] => {
        const state = get()
        const now = new Date()
        const cutoffDate = new Date(now.getTime() + (days * 24 * 60 * 60 * 1000))
        
        return state.subscriptions.filter((sub) => {
            if (!sub.renewalDate) return false
            const renewalDate = new Date(sub.renewalDate)
            return renewalDate <= cutoffDate && renewalDate > now
        })
    },

    getOverdue: (): Subscription[] => {
        const state = get()
        const now = new Date()
        
        return state.subscriptions.filter((sub) => {
            if (!sub.renewalDate) return false
            const renewalDate = new Date(sub.renewalDate)
            return renewalDate < now
        })
    },
}))

// Additional hook for computed values
export const useSubscriptionStats = () => {
    const { subscriptions, getTotalMonthlyCost, getTotalYearlyCost, getExpiringSoon, getOverdue } = useSubscriptionStore()
    
    return {
        totalSubscriptions: subscriptions.length,
        totalMonthlyCost: getTotalMonthlyCost(),
        totalYearlyCost: getTotalYearlyCost(),
        expiringSoon: getExpiringSoon(),
        overdue: getOverdue(),
        categoryBreakdown: subscriptions.reduce((acc, sub) => {
            const category = sub.category || 'OTHER'
            acc[category] = (acc[category] || 0) + 1
            return acc
        }, {} as Record<string, number>),
        costByCategory: subscriptions.reduce((acc, sub) => {
            const category = sub.category || 'OTHER'
            acc[category] = (acc[category] || 0) + (sub.cost || 0)
            return acc
        }, {} as Record<string, number>),
    }
}

// Hook for subscription management actions
export const useSubscriptionActions = () => {
    const { 
        addSubscription, 
        updateSubscription, 
        removeSubscription, 
        removeMultipleSubscriptions,
        clearSubscriptions,
        fetchSubscriptions,
        markAsPaid,
        markAsUnpaid,
        togglePaymentStatus
    } = useSubscriptionStore()
    
    return {
        addSubscription,
        updateSubscription,
        removeSubscription,
        removeMultipleSubscriptions,
        clearSubscriptions,
        fetchSubscriptions,
        markAsPaid,
        markAsUnpaid,
        togglePaymentStatus,
        
        // Bulk operations
        bulkUpdate: (updates: Array<{ id: string | number; data: Partial<Subscription> }>) => {
            updates.forEach(({ id, data }) => updateSubscription(id, data))
        },
        
        // Category operations
        removeByCategory: (category: string) => {
            const subscriptions = useSubscriptionStore.getState().subscriptions
            const idsToRemove = subscriptions
                .filter(sub => sub.category === category)
                .map(sub => sub.id)
            removeMultipleSubscriptions(idsToRemove)
        },
        
        // Auto-renew operations
        toggleAutoRenew: (id: string | number) => {
            const subscription = useSubscriptionStore.getState().getSubscriptionById(id)
            if (subscription) {
                updateSubscription(id, { isAutoRenew: !subscription.isAutoRenew })
            }
        },
        
        bulkToggleAutoRenew: (ids: (string | number)[], enable: boolean) => {
            ids.forEach(id => updateSubscription(id, { isAutoRenew: enable }))
        },
    }
}