"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Script from "next/script"
import { Check, Shield, Users, Zap, Clock, Award, CreditCard, GitBranch, Building2, LayoutDashboard } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { toast } from "@/hooks/use-toast"
import Loading from "@/components/global/loading"
import { Layers } from "lucide-react"

declare global {
    interface Window {
        Razorpay: any
    }
}

interface Props {
    agencyId: string
    customerId: string
    initialPlans?: Plan[] | null
}

interface Plan {
    id: string
    item: {
        name: string
        amount: number | string
    }
    period: string
    interval: number
}

export default function RazorpaySubscription({ agencyId, customerId, initialPlans }: Props) {
    const [plans, setPlans] = useState<Plan[]>(initialPlans ?? [])
    const [message, setMessage] = useState("")
    const [isRazorpayLoaded, setIsRazorpayLoaded] = useState(false)
    const [loading, setLoading] = useState<string | null>(null)
    const [isLoadingPlans, setIsLoadingPlans] = useState(initialPlans === undefined)
    const [isProcessing, setIsProcessing] = useState(false)

    useEffect(() => {
        if (!initialPlans || initialPlans.length === 0) {
            fetchPlans()
        }
    }, [initialPlans])

    const fetchPlans = async () => {
        setIsLoadingPlans(true)
        try {
            const response = await fetch("/api/razorpay/plans")
            const data = await response.json()
            if (data.error) {
                throw new Error(data.error)
            }
            setPlans(data)
        } catch (error: any) {
            setMessage("Failed to fetch plans.")
            toast({
                title: "Error",
                description: error.message || "Failed to fetch subscription plans. Please try again.",
                variant: "destructive",
            })
        } finally {
            setIsLoadingPlans(false)
        }
    }

    const subscribe = async (planId: string) => {
        if (isProcessing) {
            toast({
                title: "Please wait",
                description: "A subscription request is already in progress.",
                variant: "default",
            })
            return
        }

        setLoading(planId)
        setIsProcessing(true)
        try {
            // Check if user already has an active subscription
            const checkResponse = await fetch(`/api/razorpay/subscribe?customerId=${customerId}`)
            const checkData = await checkResponse.json()
            
            if (checkData.hasActiveSubscription) {
                toast({
                    title: "Subscription exists",
                    description: "You already have an active subscription.",
                    variant: "default",
                })
                return
            }

            const response = await fetch("/api/razorpay/subscribe", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    plan_id: planId,
                    agencyId,
                    customerId,
                }),
            })

            const data = await response.json()

            if (data.error) {
                throw new Error(data.error)
            }

            if (data.subscription_id) {
                openRazorpayCheckout(data?.subscription_id, data?.razorpay_key, data?.dbSubscriptionId)
            } else {
                throw new Error("Failed to create subscription")
            }
        } catch (error: any) {
            setMessage(error.message || "Failed to create subscription.")
            toast({
                title: "Error",
                description: error.message || "Failed to create subscription. Please try again.",
                variant: "destructive",
            })
        } finally {
            setLoading(null)
            setIsProcessing(false)
        }
    }

    const openRazorpayCheckout = (subscriptionId: string, key: string, dbSubscriptionId: string) => {
        if (!isRazorpayLoaded) {
            setMessage("Razorpay is still loading. Please try again in a moment.")
            toast({
                title: "Payment Gateway",
                description: "Payment gateway is still loading. Please try again in a moment.",
                variant: "destructive",
            })
            return
        }

        try {
            const options = {
                key,
                subscription_id: subscriptionId,
                name: "NRS Studio",
                description: "Agency Subscription",
                theme: { color: "#1E3A8A" },
                handler: async (response: any) => {
                    const paymentId = response.razorpay_payment_id

                    try {
                        const updateResponse = await fetch("/api/razorpay/verify-payment", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                                paymentId,
                                subscriptionId,
                                dbSubscriptionId,
                            }),
                        })

                        const result = await updateResponse.json()

                        if (result.success) {
                            setMessage("Payment successful! Your subscription is now active.")
                            toast({
                                title: "Payment Successful",
                                description: "Your subscription has been activated successfully!",
                                variant: "default",
                            })
                            // Refresh the page after successful payment
                            setTimeout(() => {
                                window.location.reload()
                            }, 2000)
                        } else {
                            throw new Error(result.error || "Payment verification failed")
                        }
                    } catch (error: any) {
                        setMessage("Payment was successful, but we couldn't update your subscription status.")
                        toast({
                            title: "Update Error",
                            description: error.message || "Payment was successful, but we couldn't update your subscription status.",
                            variant: "destructive",
                        })
                        // Clean up the failed subscription
                        cleanupSubscription(dbSubscriptionId)
                    }
                },
                modal: {
                    ondismiss: async () => {
                        setMessage("Payment cancelled by user")
                        toast({
                            title: "Payment Cancelled",
                            description: "You cancelled the payment process.",
                            variant: "default",
                        })
                        // Clean up the cancelled subscription
                        cleanupSubscription(dbSubscriptionId)
                        setIsProcessing(false)
                    },
                },
            }

            const rzp = new window.Razorpay(options)
            rzp.open()
        } catch (error: any) {
            console.error("Razorpay error:", error)
            setMessage("Failed to open payment gateway. Please try again.")
            toast({
                title: "Payment Gateway Error",
                description: error.message || "Failed to open payment gateway. Please try again.",
                variant: "destructive",
            })
            // Clean up the failed subscription
            cleanupSubscription(dbSubscriptionId)
            setIsProcessing(false)
        }
    }

    // Function to clean up cancelled or failed subscriptions
    const cleanupSubscription = async (dbSubscriptionId: string) => {
        try {
            const response = await fetch(`/api/razorpay/verify-payment?dbSubscriptionId=${dbSubscriptionId}`, {
                method: 'DELETE',
            })
            const data = await response.json()
            if (!data.success) {
                console.error('Failed to cleanup subscription:', data.error)
            }
        } catch (error) {
            console.error('Error cleaning up subscription:', error)
        }
    }

    const handleRazorpayLoad = () => {
        setIsRazorpayLoaded(true)
    }

    const getPlanFeatures = (planName: string) => {
        if (planName === "Free") {
            return [
                { icon: <LayoutDashboard className="h-4 w-4 text-primary" />, text: "Agency Overview Ledger" },
                { icon: <Users className="h-4 w-4 text-primary" />, text: "Up to 2 Team Members" },
                { icon: <Building2 className="h-4 w-4 text-primary" />, text: "3 Sub Accounts" },
                { icon: <GitBranch className="h-4 w-4 text-primary" />, text: "Unlimited Pipelines" },
            ]
        } else if (planName === "Basic") {
            return [
                { icon: <LayoutDashboard className="h-4 w-4 text-primary" />, text: "Advanced Agency Dashboard" },
                { icon: <Layers className="h-4 w-4 text-primary" />, text: "5 Funnels" },
                { icon: <Building2 className="h-4 w-4 text-primary" />, text: "10 Sub Accounts" },
                { icon: <CreditCard className="h-4 w-4 text-primary" />, text: "Automated Billing" },
                { icon: <Users className="h-4 w-4 text-primary" />, text: "Up to 10 Team Members" },
            ]
        } else {
            return [
                { icon: <LayoutDashboard className="h-4 w-4 text-primary" />, text: "Advanced Agency Dashboard" },
                { icon: <Users className="h-4 w-4 text-primary" />, text: "Unlimited Team Members" },
                { icon: <Building2 className="h-4 w-4 text-primary" />, text: "Unlimited Sub Accounts" },
                { icon: <Layers className="h-4 w-4 text-primary" />, text: "Unlimited Funnels" },
                { icon: <CreditCard className="h-4 w-4 text-primary" />, text: "Automated Billing" },
                { icon: <GitBranch className="h-4 w-4 text-primary" />, text: "Unlimited Pipelines" },
            ]
        }
    }

    if (isLoadingPlans) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px]">
                <Loading />
                <p className="mt-4 text-muted-foreground">Loading subscription plans...</p>
            </div>
        )
    }

    return (
        <div className="mx-auto max-w-6xl space-y-8">
            {/* Load Razorpay script */}
            <Script src="https://checkout.razorpay.com/v1/checkout.js" onLoad={handleRazorpayLoad} strategy="lazyOnload" />

            <div className="space-y-2 text-center">
                <h2 className="heading-3 text-foreground">Select a monthly agency plan</h2>
                <p className="mx-auto max-w-xl text-sm text-muted-foreground">
                    Upgrade capacity cleanly as your client roster grows. Subscriptions renew monthly in INR via Razorpay.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {/* Free Plan Card */}
                <Card className="flex flex-col justify-between bg-background">
                    <div>
                        <CardHeader className="border-b border-border pb-4">
                            <div className="flex items-center justify-between gap-2">
                                <CardTitle className="text-lg text-foreground">Starter</CardTitle>
                                <Badge variant="secondary">Current Plan</Badge>
                            </div>
                            <CardDescription>Entry workspace capacity for new agencies</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6 pt-6">
                            <div className="flex items-baseline gap-1">
                                <span className="font-mono text-3xl font-semibold tabular-data text-foreground">₹0</span>
                                <span className="text-xs text-muted-foreground">/ month</span>
                            </div>

                            <div className="space-y-2.5">
                                {getPlanFeatures("Free").map((feature, index) => (
                                    <div key={index} className="flex items-center gap-3 text-sm text-muted-foreground">
                                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-card">
                                            {feature.icon}
                                        </span>
                                        <span className="text-foreground">{feature.text}</span>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </div>
                    <CardFooter className="border-t border-border pt-4">
                        <Button className="w-full" variant="outline" disabled>
                            Current Plan
                        </Button>
                    </CardFooter>
                </Card>

                {/* Paid Plans */}
                {plans.map((plan) => {
                    const isPopular = plan.item.name !== "Basic"
                    const features = getPlanFeatures(plan.item.name)

                    return (
                        <Card
                            key={plan.id}
                            className={`flex flex-col justify-between bg-background ${
                                isPopular ? "border-primary ring-1 ring-primary/20" : ""
                            }`}
                        >
                            <div>
                                <CardHeader className="border-b border-border pb-4">
                                    <div className="flex items-center justify-between gap-2">
                                        <CardTitle className="text-lg text-foreground">
                                            {plan.item.name}
                                        </CardTitle>
                                        {isPopular && <Badge variant="brass">Recommended</Badge>}
                                    </div>
                                    <CardDescription>
                                        {plan.item.name === "Basic"
                                            ? "Designed for growing boutique retainers"
                                            : "Full capacity for multi client agencies"}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6 pt-6">
                                    <div>
                                        <div className="flex items-baseline gap-1">
                                            <span className="font-mono text-3xl font-semibold tabular-data text-foreground">
                                                ₹{Number(plan.item.amount) / 100}
                                            </span>
                                            <span className="text-xs text-muted-foreground">/ {plan.period}</span>
                                        </div>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            {plan.interval === 1
                                                ? plan.period === "monthly"
                                                    ? "Billed monthly"
                                                    : `Billed ${plan.period}`
                                                : `Billed every ${plan.interval} ${plan.period}`}
                                        </p>
                                    </div>

                                    <div className="space-y-2.5">
                                        {features.map((feature, index) => (
                                            <div key={index} className="flex items-center gap-3 text-sm text-muted-foreground">
                                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-card">
                                                    {feature.icon}
                                                </span>
                                                <span className="text-foreground">{feature.text}</span>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </div>
                            <CardFooter className="border-t border-border pt-4">
                                <Button
                                    onClick={() => subscribe(plan.id)}
                                    className="w-full"
                                    variant={isPopular ? "default" : "outline"}
                                    disabled={loading === plan.id || isProcessing}
                                >
                                    {loading === plan.id ? (
                                        <div className="flex items-center justify-center gap-2">
                                            <Loading />
                                            <span>Processing...</span>
                                        </div>
                                    ) : (
                                        "Subscribe now"
                                    )}
                                </Button>
                            </CardFooter>
                        </Card>
                    )
                })}
            </div>

            {plans.length === 0 && (
                <div className="mx-auto max-w-md rounded-md border border-dashed border-border p-6 text-center space-y-3">
                    <p className="text-sm text-muted-foreground">
                        Paid plans could not be loaded from Razorpay right now.
                    </p>
                    <Button type="button" variant="outline" size="sm" onClick={fetchPlans}>
                        Retry loading plans
                    </Button>
                </div>
            )}

            {message && (
                <div className="mx-auto max-w-xl rounded-md border border-border bg-background p-3 text-center text-sm text-foreground">
                    {message}
                </div>
            )}

            <p className="text-center text-xs text-muted-foreground">
                Plan limits update automatically once Razorpay confirms the mandate. Billing inquiries are handled via{" "}
                <span className="font-medium text-foreground">NRS Studio billing support</span>.
            </p>
        </div>
    )
}

