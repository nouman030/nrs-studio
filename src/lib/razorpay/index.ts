const RAZORPAY_API = 'https://api.razorpay.com/v1'

/**
 * Fetches a single Razorpay plan using the native fetch API.
 * Returns null on any failure so callers can decide how to handle it.
 */
export async function fetchPlanDetails(planId: string) {
  const keyId = process.env.RAZORPAY_KEY_ID
  const keySecret = process.env.RAZORPAY_KEY_SECRET

  if (!keyId || !keySecret) {
    console.error('Razorpay credentials are not configured')
    return null
  }

  try {
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64')
    const response = await fetch(
      `${RAZORPAY_API}/plans/${encodeURIComponent(planId)}`,
      {
        headers: { Authorization: `Basic ${auth}` },
        cache: 'no-store',
      }
    )

    if (!response.ok) {
      console.error(`Failed to fetch plan ${planId}: HTTP ${response.status}`)
      return null
    }

    return await response.json()
  } catch (error) {
    console.error(`Error fetching plan ${planId}:`, error)
    return null
  }
}
