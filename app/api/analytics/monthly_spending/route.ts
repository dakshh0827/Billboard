// app/api/analytics/monthly-spending/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    // Get userId from query params
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    console.log("Monthly spending API reached with userId:", userId)

    // Check if userId is provided
    if (!userId) {
      console.log('No userId provided, authentication required')
      return NextResponse.json(
        { 
          error: 'User authentication required',
          message: 'Please ensure you are logged in or pass a userId parameter'
        }, 
        { status: 401 }
      )
    }

    // Get current date for calculating months
    const currentDate = new Date()
    const currentYear = currentDate.getFullYear()
    const currentMonth = currentDate.getMonth()

    // Generate last 6 months including current month
    const months = []
    for (let i = 5; i >= 0; i--) {
      const date = new Date(currentYear, currentMonth - i, 1)
      months.push({
        year: date.getFullYear(),
        month: date.getMonth(),
        monthName: date.toLocaleString('default', { month: 'long' }),
        startDate: new Date(date.getFullYear(), date.getMonth(), 1),
        endDate: new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59)
      })
    }

    console.log('Generating data for months:', months.map(m => m.monthName))

    // Fetch all subscriptions for the user
    const subscriptions = await prisma.subscription.findMany({
      where: {
        userId: userId,
      },
      select: {
        id: true,
        name: true,
        cost: true,
        category: true,
        renewalDate: true,
        isAutoRenew: true,
        isPaid: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    console.log('Fetched subscriptions:', subscriptions.length)

    if (subscriptions.length === 0) {
      // Return empty data structure with 6 months of zero values
      const emptyMonthlyData = months.map(monthInfo => ({
        month: monthInfo.monthName,
        amount: 0,
        subscriptions: 0,
        year: monthInfo.year,
        monthIndex: monthInfo.month
      }))

      return NextResponse.json({
        success: true,
        data: emptyMonthlyData,
        totalSpending: 0,
        averageSpending: 0,
        stats: {
          totalSpending: 0,
          averageSpending: 0,
          trendPercentage: 0,
          highestMonth: emptyMonthlyData[0],
          lowestMonth: emptyMonthlyData[0]
        },
        message: `No subscriptions found for user`
      })
    }

    // Calculate monthly spending data
    const monthlyData = months.map(monthInfo => {
      // Filter subscriptions that were active during this month
      const activeSubscriptions = subscriptions.filter(sub => {
        const subCreatedAt = new Date(sub.createdAt)
        
        // Subscription was created before or during this month
        const wasCreatedByThisMonth = subCreatedAt <= monthInfo.endDate
        
        // For simplicity, we'll consider all subscriptions as active unless they were created after the month
        // In a more complex scenario, you might want to track cancellation dates
        return wasCreatedByThisMonth
      })

      const totalAmount = activeSubscriptions.reduce((sum, sub) => sum + sub.cost, 0)
      
      return {
        month: monthInfo.monthName,
        amount: totalAmount,
        subscriptions: activeSubscriptions.length,
        year: monthInfo.year,
        monthIndex: monthInfo.month
      }
    })

    // Calculate totals and averages
    const totalSpending = monthlyData.reduce((sum, month) => sum + month.amount, 0)
    const averageSpending = monthlyData.length > 0 ? Math.round(totalSpending / monthlyData.length) : 0

    // Get current month trend
    const currentMonthData = monthlyData[monthlyData.length - 1]
    const previousMonthData = monthlyData[monthlyData.length - 2]
    
    let trendPercentage = 0
    if (previousMonthData && previousMonthData.amount > 0) {
      trendPercentage = ((currentMonthData.amount - previousMonthData.amount) / previousMonthData.amount) * 100
    } else if (currentMonthData.amount > 0) {
      // If previous month was 0 but current month has spending, it's a 100% increase
      trendPercentage = 100
    }

    // Additional statistics
    const stats = {
      totalSpending,
      averageSpending,
      trendPercentage: Math.round(trendPercentage * 100) / 100,
      highestMonth: monthlyData.reduce((max, month) => 
        month.amount > max.amount ? month : max, monthlyData[0]
      ),
      lowestMonth: monthlyData.reduce((min, month) => 
        month.amount < min.amount ? month : min, monthlyData[0]
      )
    }

    console.log('Monthly spending data generated:', {
      monthCount: monthlyData.length,
      totalSpending,
      averageSpending,
      trendPercentage: stats.trendPercentage
    })

    return NextResponse.json({
      success: true,
      data: monthlyData,
      totalSpending,
      averageSpending,
      stats,
      message: `Monthly spending data for ${monthlyData.length} months`
    })

  } catch (error) {
    console.error('Error fetching monthly spending data:', error)
    return NextResponse.json(
      { 
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  } finally {
    // Ensure Prisma client is disconnected
    await prisma.$disconnect()
  }
}

// Helper function for more advanced monthly calculations
// This would be useful if you want to track subscription lifecycle more precisely
export async function getMonthlySpendingAdvanced(userId: string) {
  try {
    // Get current date for calculating months
    const currentDate = new Date()
    const months = []
    
    // Generate last 6 months
    for (let i = 5; i >= 0; i--) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1)
      months.push({
        year: date.getFullYear(),
        month: date.getMonth(),
        monthName: date.toLocaleString('default', { month: 'long' }),
        startDate: new Date(date.getFullYear(), date.getMonth(), 1),
        endDate: new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59)
      })
    }

    // Fetch subscriptions with more detailed filtering
    const monthlyData = await Promise.all(
      months.map(async (monthInfo) => {
        const subscriptions = await prisma.subscription.findMany({
          where: {
            userId: userId,
            // Subscription was created before or during this month
            createdAt: {
              lte: monthInfo.endDate
            },
            // Add more complex logic here if you track cancellation dates
          },
          select: {
            id: true,
            name: true,
            cost: true,
            category: true,
            createdAt: true,
          },
        })

        const totalAmount = subscriptions.reduce((sum, sub) => sum + sub.cost, 0)
        
        return {
          month: monthInfo.monthName,
          amount: totalAmount,
          subscriptions: subscriptions.length,
          year: monthInfo.year,
          monthIndex: monthInfo.month,
          details: subscriptions // Include subscription details if needed
        }
      })
    )

    return monthlyData
  } catch (error) {
    console.error('Advanced monthly calculation error:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}