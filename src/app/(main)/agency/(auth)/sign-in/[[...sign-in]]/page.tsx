import { SignIn } from '@clerk/nextjs'
import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import React from 'react'

const page = async () => {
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

  return <SignIn fallbackRedirectUrl="/agency" />
}

export default page
