'use client'

import { useAuth } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

/**
 * Redirects users with an active Clerk client session away from auth routes
 * so an expired 60s server token cannot strand them on a blank sign-in page.
 */
export function SignedInRedirect({ to = '/agency' }: { to?: string }) {
  const { isLoaded, isSignedIn } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      router.replace(to)
    }
  }, [isLoaded, isSignedIn, router, to])

  return null
}
