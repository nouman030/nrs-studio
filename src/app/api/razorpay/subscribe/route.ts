import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUserAgency } from '@/lib/auth-user'
import { getRazorpay } from '@/lib/razorpay/client'
import { getPlanIds } from '@/lib/razorpay/plans'

export async function POST(request: Request) {
  try {
    const userData = await getCurrentUserAgency()

    if (!userData) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (
      !userData.agencyId ||
      (userData.role !== 'AGENCY_OWNER' && userData.role !== 'AGENCY_ADMIN')
    ) {
      return NextResponse.json(
        { error: 'You do not have access to this agency' },
        { status: 403 }
      )
    }

    const { plan_id, agencyId, customerId } = await request.json()

    if (!plan_id || !agencyId || !customerId) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      )
    }

    // Only owning agency admins/owners may manage billing subscriptions.
    if (userData.agencyId !== agencyId) {
      return NextResponse.json(
        { error: 'You do not have access to this agency' },
        { status: 403 }
      )
    }

    let allowedPlanIds: string[]
    try {
      const { plan199, plan49 } = getPlanIds()
      allowedPlanIds = [plan199, plan49]
    } catch (configError) {
      console.error(configError)
      return NextResponse.json(
        { error: 'Payment plans are not configured' },
        { status: 500 }
      )
    }

    if (!allowedPlanIds.includes(plan_id)) {
      return NextResponse.json({ error: 'Unknown plan' }, { status: 400 })
    }

    if (!process.env.RAZORPAY_KEY_ID) {
      console.error('RAZORPAY_KEY_ID is not configured')
      return NextResponse.json(
        { error: 'Payment provider is not configured' },
        { status: 500 }
      )
    }

    const existingSubscription = await db.subscription.findFirst({
      where: {
        OR: [
          { customerId, active: true },
          { agencyId, active: true },
          {
            customerId,
            active: false,
            createdAt: { gt: new Date(Date.now() - 15 * 60 * 1000) },
          },
          {
            agencyId,
            active: false,
            createdAt: { gt: new Date(Date.now() - 15 * 60 * 1000) },
          },
        ],
      },
    })

    if (existingSubscription?.active) {
      return NextResponse.json(
        { error: 'Active subscription already exists' },
        { status: 400 }
      )
    }

    if (existingSubscription && !existingSubscription.active) {
      await db.subscription.delete({ where: { id: existingSubscription.id } })
    }

    const razorpay = getRazorpay()

    const subscription = await razorpay.subscriptions.create({
      plan_id,
      customer_notify: 1,
      total_count: 12,
    })

    const plan = await razorpay.plans.fetch(plan_id)
    const price =
      typeof plan.item.amount === 'number'
        ? (plan.item.amount / 100).toString()
        : null

    const currentPeriodEndDate = new Date()
    currentPeriodEndDate.setMonth(currentPeriodEndDate.getMonth() + 1)

    const existingAgencySubscription = await db.subscription.findUnique({
      where: { agencyId },
    })

    const dbSubscription = existingAgencySubscription
      ? await db.subscription.update({
          where: { id: existingAgencySubscription.id },
          data: {
            price,
            active: false,
            planId: plan_id,
            customerId,
            subscritiptionId: subscription.id,
            currentPeriodEndDate,
            status: 'PENDING',
            lastPaymentStatus: 'PENDING',
            lastPaymentDate: new Date(),
            updatedAt: new Date(),
          },
        })
      : await db.subscription.create({
          data: {
            price,
            active: false,
            planId: plan_id,
            customerId,
            subscritiptionId: subscription.id,
            currentPeriodEndDate,
            agencyId,
            status: 'PENDING',
            lastPaymentStatus: 'PENDING',
            createdAt: new Date(),
          },
        })

    return NextResponse.json({
      subscription_id: subscription.id,
      razorpay_key: process.env.RAZORPAY_KEY_ID,
      dbSubscriptionId: dbSubscription.id,
    })
  } catch (error: any) {
    // Razorpay SDK errors carry a readable description. Log it and return it
    // so the cause (wrong plan ID, wrong mode, etc.) is visible.
    const razorpayError = error?.error
    console.error('Subscription creation error:', razorpayError ?? error)

    const description = razorpayError?.description
    return NextResponse.json(
      {
        error: description
          ? `Razorpay: ${description}`
          : 'Subscription creation failed',
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    const userData = await getCurrentUserAgency()

    if (!userData) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!userData.agencyId) {
      return NextResponse.json({
        hasActiveSubscription: false,
        subscription: null,
      })
    }

    const existingSubscription = await db.subscription.findFirst({
      where: { agencyId: userData.agencyId, active: true },
    })

    return NextResponse.json({
      hasActiveSubscription: !!existingSubscription,
      subscription: existingSubscription,
    })
  } catch (error) {
    console.error('Subscription check error:', error)
    return NextResponse.json(
      { error: 'Failed to check subscription status' },
      { status: 500 }
    )
  }
}
