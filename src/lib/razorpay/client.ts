import Razorpay from 'razorpay'

let razorpay: Razorpay | null = null

/**
 * Lazily creates the Razorpay client so that builds and read-only routes never
 * need payment credentials, and a missing key fails at the call site instead of
 * at import time.
 */
export function getRazorpay() {
  const key_id = process.env.RAZORPAY_KEY_ID
  const key_secret = process.env.RAZORPAY_KEY_SECRET

  if (!key_id || !key_secret) {
    throw new Error('Razorpay is not configured')
  }

  if (!razorpay) {
    razorpay = new Razorpay({ key_id, key_secret })
  }

  return razorpay
}
