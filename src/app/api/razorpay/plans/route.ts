import { NextResponse } from 'next/server'
import { getCachedRazorpayPlans } from '@/lib/server-data'

export async function GET() {
  try {
    const plans = await getCachedRazorpayPlans()
    return NextResponse.json(plans)
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error)
    console.error('Failed to fetch plans:', message)
    return NextResponse.json({ error: 'Failed to fetch plans' }, { status: 500 })
  }
}
