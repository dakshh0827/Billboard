import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Helper function to get days until renewal
const getDaysUntilRenewal = (date: Date) => {
  const now = new Date()
  const renewal = new Date(date)
  const diffTime = renewal.getTime() - now.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return diffDays
}

export async function GET(request: NextRequest) {
  try {
    // Get userId from query params
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized - userId is required' },
        { status: 401 }
      )
    }

    // Fetch all subscriptions for the user
    const subscriptions = await prisma.subscription.findMany({
      where: { userId },
      orderBy: { cost: 'desc' },
    })

    // Calculate stats
    const totalSubscriptions = subscriptions.length
    const totalMonthlyCost = subscriptions.reduce((sum, sub) => sum + sub.cost, 0)
    const totalYearlyCost = totalMonthlyCost * 12

    // Get next 5 upcoming renewals
    const upcomingRenewals = subscriptions
      .filter(sub => getDaysUntilRenewal(sub.renewalDate) >= 0)
      .sort((a, b) => a.renewalDate.getTime() - b.renewalDate.getTime())
      .slice(0, 5)

    // Identify high-cost (>=$10) and low-usage (<=20%) subscriptions
    const highCostLowUsage = subscriptions
      .filter(sub => sub.cost >= 10 && sub.usagePercent <= 20)
      .sort((a, b) => b.cost - a.cost)
      .slice(0, 3)

    // Most expensive subscription
    const mostExpensive = subscriptions[0]
    
    // Highest usage subscription
    const highestUsage = [...subscriptions]
      .sort((a, b) => b.usagePercent - a.usagePercent)[0]
    
    // Data for Cost vs Usage Scatter Chart
    const usageCostData = subscriptions.map(sub => ({
      name: sub.name,
      cost: sub.cost,
      usage: sub.usagePercent,
      category: sub.category,
    })).slice(0, 10)

    return NextResponse.json({
      totalSubscriptions,
      totalMonthlyCost,
      totalYearlyCost,
      upcomingRenewals: upcomingRenewals.map(sub => ({
        id: sub.id,
        name: sub.name,
        cost: sub.cost,
        renewalDate: sub.renewalDate.toISOString(),
        isAutoRenew: sub.isAutoRenew,
      })),
      mostExpensive: mostExpensive ? {
        name: mostExpensive.name,
        cost: mostExpensive.cost,
        usage: mostExpensive.usagePercent
      } : null,
      highestUsage: highestUsage ? {
        name: highestUsage.name,
        cost: highestUsage.cost,
        usage: highestUsage.usagePercent
      } : null,
      highCostLowUsage: highCostLowUsage.map(sub => ({
        id: sub.id,
        name: sub.name,
        cost: sub.cost,
        usage: sub.usagePercent,
        category: sub.category,
      })),
      usageCostData
    })
  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch dashboard stats' },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}