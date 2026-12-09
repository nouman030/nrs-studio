import React from 'react'
<<<<<<< HEAD
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, Check } from 'lucide-react'
import { ModeToggle } from '@/components/global/mode-toggle'

const AuthLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen bg-background text-foreground lg:grid lg:grid-cols-12">
      <aside className="hidden border-r border-border bg-secondary/45 p-10 lg:col-span-5 lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-card">
              <Image src="/assets/nrs.svg" width={20} height={20} alt="" />
            </span>
            <span className="text-base font-semibold tracking-tight">NRS Studio</span>
          </Link>
          <ModeToggle />
        </div>

        <div className="max-w-md space-y-6">
          <h1 className="text-3xl font-semibold tracking-tight">
            One workspace for every client subaccount.
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Sign in to open your agency dashboard, switch across client workspaces, edit funnel
            pages, and track INR deal pipelines.
          </p>
          <ul className="space-y-3 border-t border-border pt-6 text-sm">
            {[
              'Isolated client workspaces with white label branding',
              'Visual drag and drop funnel builder and subdomain publishing',
              'Kanban deal pipelines and scoped team permissions',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="font-mono text-xs text-muted-foreground">
          Starter free · Paid INR plans powered by Razorpay
        </p>
      </aside>

      <main className="flex min-h-screen flex-col justify-between p-6 sm:p-10 lg:col-span-7">
        <div className="flex items-center justify-between lg:justify-end">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground lg:hidden"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            NRS Studio
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="hidden items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground lg:inline-flex"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to site
            </Link>
            <div className="lg:hidden">
              <ModeToggle />
            </div>
          </div>
        </div>

        <div className="mx-auto my-8 flex w-full max-w-lg items-center justify-center">
          {children}
        </div>

        <div className="text-center text-xs text-muted-foreground">
          <Link href="/privacy" className="hover:text-foreground">
            Privacy policy
          </Link>
          <span className="mx-2">·</span>
          <Link href="/terms" className="hover:text-foreground">
            Terms of service
          </Link>
        </div>
      </main>
=======

const layout = ({children}:{children:React.ReactNode}) => {
  return (
    <div className='h-full flex items-center justify-center'>
     {children}
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
    </div>
  )
}

<<<<<<< HEAD
export default AuthLayout
=======
export default layout
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
