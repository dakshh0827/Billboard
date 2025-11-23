// components/charts/CategorySpendingChart.tsx
'use client'

import React, { useEffect, useState } from 'react'
import { Pie, PieChart } from 'recharts'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'
import { Loader2, TrendingUp } from 'lucide-react'

interface CategoryData {
  category: string
  amount: number
  count: number
  percentage: number
  fill: string
}

interface CategorySpendingChartProps {
  userId?: string
  className?: string
}

// Chart configuration for shadcn charts
const chartConfig = {
  amount: {
    label: "Amount",
  },
  devtools: {
    label: "DevTools",
    color: "var(--chart-1)",
  },
  infra: {
    label: "Infrastructure", 
    color: "var(--chart-2)",
  },
  productivity: {
    label: "Productivity",
    color: "var(--chart-3)",
  },
  other: {
    label: "Other",
    color: "var(--chart-5)",
  },
} satisfies ChartConfig

const CategorySpendingChart: React.FC<CategorySpendingChartProps> = ({ 
  userId, 
  className = '' 
}) => {
  const [data, setData] = useState<CategoryData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [totalSpending, setTotalSpending] = useState(0)

  useEffect(() => {
    const fetchCategoryData = async () => {
      try {
        setLoading(true)
        console.log("frontend userID: ", userId);
        // For development/testing, you can hardcode a userId or get it from your auth system
        const testUserId = userId || '686966521d0600d62c50471d' // Replace with actual user ID
        const response = await fetch(`/api/analytics/category-spending?userId=${testUserId}`)
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}))
          throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`)
        }
        
        const result = await response.json()
        console.log("result: ", result);
        
        // Transform data to include fill colors from chartConfig
        const transformedData = (result.data || []).map((item: any) => ({
          ...item,
          fill: `var(--color-${item.category.toLowerCase()})`
        }))
        
        setData(transformedData)
        setTotalSpending(result.total || 0)
      } catch (err) {
        console.error('Fetch error:', err)
        setError(err instanceof Error ? err.message : 'An error occurred')
      } finally {
        setLoading(false)
      }
    }

    fetchCategoryData()
  }, [userId])

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(value / 100) // Assuming values are in cents
  }

  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-lg font-medium">Where Your Money Goes</CardTitle>
          <CardDescription className="text-sm">
            Category-wise spending breakdown
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-lg font-medium">Where Your Money Goes</CardTitle>
          <CardDescription>Category-wise spending breakdown</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-[300px] text-muted-foreground">
            <p>Error: {error}</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (data.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-lg font-medium">Where Your Money Goes</CardTitle>
          <CardDescription>Category-wise spending breakdown</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-[300px] text-muted-foreground">
            <p>No subscription data available</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="flex flex-col">
      <CardHeader className="items-center pb-0">
        <CardTitle className="text-lg font-medium">Where Your Money Goes</CardTitle>
        <CardDescription>
          Total monthly spending: {formatCurrency(totalSpending)}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square max-h-[250px]"
        >
          <PieChart>
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent 
                  hideLabel 
                  formatter={(value, name, item) => (
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <div 
                          className="h-2.5 w-2.5 shrink-0 rounded-[2px]" 
                          style={{ backgroundColor: item.payload.fill }}
                        />
                        <span className="font-medium">
                          {chartConfig[item.payload.category as keyof typeof chartConfig]?.label || item.payload.category}
                        </span>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Amount: <span className="font-medium text-foreground">{formatCurrency(value as number)}</span>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Subscriptions: <span className="font-medium text-foreground">{item.payload.count}</span>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Percentage: <span className="font-medium text-foreground">{item.payload.percentage.toFixed(1)}%</span>
                      </div>
                    </div>
                  )}
                />
              }
            />
            <Pie data={data} dataKey="amount" nameKey="category" />
          </PieChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col gap-2 text-sm">
        <div className="flex items-center gap-2 leading-none font-medium">
          Monthly subscription spending <TrendingUp className="h-4 w-4" />
        </div>
        <div className="text-muted-foreground leading-none">
          Showing active subscriptions and their costs
        </div>
        
        {/* Category breakdown list */}
        <div className="mt-4 space-y-2 w-full">
          {data.map((item) => (
            <div key={item.category} className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: item.fill }}
                />
                <span className="text-sm font-medium">
                  {chartConfig[item.category as keyof typeof chartConfig]?.label || item.category}
                </span>
                <span className="text-xs text-muted-foreground">({item.count} subs)</span>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium">{formatCurrency(item.amount)}</div>
                <div className="text-xs text-muted-foreground">{item.percentage.toFixed(1)}%</div>
              </div>
            </div>
          ))}
        </div>
      </CardFooter>
    </Card>
  )
}

export default CategorySpendingChart