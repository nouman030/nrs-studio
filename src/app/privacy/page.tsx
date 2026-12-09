import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Navigation from '@/components/site/navigation'

export const metadata = {
  title: 'Privacy Policy',
}

export default function PrivacyPage() {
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
            <h1 className="text-3xl font-semibold tracking-tight">Privacy policy</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              How NRS Studio handles account, client subaccount, and payment records.
            </p>
          </header>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold">1. Workspace and account data</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Authentication is managed through Clerk. Agency details, subaccount records, contact
              entries, funnel pages, and pipeline tickets are stored in the platform database solely
              to operate your workspace.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold">2. Subaccount isolation</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Access to each subaccount is scoped by role and explicit member permissions managed by
              the agency owner or administrator.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold">3. Subscription billing</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Subscription checkouts and recurring billing events are processed through Razorpay
              with verified webhook signatures. Card and payment instrument details are handled by
              Razorpay and are not stored inside NRS Studio.
            </p>
          </section>
        </article>
      </main>
    </>
  )
}
