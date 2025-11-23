"use client"

import { useEffect, useState } from 'react'
import { SubscriptionsTable } from '@/components/SubscriptionTable'
import { Loader2 } from 'lucide-react'
import { useSubscriptionStore } from '@/stores/subscriptionStore'
import { showError, showSuccess } from '@/lib/toast'

interface Subscription {
  id: string
  name: string
  cost: number
  category: 'DEVTOOLS' | 'INFRA' | 'PRODUCTIVITY' | 'OTHER'
  renewalDate: Date
  isAutoRenew: boolean
  usagePercent: number
  description?: string
  website?: string
  createdAt: Date
  updatedAt: Date
  isPaid: boolean
}

export default function SubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [loading, setLoading] = useState(true)
  const { 
    removeSubscription, 
    removeMultipleSubscriptions, 
    markAsPaid, 
    markAsUnpaid, 
    togglePaymentStatus 
  } = useSubscriptionStore()

  useEffect(() => {
    fetchSubscriptions()
  }, [])

  const fetchSubscriptions = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/subscriptions')
      if (response.ok) {
        const data = await response.json()
        setSubscriptions(
          data.map((sub: any) => ({
            ...sub,
            renewalDate: new Date(sub.renewalDate),
            createdAt: new Date(sub.createdAt),
            updatedAt: new Date(sub.updatedAt),
            isPaid: sub.isPaid === true ? true : false,
          }))
        )
      } else {
        throw new Error('Failed to fetch subscriptions')
      }
    } catch (error) {
      console.error('Error fetching subscriptions:', error)
      showError('Failed to load subscriptions. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/subscriptions/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setSubscriptions((prev) => prev.filter((sub) => sub.id !== id))
        removeSubscription(id)
        showSuccess('Subscription deleted successfully')
      } else {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Failed to delete subscription')
      }
    } catch (err) {
      console.error('Delete error:', err)
      showError(err instanceof Error ? err.message : 'Error deleting subscription')
      throw err // Re-throw to let the component handle the error state
    }
  }

  const handleBulkDelete = async (ids: string[]) => {
    try {
      // Create an array of delete promises
      const deletePromises = ids.map(id => 
        fetch(`/api/subscriptions/${id}`, {
          method: 'DELETE',
        }).then(response => {
          if (!response.ok) {
            throw new Error(`Failed to delete subscription ${id}`)
          }
          return id
        })
      )

      // Wait for all deletions to complete
      const deletedIds = await Promise.all(deletePromises)
      
      // Update local state
      setSubscriptions((prev) => prev.filter((sub) => !deletedIds.includes(sub.id)))
      
      // Update store
      removeMultipleSubscriptions(deletedIds)
      
      showSuccess(`Successfully deleted ${deletedIds.length} subscription(s)`)
    } catch (err) {
      console.error('Bulk delete error:', err)
      showError('Some subscriptions could not be deleted. Please try again.')
      
      // Refresh the list to ensure consistency
      await fetchSubscriptions()
      throw err
    }
  }

  const handleMarkAsPaid = async (id: string) => {
    try {
      await markAsPaid(id)
      // Update local state
      setSubscriptions(prev => 
        prev.map(sub => 
          sub.id === id ? { ...sub, isPaid: true } : sub
        )
      )
      showSuccess('Subscription marked as paid')
    } catch (err) {
      console.error('Mark as paid error:', err)
      showError(err instanceof Error ? err.message : 'Failed to mark subscription as paid')
    }
  }

  const handleMarkAsUnpaid = async (id: string) => {
    try {
      await markAsUnpaid(id)
      // Update local state
      setSubscriptions(prev => 
        prev.map(sub => 
          sub.id === id ? { ...sub, isPaid: false } : sub
        )
      )
      showSuccess('Subscription marked as unpaid')
    } catch (err) {
      console.error('Mark as unpaid error:', err)
      showError(err instanceof Error ? err.message : 'Failed to mark subscription as unpaid')
    }
  }

  const handleTogglePaymentStatus = async (id: string) => {
    try {
      const subscription = subscriptions.find(sub => sub.id === id)
      if (!subscription) {
        throw new Error('Subscription not found')
      }

      await togglePaymentStatus(id)
      
      // Update local state
      setSubscriptions(prev => 
        prev.map(sub => 
          sub.id === id ? { ...sub, isPaid: !sub.isPaid } : sub
        )
      )
      
      const newStatus = !subscription.isPaid
      showSuccess(`Subscription marked as ${newStatus ? 'paid' : 'unpaid'}`)
    } catch (err) {
      console.error('Toggle payment status error:', err)
      showError(err instanceof Error ? err.message : 'Failed to update payment status')
    }
  }

  const handleRefresh = async () => {
    await fetchSubscriptions()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading subscriptions...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8">
      <SubscriptionsTable 
        subscriptions={subscriptions} 
        onDelete={handleDelete}
        onBulkDelete={handleBulkDelete}
        onRefresh={handleRefresh}
        onMarkAsPaid={handleMarkAsPaid}
        onMarkAsUnpaid={handleMarkAsUnpaid}
        onTogglePaymentStatus={handleTogglePaymentStatus}
      />
    </div>
  )
}