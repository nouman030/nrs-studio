import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  BarChart3,
  Building2,
  Check,
  Layers,
  ShieldCheck,
  Sparkles,
  Users,
  Workflow,
  Zap,
} from 'lucide-react'
import { pricingCards } from '@/lib/constants'

const primaryAction =
  'inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background'

const secondaryAction =
  'inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-background px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background'

const features = [
  {
    icon: Building2,
    title: 'Agency & sub-accounts',
    description:
      'Keep every client in its own sub-account with its own logo, team, funnels and pipelines.',
  },
  {
    icon: Users,
    title: 'Roles & permissions',
    description:
      'Invite your team and choose exactly which clients and sub-accounts each person can open.',
  },
  {
    icon: Layers,
    title: 'Funnel builder',
    description:
      'Build multi-step funnels with a drag-and-drop editor and publish them on your own subdomain.',
  },
  {
    icon: Workflow,
    title: 'Sales pipelines',
    description:
      'Move leads through custom stages, assign an owner and keep contacts and tags together.',
  },
  {
    icon: BarChart3,
    title: 'Dashboards & reports',
    description:
      'See pipeline value, funnel performance and team activity in one place instead of five spreadsheets.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure by default',
    description:
      'Private dashboard routes, signed payment webhooks and strict security headers on every response.',
  },
]

const steps = [
  {
    title: 'Create your agency',
    description:
      'Sign up, add your agency details and you land on a dashboard that is already set up.',
  },
  {
    title: 'Add clients & teammates',
    description:
      'Create a sub-account per client, invite teammates and grant access only where it is needed.',
  },
  {
    title: 'Build and ship',
    description:
      'Launch funnels, track leads in pipelines and watch results come in from the same workspace.',
  },
]

const priceValue = (price: string) => Number(price.replace(/[^0-9]/g, '') || 0)

