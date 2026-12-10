import { SignedInRedirect } from '@/components/auth/signed-in-redirect'
import { SignUp } from '@clerk/nextjs'
import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import React from 'react'

const Page = async () => {
  let userId: string | null = null
  try {
    const authRes = await auth()
    userId = authRes.userId
  } catch {
    userId = null
  }

  if (userId) {
    redirect('/agency')
  }

  return (
    <>
      <SignedInRedirect to="/agency" />
      <SignUp fallbackRedirectUrl="/agency" />
    </>
  )
}

export default Page
