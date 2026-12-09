import Link from 'next/link'
<<<<<<< HEAD
import { ShieldAlert, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'

const Unauthorized = () => {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-16 text-foreground">
      <div className="w-full max-w-lg rounded-lg border border-border bg-card p-8 shadow-sheet sm:p-10">
        <div className="flex h-11 w-11 items-center justify-center rounded-md border border-destructive/30 bg-destructive/10 text-destructive">
          <ShieldAlert className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight sm:text-3xl">
          Unauthorized access
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
          You do not currently have permission to open this workspace. Contact your agency owner or
          administrator to request subaccount access.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button asChild>
            <Link href="/">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to home
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/agency">Return to agency</Link>
          </Button>
        </div>
      </div>
    </main>
=======
import React from 'react'

type Props = {}

const Unauthorized = (props: Props) => {
  return (
    <div className="p-4 text-center h-screen w-screen flex justify-center items-center flex-col">
      <h1 className="text-3xl md:text-6xl">Unauthorized acccess!</h1>
      <p>Please contact support or your agency owner to get access</p>
      <Link
        href="/"
        className="mt-4 bg-primary p-2"
      >
        Back to home
      </Link>
    </div>
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
  )
}

export default Unauthorized
