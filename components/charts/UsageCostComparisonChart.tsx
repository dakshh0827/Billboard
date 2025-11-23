"use client"

import * as React from "react"
import { CartesianGrid, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis } from "recharts"
import { ChartConfig, ChartContainer, ChartTooltipContent } from "@/components/ui/chart"
import { Card, CardContent, CardDescription, CardHeader, CardTitle }
from '@/components/ui/card'
import { Loader2 } from 'lucide-react'

interface UsageCostData {
  name: string
  cost: number
  usage: number
  category: string
}

interface UsageCostComparisonChartProps {
  data: UsageCostData[]
  loading: boolean
}

const chartConfig = {
  cost: {
    label: "Monthly Cost ($)",
    color: "hsl(var(--primary))",
  },
  usage: {
    label: "Usage (%)",
    color: "hsl(var(--accent))",
  },
  // Reusing existing colors for categories
  DEVTOOLS: { color: "var(--chart-1)", label: "Development Tools" },
  INFRA: { color: "var(--chart-2)", label: "Infrastructure" },
  PRODUCTIVITY: { color: "var(--chart-3)", label: "Productivity" },
  OTHER: { color: "var(--chart-5)", label: "Other" },
} satisfies ChartConfig

const UsageCostComparisonChart: React.FC<UsageCostComparisonChartProps> = ({ 
  data, 
  loading 
}) => {
  const chartData = data.map(item => ({
    ...item,
    fill: chartConfig[item.category as keyof typeof chartConfig]?.color || chartConfig.OTHER.color,
    cost_scaled: item.cost * 10, // Scale cost for visual size difference
  }))

  const maxCost = Math.max(...chartData.map(d => d.cost), 0)
  const maxUsage = 100

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-[300px]">
          <Loader2 className="h-8 w-8 animate-spin" />
        </CardContent>
      </Card>
    )
  }
  
  if (data.length === 0) {
      return (
        <Card className='lg:col-span-2'>
          <CardHeader>
            <CardTitle className="text-lg font-medium">Cost vs. Usage</CardTitle>
            <CardDescription>
              Visualize subscriptions by cost and usage percentage.
            </CardDescription>
          </CardHeader>
          <CardContent className='h-[300px] flex items-center justify-center'>
            <p className="text-muted-foreground">Add subscriptions to see this chart.</p>
          </CardContent>
        </Card>
      )
  }

  return (
    <Card className="col-span-1 lg:col-span-2">
      <CardHeader>
        <CardTitle className="text-lg font-medium">Cost vs. Usage</CardTitle>
        <CardDescription>
          Visualize subscriptions by **Cost (Y-axis/Dot Size)** and **Usage (X-axis)** to identify value.
        </CardDescription>
      </CardHeader>
      <CardContent className="pb-4">
        <ChartContainer
          config={chartConfig}
          className="aspect-square w-full max-h-[400px]"
        >
          <ScatterChart
            margin={{ left: 20, right: 20, top: 20, bottom: 20 }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              type="number"
              dataKey="usage"
              name="Usage"
              unit="%"
              domain={[0, maxUsage]}
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              padding={{ left: 20, right: 20 }}
            />
            <YAxis
              type="number"
              dataKey="cost"
              name="Cost"
              unit="$"
              domain={[0, maxCost * 1.2]}
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              tickFormatter={(value) => `$${value.toFixed(0)}`}
            />
            <ZAxis
              type="number"
              dataKey="cost_scaled"
              range={[50, 400]} // Size range for dots
            />
            <Tooltip
              cursor={{ strokeDasharray: "3 3" }}
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null
                const item = payload[0].payload as UsageCostData;
                return (
                  <div className="w-48 rounded-lg border bg-background p-2 shadow-md">
                    <p className="font-semibold text-sm">{item.name}</p>
                    <p className="text-sm text-muted-foreground">Monthly Cost: ${item.cost.toFixed(2)}</p>
                    <p className="text-sm text-muted-foreground">Usage: {item.usage}%</p>
                    <p className="text-sm text-muted-foreground">Category: {item.category}</p>
                  </div>
                )
              }}
            />
            <Scatter
              data={chartData}
              fill="var(--color-category)"
            />
          </ScatterChart>
        </ChartContainer>
        <div className="flex justify-center text-sm text-muted-foreground mt-4">
            <span className="font-semibold">Subscriptions in the top-left quadrant (high cost, low usage) are candidates for cancellation or downgrade.</span>
        </div>
      </CardContent>
    </Card>
  )
}

export default UsageCostComparisonChart