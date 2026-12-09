import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-16 text-foreground">
      <div className="w-full max-w-lg rounded-lg border border-border bg-card p-8 shadow-sheet sm:p-10">
        <div className="flex items-center gap-2.5 border-b border-border pb-5">
          <Image src="/assets/nrs.svg" width={24} height={24} alt="" />
          <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
            Error 404 · Route not found
          </span>
        </div>

        <h1 className="mt-6 text-3xl font-semibold tracking-tight">
          This workspace page does not exist.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          The page or funnel route you requested may have moved or belongs to a different subdomain.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button asChild>
            <Link href="/">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to home
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/agency">Open agency dashboard</Link>
          </Button>
        </div>
      </div>
    </main>
  )
}
