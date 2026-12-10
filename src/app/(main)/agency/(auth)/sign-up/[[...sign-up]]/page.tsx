import { SignUp } from '@clerk/nextjs'
import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import React from 'react'

const Page = async () => {
  const { userId } = await auth()
  if (userId) {
    redirect('/agency')
  }

  return <SignUp fallbackRedirectUrl="/agency" />
}

export default Page