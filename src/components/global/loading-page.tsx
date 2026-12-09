import React from 'react'
<<<<<<< HEAD
import { Skeleton } from '@/components/ui/skeleton'

const LoadingPage = () => {
  return (
    <div
      role="status"
      aria-label="Loading workspace"
      className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6"
    >
      <div className="flex items-center justify-between border-b border-border pb-5">
        <div className="flex items-center gap-3">
          <Skeleton className="h-12 w-12 rounded-md" />
          <div className="space-y-2">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-3.5 w-32" />
          </div>
        </div>
        <Skeleton className="h-10 w-36 rounded-md" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((slot) => (
          <div key={slot} className="rounded-lg border border-border bg-card p-5 space-y-3">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-7 w-16" />
            <Skeleton className="h-3 w-28" />
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-border bg-card p-6 space-y-4">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
=======
import Loading from './loading'

const LoadingPage = () => {
  return (
    <div className="h-full w-full flex justify-center items-center">
      <Loading></Loading>
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
    </div>
  )
}

export default LoadingPage
