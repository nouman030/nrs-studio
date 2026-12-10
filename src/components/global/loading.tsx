import React from 'react'
import { Loader2 } from 'lucide-react'

const Loading = () => {
  return (
    <span role="status" className="inline-flex items-center gap-2">
      <Loader2
        aria-hidden="true"
        className="h-4 w-4 animate-spin text-current"
      />
      <span className="sr-only">Loading</span>
    </span>
  )
}

export default Loading
