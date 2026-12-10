import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUserAgency } from '@/lib/auth-user'
import { getRazorpay } from '@/lib/razorpay/client'

/**
 * Verifies the caller is an authenticated agency owner/admin before parsing
 * request parameters or querying subscriptions.
 */
async function requireAgencyBillingAdmin() {
  const userData = await getCurrentUserAgency()

  if (!userData) {
    return {
      errorResponse: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    }
  }
  if (
    !userData.agencyId ||
    (userData.role !== 'AGENCY_OWNER' && userData.role !== 'AGENCY_ADMIN')
  ) {
    return {
      errorResponse: NextResponse.json({ error: 'Forbidden' }, { status: 403 }),
    }
  }

  return { agencyId: userData.agencyId }
}

export async function POST(request: Request) {
  const authResult = await requireAgencyBillingAdmin()
  if ('errorResponse' in authResult) {
    return authResult.errorResponse
  }

  let body: {
    paymentId?: string
    subscriptionId?: string
    dbSubscriptionId?: string
  }

  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const { paymentId, subscriptionId, dbSubscriptionId } = body

  if (!paymentId || !subscriptionId || !dbSubscriptionId) {
    return NextResponse.json(
      { error: 'Missing required parameters' },
      { status: 400 }
    )
  }

  try {
    const dbSubscription = await db.subscription.findFirst({
      where: { id: dbSubscriptionId, agencyId: authResult.agencyId },
    })

    if (!dbSubscription) {
      return NextResponse.json(
        { error: 'Subscription not found' },
        { status: 404 }
      )
    }

    // The Razorpay subscription must match the one we stored for this agency.
    if (dbSubscription.subscritiptionId !== subscriptionId) {
      return NextResponse.json(
        { error: 'Subscription does not match' },
        { status: 403 }
      )
    }

    // Verify payment with Razorpay instead of trusting the client.
    const payment = await getRazorpay().payments.fetch(paymentId)
    const paymentSubscriptionId = (payment as { subscription_id?: string })
      .subscription_id

    if (paymentSubscriptionId && paymentSubscriptionId !== subscriptionId) {
      return NextResponse.json(
        { error: 'Payment does not belong to this subscription' },
        { status: 403 }
      )
    }

    if (payment.status === 'captured' || payment.status === 'authorized') {
      const updatedSubscription = await db.subscription.update({
        where: { id: dbSubscriptionId },
        data: {
          active: true,
          paymentId,
          status: 'ACTIVE',
          lastPaymentStatus: payment.status.toUpperCase() as
            | 'CAPTURED'
            | 'AUTHORIZED',
          lastPaymentDate: new Date(),
        },
      })

      return NextResponse.json({
        success: true,
        message: 'Payment verified and subscription activated',
        subscription: updatedSubscription,
      })
    }

    const updatedSubscription = await db.subscription.update({
      where: { id: dbSubscriptionId },
      data: {
        active: false,
        status: 'FAILED',
        lastPaymentStatus: payment.status.toUpperCase() as 'FAILED' | 'ERROR',
        lastPaymentDate: new Date(),
      },
    })

    return NextResponse.json(
      {
        success: false,
        error: `Payment verification failed. Status: ${payment.status}`,
        subscription: updatedSubscription,
      },
      { status: 400 }
    )
  } catch (error) {
    console.error('Payment verification error:', error)
    return NextResponse.json(
      { success: false, error: 'Payment verification failed' },
      { status: 500 }
    )
  }
}

// Clean up a pending subscription that was cancelled before payment.
export async function DELETE(request: Request) {
  const authResult = await requireAgencyBillingAdmin()
  if ('errorResponse' in authResult) {
    return authResult.errorResponse
  }

  const { searchParams } = new URL(request.url)
  const dbSubscriptionId = searchParams.get('dbSubscriptionId')

  if (!dbSubscriptionId) {
    return NextResponse.json(
      { error: 'Subscription ID is required' },
      { status: 400 }
    )
  }

  try {
    const subscription = await db.subscription.findFirst({
      where: { id: dbSubscriptionId, agencyId: authResult.agencyId },
    })

    if (!subscription) {
      return NextResponse.json(
        { error: 'Subscription not found' },
        { status: 404 }
      )
    }

    if (subscription.active) {
      return NextResponse.json(
        { error: 'Cannot clean up an active subscription' },
        { status: 400 }
      )
    }

    await db.subscription.delete({ where: { id: dbSubscriptionId } })

    return NextResponse.json({
      success: true,
      message: 'Subscription cancelled and cleaned up',
    })
  } catch (error) {
    console.error('Subscription cleanup error:', error)
    return NextResponse.json(
      { error: 'Failed to cleanup subscription' },
      { status: 500 }
    )
  }
}
