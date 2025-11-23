// app/api/analytics/category-spending/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    // Get userId from query params - for now we'll make it optional for testing
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    console.log("reached api: ", userId);
    // For development/testing - remove this in production
    if (!userId) {
      console.log('No userId provided, this should be handled by authentication in production')
      // You can either return demo data or require authentication
      // For now, let's return an error but with more helpful message
      return NextResponse.json(
        { 
          error: 'User authentication required',
          message: 'Please ensure you are logged in or pass a userId parameter'
        }, 
        { status: 401 }
      )
    }
    console.log("reached subs");

    // Fetch subscriptions grouped by category
    const subscriptions = await prisma.subscription.findMany({
      where: {
        userId: userId,
      },
      select: {
        category: true,
        cost: true,
      },
    })
    console.log('Fetched subscriptions:', subscriptions)

    if (subscriptions.length === 0) {
      return NextResponse.json({
        data: [],
        total: 0,
      })
    }

    // Group by category and calculate totals
    const categoryTotals = subscriptions.reduce((acc, sub) => {
      const category = sub.category
      if (!acc[category]) {
        acc[category] = {
          amount: 0,
          count: 0,
        }
      }
      acc[category].amount += sub.cost
      acc[category].count += 1
      return acc
    }, {} as Record<string, { amount: number; count: number }>)

    // Calculate total spending
    const totalSpending = Object.values(categoryTotals).reduce(
      (sum, category) => sum + category.amount,
      0
    )

    // Format data for the chart
    const chartData = Object.entries(categoryTotals).map(([category, data]) => ({
      category,
      amount: data.amount,
      count: data.count,
      percentage: (data.amount / totalSpending) * 100,
    }))

    // Sort by amount (highest first)
    chartData.sort((a, b) => b.amount - a.amount)

    return NextResponse.json({
      data: chartData,
      total: totalSpending,
    })

  } catch (error) {
    console.error('Error fetching category spending data:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}