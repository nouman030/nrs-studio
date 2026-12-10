import { SignIn } from '@clerk/nextjs'
import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import React from 'react'

const page = async () => {
  const { userId } = await auth()
  if (userId) {
    redirect('/agency')
  }

  return <SignIn fallbackRedirectUrl="/agency" />
}

export default page