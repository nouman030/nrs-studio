import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Navigation from '@/components/site/navigation'

export const metadata = {
  title: 'Terms of Service',
}

export default function TermsPage() {
  return (
    <>
      <Navigation />
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <Button variant="ghost" size="sm" asChild className="mb-6 -ml-3">
          <Link href="/">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to home
          </Link>
        </Button>

        <article className="max-w-[65ch] space-y-6 rounded-lg border border-border bg-card p-8 shadow-sheet sm:p-10">
          <header className="border-b border-border pb-6">
            <h1 className="text-3xl font-semibold tracking-tight">Terms of service</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Terms governing agency workspaces, client subaccounts, and INR subscriptions.
            </p>
          </header>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold">1. Agency accounts and responsibility</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Agency owners are responsible for managing team invitations, subaccount permissions,
              and published funnel content hosted under their configured subdomains.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold">2. Plans and billing</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              NRS Studio offers a free Starter plan alongside paid monthly INR plans (Basic and
              Unlimited). Paid subscriptions renew monthly through Razorpay and may be cancelled at
              any time from the agency billing page.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold">3. Acceptable use</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Published funnels and uploaded media assets must comply with applicable laws and must
              not distribute deceptive, harmful, or unauthorized content.
            </p>
          </section>
        </article>
      </main>
    </>
  )
}
