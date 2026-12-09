'use client'
import MediaComponent from '@/components/media'
import { getMedia } from '@/lib/queries'
import { GetMediaFiles } from '@/lib/types'
import React, { useEffect, useState } from 'react'

type Props = {
  subaccountId: string
}

const MediaBucketTab = (props: Props) => {
  const [data, setdata] = useState<GetMediaFiles>(null)

  useEffect(() => {
    const fetchData = async () => {
      const response = await getMedia(props.subaccountId)
      setdata(response)
    }
    fetchData()
  }, [props.subaccountId])

  return (
<<<<<<< HEAD
    <div className="h-[calc(100dvh-7rem)] overflow-auto p-4">
      <MediaComponent
        data={data}
        subaccountId={props.subaccountId}
        compact
=======
    <div className="h-[900px] overflow-auto p-4">
      <MediaComponent
        data={data}
        subaccountId={props.subaccountId}
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
      />
    </div>
  )
}

export default MediaBucketTab
