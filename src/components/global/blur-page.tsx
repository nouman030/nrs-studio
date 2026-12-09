import React from 'react'

type Props = {
  children: React.ReactNode
}

const BlurPage = ({ children }: Props) => {
  return (
<<<<<<< HEAD
    <main
      className="h-[calc(100dvh-4rem)] mt-16 overflow-y-auto bg-background px-4 py-6 sm:px-6 lg:px-8"
      style={{ scrollbarGutter: 'stable' }}
      id="blur-page"
    >
      <div className="mx-auto w-full max-w-7xl">{children}</div>
    </main>
=======
    <div
      className="h-screen overflow-auto backdrop-blur-[35px] dark:bg-muted/40 bg-muted/60 dark:shadow-2xl dark:shadow-black  mx-auto pt-24 p-4 absolute top-0 right-0 left-0 botton-0 z-[11]"
      id="blur-page"
    >
      {children}
    </div>
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
  )
}

export default BlurPage
