import RazorpaySubscription from "@/components/Payments/plans-info"
import { db } from "@/lib/db"
import { currentUser } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import LoadingPage from "@/components/global/loading-page"
import { Suspense } from "react"
import RemoveSubscription from "./_commponts/remove-subscription"
import { Badge } from "@/components/ui/badge"

type Props = {
    params: Promise<{
        agencyid: string
    }>
    searchParams: Promise<{
        code?: string
    }>
}

const BillingContent = async ({ agencyid, customerId, hasActiveSubscription, agencyDetails }: any) => {
    const subscriptionId = await agencyDetails.Subscription?.id
    const formattedPrice = new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(Number(agencyDetails.Subscription?.price || 0))

    return (
        <div className="mx-auto max-w-6xl space-y-8 p-4 sm:p-6 lg:p-8">
            <div className="flex flex-col gap-3 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h1 className="heading-2 text-foreground">Subscription and plan limits</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Manage your agency plan, monthly INR billing cycle, and included workspace capacity.
                    </p>
                </div>
                <Badge variant={hasActiveSubscription ? "success" : "secondary"}>
                    {hasActiveSubscription ? "Active subscription" : "Starter Free"}
                </Badge>
            </div>

            {hasActiveSubscription ? (
                <div className="rounded-lg border border-border bg-card p-6 sm:p-8">
                    <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="heading-3 text-foreground">Active Subscription</h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Current billing period runs until{" "}
                                <span className="font-mono font-medium tabular-data text-foreground">
                                    {agencyDetails.Subscription?.currentPeriodEndDate?.toLocaleDateString("en-IN")}
                                </span>
                                . Renews monthly via Razorpay for up to 12 billing cycles.
                            </p>
                        </div>
                        <div className="text-left sm:text-right">
                            <p className="text-xs uppercase tracking-wider text-muted-foreground">Monthly rate</p>
                            <p className="font-mono text-2xl font-semibold tabular-data text-foreground">
                                {formattedPrice}
                                <span className="text-sm font-normal text-muted-foreground">/mo</span>
                            </p>
                        </div>
                    </div>

                    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <div className="rounded-md border border-border bg-background p-4">
                            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Plan ID</p>
                            <p className="mt-1 truncate font-mono text-sm font-medium text-foreground">
                                {agencyDetails.Subscription?.planId || "Standard"}
                            </p>
                        </div>
                        <div className="rounded-md border border-border bg-background p-4">
                            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Status</p>
                            <p className="mt-1 text-sm font-semibold text-foreground">Active</p>
                        </div>
                        <div className="rounded-md border border-border bg-background p-4">
                            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Start Date</p>
                            <p className="mt-1 font-mono text-sm font-medium tabular-data text-foreground">
                                {agencyDetails.Subscription?.createdAt?.toLocaleDateString("en-IN")}
                            </p>
                        </div>
                        <div className="rounded-md border border-border bg-background p-4">
                            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Next Billing Date</p>
                            <p className="mt-1 font-mono text-sm font-medium tabular-data text-foreground">
                                {agencyDetails.Subscription?.currentPeriodEndDate?.toLocaleDateString("en-IN")}
                            </p>
                        </div>
                        <div className="rounded-md border border-border bg-background p-4">
                            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Amount</p>
                            <p className="mt-1 font-mono text-sm font-medium tabular-data text-primary">
                                {formattedPrice}/month
                            </p>
                        </div>
                        <div className="rounded-md border border-border bg-background p-4">
                            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Customer ID</p>
                            <p className="mt-1 truncate font-mono text-sm font-medium text-foreground">
                                {customerId || "Not assigned"}
                            </p>
                        </div>
                    </div>

                    <div className="mt-8 flex items-center justify-end border-t border-border pt-6">
                        <RemoveSubscription subscriptionId={subscriptionId} />
                    </div>
                </div>
            ) : (
                <div className="rounded-lg border border-border bg-card p-4 sm:p-8">
                    <RazorpaySubscription agencyId={agencyid} customerId={customerId} />
                </div>
            )}
        </div>
    )
}

const BillingPage = async ({ params, searchParams }: Props) => {
    const { agencyid } = await params
    const user = await currentUser()

    if (!user) {
        return redirect("/agency/sign-in")
    }

    const agencyDetails = await db.agency.findUnique({
        where: {
            id: agencyid,
        },
        include: {
            Subscription: true,
        },
    })

    if (!agencyDetails) {
        return redirect("/agency")
    }

    const customerId = agencyDetails.customerId
    const hasActiveSubscription = agencyDetails.Subscription?.active

    return (
        <Suspense fallback={<LoadingPage />}>
            <BillingContent 
                agencyid={agencyid}
                customerId={customerId}
                hasActiveSubscription={hasActiveSubscription}
                agencyDetails={agencyDetails}
            />
        </Suspense>
    )
}

export default BillingPage
