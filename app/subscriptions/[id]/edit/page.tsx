"use client"

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { SubscriptionForm } from '@/components/ManageSubcriptions'
import { Loader2, Check, X, CreditCard, AlertCircle } from 'lucide-react'

type Subscription = {
  id: string;
  name: string;
  cost: number;
  renewalDate: Date | string;
  isPaid: boolean;
  isAutoRenew: boolean;
  updatedAt?: string;
};

export default function EditSubscriptionPage() {
  const params = useParams();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingPayment, setUpdatingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [paymentSuccess, setPaymentSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetchSubscription()
  }, [params.id])

  const fetchSubscription = async () => {
    try {
      const response = await fetch(`/api/subscriptions/${params.id}`)
      if (response.ok) {
        const data = await response.json()
        setSubscription({
          ...data,
          renewalDate: new Date(data.renewalDate),
        })
      }
    } catch (error) {
      console.error('Error fetching subscription:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (data: any) => {
    const response = await fetch(`/api/subscriptions/${params.id}`, {
      method: 'PUT',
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
      throw new Error(error.error || 'Failed to update subscription')
    }

    const updatedSubscription = await response.json()
    
    // Update local state with the updated subscription
    setSubscription({
      ...updatedSubscription,
      renewalDate: new Date(updatedSubscription.renewalDate),
    })

    return updatedSubscription
  }

  const updatePaymentStatus = async (isPaid: boolean) => {
    // Double-check that this is not an auto-renewing subscription
    if (subscription?.isAutoRenew) {
      setPaymentError('Cannot manually mark payment status for auto-renewing subscriptions')
      return
    }

    try {
      setUpdatingPayment(true)
      setPaymentError(null)
      setPaymentSuccess(null)

      const response = await fetch(`/api/subscriptions/${params.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isPaid }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to update payment status')
      }

      const result = await response.json()
      
      // Update the subscription in the local state
      setSubscription(prev => prev
        ? {
            ...prev,
            isPaid,
            updatedAt: new Date().toISOString()
          }
        : null
      )

      setPaymentSuccess(`Subscription marked as ${isPaid ? 'paid' : 'unpaid'}`)
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setPaymentSuccess(null)
      }, 3000)

    } catch (err) {
      setPaymentError(
        err instanceof Error ? err.message : 'An unexpected error occurred'
      )
      
      // Clear error message after 5 seconds
      setTimeout(() => {
        setPaymentError(null)
      }, 5000)
    } finally {
      setUpdatingPayment(false)
    }
  }

  interface FormatCurrencyOptions {
    style: 'currency';
    currency: string;
  }

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    } as FormatCurrencyOptions).format(amount)
  }

  interface FormatDateOptions {
    year: 'numeric';
    month: 'short' | 'long' | 'numeric' | '2-digit';
    day: 'numeric' | '2-digit';
  }

  const formatDate = (dateString: string | Date): string => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    } as FormatDateOptions)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!subscription) {
    return <div>Subscription not found</div>
  }

  return (
    <div className="container mx-auto py-8">
      {/* Payment Status Section */}
      <div className="mb-8 bg-white rounded-lg shadow-md border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <CreditCard className="w-6 h-6 text-gray-600" />
            <h2 className="text-xl font-semibold text-gray-900">Payment Status</h2>
          </div>
          <div className="flex items-center gap-2">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              subscription.isPaid 
                ? 'bg-green-100 text-green-800' 
                : 'bg-red-100 text-red-800'
            }`}>
              {subscription.isPaid ? 'Paid' : 'Unpaid'}
            </span>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <div>
            <p className="text-sm text-gray-600 mb-1">Subscription Name</p>
            <p className="font-semibold text-gray-900">{subscription.name}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Cost</p>
            <p className="font-semibold text-gray-900">{formatCurrency(subscription.cost)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Renewal Date</p>
            <p className="font-semibold text-gray-900">{formatDate(subscription.renewalDate)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Auto-Renew</p>
            <p className="font-semibold text-gray-900">{subscription.isAutoRenew ? 'Yes' : 'No'}</p>
          </div>
        </div>

        {/* Payment Status Messages */}
        {paymentError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center">
            <AlertCircle className="w-5 h-5 text-red-500 mr-2 flex-shrink-0" />
            <span className="text-red-700">{paymentError}</span>
          </div>
        )}

        {paymentSuccess && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center">
            <Check className="w-5 h-5 text-green-500 mr-2 flex-shrink-0" />
            <span className="text-green-700">{paymentSuccess}</span>
          </div>
        )}

        {/* Payment Action Buttons */}
        {subscription.isAutoRenew ? (
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-blue-800 text-sm">
              <strong>Auto-Renew Enabled:</strong> Payment status is managed automatically for this subscription.
            </p>
          </div>
        ) : (
          <div className="flex gap-3">
            <button
              onClick={() => updatePaymentStatus(true)}
              disabled={updatingPayment || subscription.isPaid}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                subscription.isPaid
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : updatingPayment
                  ? 'bg-green-400 text-white cursor-not-allowed'
                  : 'bg-green-600 text-white hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2'
              }`}
            >
              {updatingPayment ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Check className="w-4 h-4" />
              )}
              Mark as Paid
            </button>

            <button
              onClick={() => updatePaymentStatus(false)}
              disabled={updatingPayment || !subscription.isPaid}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                !subscription.isPaid
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : updatingPayment
                  ? 'bg-red-400 text-white cursor-not-allowed'
                  : 'bg-red-600 text-white hover:bg-red-700 focus:ring-2 focus:ring-red-500 focus:ring-offset-2'
              }`}
            >
              {updatingPayment ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <X className="w-4 h-4" />
              )}
              Mark as Unpaid
            </button>
          </div>
        )}
      </div>

      {/* Subscription Form */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Edit Subscription Details</h2>
        <SubscriptionForm
          subscription={
            subscription
              ? {
                  id: subscription.id,
                  name: subscription.name,
                  cost: subscription.cost,
                  renewalDate: subscription.renewalDate instanceof Date
                    ? subscription.renewalDate
                    : new Date(subscription.renewalDate),
                  isAutoRenew: subscription.isAutoRenew,
                  category:
                    (subscription as any).category && ["OTHER", "DEVTOOLS", "INFRA", "PRODUCTIVITY"].includes((subscription as any).category)
                      ? (subscription as any).category
                      : "OTHER",
                  usagePercent: typeof (subscription as any).usagePercent === "number"
                    ? (subscription as any).usagePercent
                    : 0,
                  description: (subscription as any).description,
                  website: (subscription as any).website,
                }
              : undefined
          }
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  )
}