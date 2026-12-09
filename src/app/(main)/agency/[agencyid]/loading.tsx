<<<<<<< HEAD
import React from 'react'
import LoadingPage from '@/components/global/loading-page'

const LoadingAgencyPage = () => {
  return <LoadingPage />
=======
import Loading from '@/components/global/loading'
import React from 'react'

const LoadingAgencyPage = () => {
  return (
    <div className="overflow-hidden flex justify-center items-center">
      <Loading></Loading>
    </div>
  )
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
}

export default LoadingAgencyPage
