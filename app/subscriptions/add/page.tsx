"use client"

import { SubscriptionForm } from '@/components/ManageSubcriptions'
import { showError } from '@/lib/toast'
import { useSubscriptionStore } from '@/stores/subscriptionStore'

export default function AddSubscriptionPage() {
  const { addSubscription } = useSubscriptionStore();
  const handleSubmit = async (data: any) => {
    try {
      const response = await fetch('/api/subscriptions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...data,
          renewalDate: data.renewalDate.toISOString(),
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create subscription')
      }

      const newSub = await response.json()
      addSubscription(newSub)

      return newSub
    } catch (error) {
      showError(error instanceof Error ? error.message : 'Failed to create subscription')
      throw error
    }
  }

  return (
    <div className="container mx-auto py-8">
      <SubscriptionForm onSubmit={handleSubmit} />
    </div>
  )
}
