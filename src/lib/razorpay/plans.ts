/**
 * Single source of truth for the Razorpay plan IDs.
 *
 * Plan IDs must come from environment variables. They must belong to the same
 * Razorpay account and mode (test or live) as RAZORPAY_KEY_ID, otherwise
 * subscription creation fails.
 */
export function getPlanIds() {
  const plan199 = process.env.RAZORPAY_PLAN_199
  const plan49 = process.env.RAZORPAY_PLAN_49

  if (!plan199 || !plan49) {
    throw new Error(
      'Razorpay plan IDs are missing. Set RAZORPAY_PLAN_199 and RAZORPAY_PLAN_49.'
    )
  }

  return { plan199, plan49 }
}
