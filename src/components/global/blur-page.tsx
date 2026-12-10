import React from 'react'

type Props = {
  children: React.ReactNode
}

const BlurPage = ({ children }: Props) => {
  return (
    <main
      className="h-[calc(100dvh-4rem)] mt-16 overflow-y-auto bg-background px-4 py-6 sm:px-6 lg:px-8"
      style={{ scrollbarGutter: 'stable' }}
      id="blur-page"
    >
      <div className="mx-auto w-full max-w-7xl">{children}</div>
    </main>
  )
}

export default BlurPage
