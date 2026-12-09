<<<<<<< HEAD
=======
'use server'
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
import RazorpaySubscription from "@/components/Payments/plans-info"
import { db } from "@/lib/db"
import { currentUser } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import LoadingPage from "@/components/global/loading-page"
import { Suspense } from "react"
import RemoveSubscription from "./_commponts/remove-subscription"
<<<<<<< HEAD
import { Badge } from "@/components/ui/badge"

type Props = {
    params: Promise<{
        agencyid: string
    }>
    searchParams: Promise<{
        code?: string
    }>
=======
import { useTheme } from "next-themes"

type Props = {
    params: {
        agencyid: string
    }
    searchParams: {
        code: string
    }
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
}

const BillingContent = async ({ agencyid, customerId, hasActiveSubscription, agencyDetails }: any) => {
    const subscriptionId = await agencyDetails.Subscription?.id
<<<<<<< HEAD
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
=======
    return (
        <div className="flex flex-col justify-center items-center py-10 min-h-screen ">
            {hasActiveSubscription ? (
                <div className="w-full max-w-4xl mb-8 p-6 bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/20 rounded-xl text-center shadow-lg transition-all hover:shadow-primary/10">
                    <h2 className="text-2xl font-bold text-primary mb-3">Active Subscription</h2>
                    <p className="text-foreground text-lg">
                        Your subscription is active until <span className="text-primary font-semibold">{agencyDetails.Subscription?.currentPeriodEndDate.toLocaleDateString()}</span>
                        <br />
                        <span className="text-sm text-muted-foreground">Auto-renews monthly for up to 12 months</span>
                    </p>
                </div>
            ) : (
                <div className="w-full  mx-auto p-4 sm:p-6 rounded-xl bg-card shadow-lg border border-border">
                    <RazorpaySubscription agencyId={agencyid} customerId={customerId} />
                </div>
            )}

            {hasActiveSubscription && (
                <div className="w-full max-w-4xl mt-8 px-4 sm:px-6">
                    <div className="bg-card p-6 rounded-xl shadow-lg border border-border">
                        <h3 className="text-2xl font-bold text-foreground mb-6 text-center">
                            Subscription Details
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            <div className="p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
                                <p className="text-sm text-muted-foreground">Plan Id</p>
                                <p className="font-semibold text-foreground truncate">
                                    {agencyDetails.Subscription?.planId || 'Standard'}
                                </p>
                            </div>
                            <div className="p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
                                <p className="text-sm text-muted-foreground">Status</p>
                                <p className="font-semibold text-primary">Active</p>
                            </div>
                            <div className="p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
                                <p className="text-sm text-muted-foreground">Start Date</p>
                                <p className="font-semibold text-foreground">
                                    {agencyDetails.Subscription?.createdAt?.toLocaleDateString()}
                                </p>
                            </div>
                            <div className="p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
                                <p className="text-sm text-muted-foreground">Next Billing Date</p>
                                <p className="font-semibold text-foreground">
                                    {agencyDetails.Subscription?.currentPeriodEndDate?.toLocaleDateString()}
                                </p>
                            </div>
                            <div className="p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
                                <p className="text-sm text-muted-foreground">Amount</p>
                                <p className="font-semibold text-primary">
                                    ₹{agencyDetails.Subscription?.price || 0}/month
                                </p>
                            </div>
                            <div className="p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
                                <p className="text-sm text-muted-foreground">Customer ID</p>
                                <p className="font-semibold text-foreground text-wrap truncate">
                                    {customerId}
                                </p>
                            </div>
                        </div>
                        <div className="mt-8 flex justify-center">
                            <RemoveSubscription subscriptionId={subscriptionId} />
                        </div>
                    </div>
                </div>
            )}
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
        </div>
    )
}

const BillingPage = async ({ params, searchParams }: Props) => {
    const { agencyid } = await params
    const user = await currentUser()

    if (!user) {
        return redirect("/sign-in")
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
        return redirect("/")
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
