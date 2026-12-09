import Navigation from '@/components/site/navigation'

const layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <>
      <Navigation />
      {children}
    </>
  )
}

export default layout
