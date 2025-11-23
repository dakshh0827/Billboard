import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { Prisma } from '@prisma/client'

const subscriptionSchema = z.object({
  name: z.string().min(1),
  cost: z.number().min(0),
  category: z.enum(['DEVTOOLS', 'INFRA', 'PRODUCTIVITY', 'OTHER']),
  renewalDate: z.string().datetime(),
  isAutoRenew: z.boolean(),
  usagePercent: z.number().min(0).max(100),
  description: z.string().optional(),
  website: z.string().url().optional().or(z.literal('')),
})

const paymentStatusSchema = z.object({
  isPaid: z.boolean(),
})

// Helper function to process auto-renewals
async function processAutoRenewals() {
  const now = new Date()
  
  // Find all auto-renew subscriptions that have passed their renewal date and haven't been processed
  const expiredAutoRenewSubscriptions = await prisma.subscription.findMany({
    where: {
      isAutoRenew: true,
      renewalDate: {
        lt: now,
      },
      // Only process if the last update was before the renewal date (to avoid double processing)
      updatedAt: {
        lt: prisma.subscription.fields.renewalDate,
      },
    },
  })

  // Process each expired auto-renew subscription
  for (const subscription of expiredAutoRenewSubscriptions) {
    const renewalDate = new Date(subscription.renewalDate)
    
    // Calculate the next renewal date (add 1 month)
    const nextRenewalDate = new Date(renewalDate)
    nextRenewalDate.setMonth(nextRenewalDate.getMonth() + 1)
    
    // Mark the current subscription as paid and update its renewal date
    await prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        isPaid: true,
        renewalDate: nextRenewalDate,
        updatedAt: now,
      },
    })
  }
}

// GET /api/subscriptions/[id]
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Process auto-renewals before fetching
    await processAutoRenewals()
    
    const subscription = await prisma.subscription.findUnique({
      where: { id: params.id },
    })

    if (!subscription) {
      return NextResponse.json(
        { error: 'Subscription not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(subscription)
  } catch (error) {
    console.error('Error fetching subscription:', error)
    return NextResponse.json(
      { error: 'Failed to fetch subscription' },
      { status: 500 }
    )
  }
}

// PUT /api/subscriptions/[id]
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const validatedData = subscriptionSchema.parse(body)

    const subscription = await prisma.subscription.update({
      where: { id: params.id },
      data: {
        ...validatedData,
        renewalDate: new Date(validatedData.renewalDate),
        updatedAt: new Date(),
      },
    })

    return NextResponse.json(subscription)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid data', details: error.errors },
        { status: 400 }
      )
    }
    
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2025') {
        return NextResponse.json(
          { error: 'Subscription not found' },
          { status: 404 }
        )
      }
    }
    
    console.error('Error updating subscription:', error)
    return NextResponse.json(
      { error: 'Failed to update subscription' },
      { status: 500 }
    )
  }
}

// PATCH /api/subscriptions/[id] - Mark subscription as paid/unpaid
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { isPaid } = paymentStatusSchema.parse(body)

    // First, check if the subscription exists and get its current state
    const existingSubscription = await prisma.subscription.findUnique({
      where: { id: params.id },
      select: {
        id: true,
        isAutoRenew: true,
        isPaid: true,
        name: true,
      },
    })

    if (!existingSubscription) {
      return NextResponse.json(
        { error: 'Subscription not found' },
        { status: 404 }
      )
    }

    // Check if this subscription has auto-renew enabled
    if (existingSubscription.isAutoRenew) {
      return NextResponse.json(
        { 
          error: 'Cannot manually mark payment status for auto-renewing subscriptions',
          details: {
            subscriptionName: existingSubscription.name,
            isAutoRenew: true,
            message: 'Auto-renewing subscriptions have their payment status managed automatically.'
          }
        },
        { status: 400 }
      )
    }

    // Check if the payment status is already what we're trying to set it to
    if (existingSubscription.isPaid === isPaid) {
      return NextResponse.json(
        { 
          message: `Subscription is already marked as ${isPaid ? 'paid' : 'unpaid'}`,
          subscription: existingSubscription,
          noChange: true
        }
      )
    }

    // Update the payment status
    const updatedSubscription = await prisma.subscription.update({
      where: { id: params.id },
      data: {
        isPaid,
        updatedAt: new Date(),
      },
    })

    return NextResponse.json({
      message: `Subscription marked as ${isPaid ? 'paid' : 'unpaid'}`,
      subscription: updatedSubscription,
      previousStatus: existingSubscription.isPaid,
      newStatus: isPaid,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid data', details: error.errors },
        { status: 400 }
      )
    }
    
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2025') {
        return NextResponse.json(
          { error: 'Subscription not found' },
          { status: 404 }
        )
      }
    }
    
    console.error('Error updating payment status:', error)
    return NextResponse.json(
      { error: 'Failed to update payment status' },
      { status: 500 }
    )
  }
}

// DELETE /api/subscriptions/[id]
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Check if subscription exists before attempting to delete
    const existingSubscription = await prisma.subscription.findUnique({
      where: { id: params.id },
      select: { id: true, name: true },
    })

    if (!existingSubscription) {
      return NextResponse.json(
        { error: 'Subscription not found' },
        { status: 404 }
      )
    }

    await prisma.subscription.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ 
      message: 'Subscription deleted successfully',
      deletedSubscription: {
        id: existingSubscription.id,
        name: existingSubscription.name,
      }
    })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2025') {
        return NextResponse.json(
          { error: 'Subscription not found' },
          { status: 404 }
        )
      }
    }
    
    console.error('Error deleting subscription:', error)
    return NextResponse.json(
      { error: 'Failed to delete subscription' },
      { status: 500 }
    )
  }
}