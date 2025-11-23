'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { Loader2 } from 'lucide-react'

interface MonthlySpendingData {
  month: string
  amount: number
  subscriptions: number
}

interface MonthlySpendingChartProps {
  userId?: string
  className?: string
}

const chartConfig = {
  amount: {
    label: "Monthly Spending",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig

const MonthlySpendingChart: React.FC<MonthlySpendingChartProps> = ({ 
  userId, 
  className = '' 
}) => {
  const [data, setData] = useState<MonthlySpendingData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchMonthlyData = async () => {
      try {
        setLoading(true)
        const testUserId = userId || '686966521d0600d62c50471d'
        const response = await fetch(`/api/analytics/monthly_spending?userId=${testUserId}`)
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}))
          throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`)
        }
        
        const result = await response.json()
        setData(result.data || [])
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred')
      } finally {
        setLoading(false)
      }
    }

    fetchMonthlyData()
  }, [userId])

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(value / 100)
  }

  if (loading) {
    return (
      <Card className={className}>
        <CardContent className="flex items-center justify-center h-[300px]">
          <Loader2 className="h-8 w-8 animate-spin" />
        </CardContent>
      </Card>
    )
  }

  if (error || data.length === 0) {
    return (
      <Card className={className}>
        <CardContent className="flex items-center justify-center h-[300px] text-muted-foreground">
          <p>{error || "No spending data available"}</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-lg font-medium">Monthly Spending</CardTitle>
        <CardDescription>Track your subscription spending over time</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="min-h-[300px] w-full">
          <BarChart accessibilityLayer data={data}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              tickFormatter={(value) => value.slice(0, 3)}
            />
            <YAxis
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              tickFormatter={(value) => `$${(value / 100).toFixed(0)}`}
            />
            <ChartTooltip 
              content={
                <ChartTooltipContent 
                  formatter={(value) => [formatCurrency(value as number), 'Spending']}
                />
              } 
            />
            <Bar 
              dataKey="amount" 
              fill="var(--color-amount)" 
              radius={4}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export default MonthlySpendingChart