const Home = () => {
  const plans = [...pricingCards].sort(
    (a, b) => priceValue(a.price) - priceValue(b.price)
  )
  const popularPlan = plans[plans.length - 1]?.title

  return (
    <div className="bg-background">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border))_1px,transparent_1px)] bg-[size:56px_56px] opacity-40 [mask-image:radial-gradient(ellipse_65%_55%_at_50%_0%,#000_55%,transparent_100%)]"
        />
        <div className="relative mx-auto w-full max-w-6xl px-4 pb-16 pt-16 sm:px-6 md:pb-24 md:pt-24">
          <div className="grid items-center gap-14 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/60 px-3 py-1 text-xs font-medium text-muted-foreground">
                <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                All-in-one agency platform
              </span>

              <h1 className="mt-6 text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
                Run your whole agency from one&nbsp;workspace.
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                NRS Studio brings client sub-accounts, funnels, sales pipelines,
                contacts and team permissions into a single dashboard — so you
                stop juggling tools and spend the time on the work.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/agency/sign-up" className={primaryAction}>
                  Start free
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a href="#pricing" className={secondaryAction}>
                  See pricing
                </a>
              </div>

              <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-border pt-8 sm:grid-cols-3">
                {[
                  { term: 'Free', detail: 'starter plan' },
                  { term: 'Unlimited', detail: 'pipelines' },
                  { term: 'Role-based', detail: 'access control' },
                ].map((item) => (
                  <div key={item.term}>
                    <dt className="text-lg font-semibold">{item.term}</dt>
                    <dd className="text-sm text-muted-foreground">
                      {item.detail}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute -inset-6 rounded-3xl bg-primary/5 blur-2xl"
              />
              <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
                <div className="flex items-center gap-1.5 border-b border-border bg-muted/50 px-4 py-3">
                  <span className="h-2.5 w-2.5 rounded-full bg-destructive/60" />
                  <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/30" />
                  <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/30" />
                  <span className="ml-3 text-xs text-muted-foreground">
                    app.nrs-studio.com
                  </span>
                </div>
                <Image
                  src="/assets/preview.png"
                  alt="NRS Studio agency dashboard"
                  width={1728}
                  height={988}
                  priority
                  sizes="(min-width: 1024px) 560px, 100vw"
                  className="h-auto w-full"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="scroll-mt-24 border-t border-border bg-muted/30 py-20 md:py-24"
      >
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Everything your client work needs
            </h2>
            <p className="mt-4 text-muted-foreground">
              One login for the tools an agency actually uses every day — no
              switching between five disconnected apps.
            </p>
          </div>

          <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <li
                key={feature.title}
                className="rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/40"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <feature.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-semibold">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="scroll-mt-24 py-20 md:py-24">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:items-start">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Set up in three steps
              </h2>
              <p className="mt-4 text-muted-foreground">
                Most agencies get their first client sub-account live in an
                afternoon. No migration project, no onboarding call required.
              </p>
              <Link href="/agency/sign-up" className={`${primaryAction} mt-8`}>
                Create your agency
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <ol className="space-y-4">
              {steps.map((step, index) => (
                <li
                  key={step.title}
                  className="flex gap-4 rounded-xl border border-border bg-card p-5"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="text-base font-semibold">{step.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section
        id="pricing"
        className="scroll-mt-24 border-t border-border bg-muted/30 py-20 md:py-24"
      >
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Simple, transparent pricing
            </h2>
            <p className="mt-4 text-muted-foreground">
              Start free. Upgrade when your client list grows — cancel any time
              from the billing page.
            </p>
          </div>

          <ul className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-3">
            {plans.map((plan) => {
              const isPopular = plan.title === popularPlan
              const isFree = priceValue(plan.price) === 0

              return (
                <li
                  key={plan.title}
                  className={`relative flex flex-col rounded-2xl border bg-card p-6 ${
                    isPopular
                      ? 'border-primary shadow-lg'
                      : 'border-border shadow-sm'
                  }`}
                >
                  {isPopular && (
                    <span className="absolute -top-3 left-6 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                      Most popular
                    </span>
                  )}

                  <h3 className="text-base font-semibold">{plan.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {plan.description}
                  </p>

                  <p className="mt-6 flex items-baseline gap-1">
                    <span className="text-4xl font-semibold tracking-tight">
                      {isFree ? 'Free' : plan.price}
                    </span>
                    {!isFree && (
                      <span className="text-sm text-muted-foreground">
                        /{plan.duration || 'month'}
                      </span>
                    )}
                  </p>

                  <ul className="mt-6 flex-1 space-y-3">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                        <span className="text-sm text-muted-foreground">
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    href="/agency/sign-up"
                    className={`${isPopular ? primaryAction : secondaryAction} mt-8 w-full`}
                  >
                    {isFree ? 'Start free' : 'Get started'}
                  </Link>
                </li>
              )
            })}
          </ul>

          <p className="mt-8 text-center text-sm text-muted-foreground">
            Prices in INR, billed monthly. Existing subscriptions are managed
            from the billing page inside your dashboard.
          </p>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 md:py-24">
        <div className="mx-auto w-full max-w-4xl px-4 sm:px-6">
          <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center shadow-sm sm:px-12">
            <Zap className="mx-auto h-8 w-8 text-primary" aria-hidden="true" />
            <h2 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
              Bring your client work into one place
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
              Create an agency, add your first sub-account and build a funnel
              today.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/agency/sign-up" className={primaryAction}>
                Get started free
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/agency/sign-in" className={secondaryAction}>
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2">
                <Image
                  src="/assets/nrs.svg"
                  width={32}
                  height={32}
                  alt=""
                  className="h-8 w-8"
                />
                <span className="font-semibold">NRS Studio</span>
              </div>
              <p className="mt-3 max-w-sm text-sm text-muted-foreground">
                The all-in-one workspace for agencies: sub-accounts, funnels,
                pipelines and teams.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold">Product</h3>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li>
                  <a href="#features" className="hover:text-foreground">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="hover:text-foreground">
                    How it works
                  </a>
                </li>
                <li>
                  <a href="#pricing" className="hover:text-foreground">
                    Pricing
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold">Account</h3>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="/agency/sign-in" className="hover:text-foreground">
                    Sign in
                  </Link>
                </li>
                <li>
                  <Link href="/agency/sign-up" className="hover:text-foreground">
                    Create an account
                  </Link>
                </li>
                <li>
                  <Link href="/agency" className="hover:text-foreground">
                    Dashboard
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <p className="mt-10 border-t border-border pt-6 text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} NRS Studio. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}

export default Home
