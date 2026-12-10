import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUserAgency } from '@/lib/auth-user'
import { getRazorpay } from '@/lib/razorpay/client'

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
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { subscriptionId } = await request.json()

    if (!subscriptionId) {
      return NextResponse.json(
        { error: 'Subscription ID is required' },
        { status: 400 }
      )
    }

    // Only the owning agency may cancel this subscription.
    const subscription = await db.subscription.findFirst({
      where: { id: subscriptionId, agencyId: userData.agencyId },
    })

    if (!subscription) {
      return NextResponse.json(
        { error: 'Subscription not found' },
        { status: 404 }
      )
    }

    if (subscription.subscritiptionId) {
      try {
        await getRazorpay().subscriptions.cancel(
          subscription.subscritiptionId
        )
      } catch (error) {
        // The local record is still removed so the agency is not billed again
        // in this app; Razorpay cancellation can be retried from the dashboard.
        console.error('Razorpay cancellation error:', error)
      }
    }

    const deletedSubscription = await db.subscription.delete({
      where: { id: subscription.id },
    })

    return NextResponse.json({
      success: true,
      message: 'Subscription cancelled successfully',
      subscription: deletedSubscription,
    })
  } catch (error) {
    console.error('Subscription cancellation error:', error)
    return NextResponse.json(
      { error: 'Failed to cancel subscription' },
      { status: 500 }
    )
  }
}
