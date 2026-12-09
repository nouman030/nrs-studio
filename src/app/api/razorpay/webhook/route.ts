import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import crypto from 'crypto'

// Razorpay webhook. The signature check is what authenticates the request, so
// it must be compared in constant time and fail closed.
export async function POST(request: Request) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET
  const providedSignature = request.headers.get('x-razorpay-signature')

  if (!webhookSecret || !providedSignature) {
    return NextResponse.json(
      { error: 'Missing webhook secret or signature' },
      { status: 400 }
    )
  }

  let body: string
  try {
    body = await request.text()
  } catch {
    return NextResponse.json({ error: 'Invalid body' }, { status: 400 })
  }

  const expectedSignature = crypto
    .createHmac('sha256', webhookSecret)
    .update(body)
    .digest()
  const providedBuffer = Buffer.from(providedSignature, 'hex')

  const isValidSignature =
    providedBuffer.length === expectedSignature.length &&
    crypto.timingSafeEqual(providedBuffer, expectedSignature)

  if (!isValidSignature) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
  }

  let payload: any
  try {
    payload = JSON.parse(body)
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const event = payload?.event
  const entity = payload?.payload?.subscription?.entity
  const subscriptionId = entity?.id

  try {
    if (!subscriptionId) {
      // Nothing this app tracks; acknowledge so Razorpay stops retrying.
      return NextResponse.json({ success: true, message: 'Ignored' })
    }

    if (event === 'subscription.charged') {
      const currentEnd = Number(entity?.current_end)

      await db.subscription.updateMany({
        where: { subscritiptionId: subscriptionId },
        data: {
          active: true,
          status: 'ACTIVE',
          lastPaymentStatus: 'CAPTURED',
          lastPaymentDate: new Date(),
          ...(Number.isFinite(currentEnd) && currentEnd > 0
            ? { currentPeriodEndDate: new Date(currentEnd * 1000) }
            : {}),
        },
      })

      return NextResponse.json({
        success: true,
        message: 'Subscription activated',
      })
    }

    if (
      event === 'subscription.cancelled' ||
      event === 'subscription.completed' ||
      event === 'subscription.halted'
    ) {
      await db.subscription.updateMany({
        where: { subscritiptionId: subscriptionId },
        data: {
          active: false,
          status: 'CANCELLED',
          lastPaymentStatus: 'CANCELLED',
          lastPaymentDate: new Date(),
        },
      })

      return NextResponse.json({
        success: true,
        message: 'Subscription deactivated',
      })
    }

    return NextResponse.json({ success: true, message: 'Webhook received' })
  } catch (error) {
    console.error('Webhook processing error:', error)
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    )
  }
}
