"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertTriangle, CheckCircle, Crown, DollarSign, Lightbulb } from 'lucide-react'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

interface SuggestionData {
  mostExpensive: { name: string, cost: number, usage: number } | null
  highestUsage: { name: string, cost: number, usage: number } | null
  highCostLowUsage: { 
    id: string 
    name: string
    cost: number
    usage: number
    category: string 
  }[]
}

interface SuggestionsProps {
  data: SuggestionData | null
  loading: boolean
}

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

export function Suggestions({ data, loading }: SuggestionsProps) {
  if (loading || !data) {
    return (
        <Card className="col-span-1 lg:col-span-2">
            <CardHeader>
                <CardTitle>Insights & Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground">Loading suggestions...</p>
            </CardContent>
        </Card>
    )
  }

  const { mostExpensive, highestUsage, highCostLowUsage } = data

  return (
    <Card className="col-span-1 lg:col-span-2">
      <CardHeader>
        <div className='flex items-center gap-2'>
            <Lightbulb className='h-5 w-5 text-yellow-500' />
            <CardTitle className='text-lg font-medium'>Insights & Recommendations</CardTitle>
        </div>
        <CardDescription>
          Actionable advice to optimize your spending and usage.
        </CardDescription>
      </CardHeader>
      <CardContent className='space-y-4'>

        {/* Top Performer */}
        {highestUsage && (
            <div className="flex items-start gap-4 p-3 border rounded-lg bg-green-50/50 dark:bg-green-950/50">
                <CheckCircle className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
                <div>
                    <h3 className="font-semibold text-sm">Top Performer: {highestUsage.name}</h3>
                    <p className="text-sm text-muted-foreground">
                        Excellent value! This subscription has the highest usage at <Badge variant="secondary">{highestUsage.usage}%</Badge> for {formatCurrency(highestUsage.cost)}.
                    </p>
                </div>
            </div>
        )}

        {/* Most Expensive */}
        {mostExpensive && (
            <div className="flex items-start gap-4 p-3 border rounded-lg bg-blue-50/50 dark:bg-blue-950/50">
                <Crown className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                <div>
                    <h3 className="font-semibold text-sm">Cost Leader: {mostExpensive.name}</h3>
                    <p className="text-sm text-muted-foreground">
                        This is your most expensive subscription at <Badge variant="secondary">{formatCurrency(mostExpensive.cost)}/mo</Badge>. Review if the value justifies the cost.
                    </p>
                </div>
            </div>
        )}

        {/* High Cost, Low Usage Warning */}
        {highCostLowUsage.length > 0 && (
            <div className="p-4 border rounded-lg bg-yellow-50/50 dark:bg-yellow-950/50 space-y-3">
                <div className='flex items-center gap-3'>
                    <AlertTriangle className="h-5 w-5 text-yellow-600 shrink-0" />
                    <h3 className="font-semibold text-sm">Potential Waste Alert ({highCostLowUsage.length})</h3>
                </div>
                <ul className='list-disc pl-5 space-y-1 text-sm'>
                    {highCostLowUsage.map(sub => (
                        <li key={sub.id} className='flex justify-between items-center pr-2'>
                            <span className='text-muted-foreground'>
                                **{sub.name}** ({formatCurrency(sub.cost)}/mo) has low usage: <Badge variant="secondary">{sub.usage}%</Badge>
                            </span>
                            <Button 
                                variant="link" 
                                size="sm" 
                                className='h-auto p-0 text-yellow-600 dark:text-yellow-400' 
                                asChild
                            >
                                <Link href={`/subscriptions/${sub.id}/edit`}>Review</Link>
                            </Button>
                        </li>
                    ))}
                </ul>
            </div>
        )}

        {highCostLowUsage.length === 0 && (
            <div className="p-4 border rounded-lg bg-green-50/50 dark:bg-green-950/50">
                <div className='flex items-center gap-3'>
                    <DollarSign className="h-5 w-5 text-green-600 shrink-0" />
                    <h3 className="font-semibold text-sm text-green-700">Great Job!</h3>
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                    No subscriptions detected with high cost and low usage. You're getting good value for your money!
                </p>
            </div>
        )}
      </CardContent>
    </Card>
  )
}