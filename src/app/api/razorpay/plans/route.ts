import { NextResponse } from "next/server"
import { getRazorpay } from "@/lib/razorpay/client"

const plan_199 = process.env.RAZORPAY_PLAN_199 || "plan_PwNt8gRjS5XuhW"
const plan_49 = process.env.RAZORPAY_PLAN_49 || "plan_PwIBp5z4YxevI3"
export async function GET() {
  try {
    const razorpay = getRazorpay()
    const plan1 = await razorpay.plans.fetch(plan_199);
    const plan2 = await razorpay.plans.fetch(plan_49);
    const plans = [plan1, plan2].sort(
      (a, b) => Number(a?.item?.amount || 0) - Number(b?.item?.amount || 0)
    );
    return NextResponse.json(plans);
  } catch (error: any) {
    console.error("Failed to fetch plans:", error?.message || error)
    return NextResponse.json({ error: "Failed to fetch plans" }, { status: 500 });
  }
}

