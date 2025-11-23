"use client"

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DollarSign, ListChecks, TrendingUp, Clock } from 'lucide-react'
import { format } from 'date-fns'
import { Skeleton } from '@/components/ui/skeleton'

interface DashboardStatsData {
  totalSubscriptions: number
  totalMonthlyCost: number
  totalYearlyCost: number
  upcomingRenewals: {
    id: string
    name: string
    cost: number
    renewalDate: Date | string
    isAutoRenew: boolean
  }[]
}

interface DashboardStatsProps {
  data: DashboardStatsData | null
  loading: boolean
}

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

const StatCard: React.FC<{
  icon: React.ElementType
  title: string
  value: string
  description: string
  iconColor: string
}> = ({ icon: Icon, title, value, description, iconColor }) => (
  <Card className="flex flex-col p-4">
    <CardHeader className="flex flex-row items-center justify-between space-y-0 p-0 mb-3">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      <Icon className={`h-4 w-4 ${iconColor}`} />
    </CardHeader>
    <CardContent className="p-0">
      <div className="text-2xl font-bold">{value}</div>
      <p className="text-xs text-muted-foreground mt-1">{description}</p>
    </CardContent>
  </Card>
)

export function DashboardStats({ data, loading }: DashboardStatsProps) {
  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="flex flex-col p-4">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 p-0 mb-3">
                <Skeleton className="h-4 w-[100px]" />
                <Skeleton className="h-4 w-4" />
            </CardHeader>
            <CardContent className="p-0">
                <Skeleton className="h-8 w-[150px] mb-1" />
                <Skeleton className="h-3 w-[200px]" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  const nextRenewal = data?.upcomingRenewals[0]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatCard
        icon={ListChecks}
        title="Total Subscriptions"
        value={data?.totalSubscriptions.toString() ?? '0'}
        description="Active services being tracked"
        iconColor="text-blue-500"
      />
      <StatCard
        icon={DollarSign}
        title="Total Monthly Cost"
        value={formatCurrency(data?.totalMonthlyCost ?? 0)}
        description="Recurring monthly expenses"
        iconColor="text-green-500"
      />
      <StatCard
        icon={TrendingUp}
        title="Total Yearly Cost"
        value={formatCurrency(data?.totalYearlyCost ?? 0)}
        description="Projected annual spending"
        iconColor="text-purple-500"
      />
      <StatCard
        icon={Clock}
        title="Next Renewal"
        value={
          nextRenewal
            ? formatCurrency(nextRenewal.cost)
            : 'N/A'
        }
        description={
          nextRenewal
            ? `${nextRenewal.name} on ${format(new Date(nextRenewal.renewalDate), 'MMM dd')}`
            : 'No upcoming renewals'
        }
        iconColor="text-amber-500"
      />
    </div>
  )
}