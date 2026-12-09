import { FileIcon, X } from 'lucide-react'
import Image from 'next/image'
import React from 'react'
import { Button } from '../ui/button'
import { UploadDropzone } from '@/lib/uploadthing'

type Props = {
<<<<<<< HEAD
  apiEndpoint: 'agencyLogo' | 'avatar' | 'subaccountLogo'
  onchange: (url?: string) => void
  value?: string
}

const FileUpload = ({ apiEndpoint, onchange, value }: Props) => {
  const type = value?.split('.').pop()?.toLowerCase()

  if (value) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-secondary/40 p-4">
        {type !== 'pdf' ? (
          <div className="relative h-32 w-32 overflow-hidden rounded-md border border-border bg-card">
            <Image
              src={value}
              alt="Uploaded asset preview"
              fill
              className="object-contain p-2"
            />
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2">
            <FileIcon className="h-4 w-4 text-primary" aria-hidden="true" />
            <a
              href={value}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-primary hover:underline"
            >
              View PDF document
            </a>
          </div>
        )}
        <Button
          onClick={() => onchange('')}
          variant="outline"
          size="sm"
          type="button"
        >
          <X className="h-4 w-4" aria-hidden="true" />
          Remove asset
        </Button>
      </div>
    )
  }

  return (
    <div className="w-full rounded-lg border border-dashed border-border bg-secondary/30 p-2">
      <UploadDropzone
        endpoint={apiEndpoint}
        onClientUploadComplete={(res) => {
          onchange(res[0]?.url)
        }}
      />
=======
    apiEndpoint : 'agencyLogo' | 'avatar' | "subaccountLogo"
    onchange: (url?:string) => void
    value? : string
}

const FileUpload = ( {apiEndpoint , onchange , value}: Props) => {
    const type = value?.split('.').pop();
    if(value){
        return <div className=' flex flex-col justify-center items-center'>
            {type !== 'pdf' ? <div className='relative w-40 h-40'>
                <Image src={value} alt="upload image"
                className='object-cover' 
                width={120} height={120}
                />
                 </div>:(
                    <div className='relative flex items-center p-2 mt-2 rounded-md
                    bg-background/10'>
                        <FileIcon />
                        <a href={value}
                        target='_blank'
                        rel ="noopener_noreferrer"
                        className='ml-2 text-sm text-indigo-500 dark:text-indigo-400'>
                            View PDF
                        </a>
                    </div>
                 ) }
                <Button
                onClick={()=> onchange('')}
                variant="ghost"
                type='button'><X className='h-4 w-4' />Remove Logo</Button>
        </div>
    }
  return (
    <div className='w-full bg-muted/30 '>
        <UploadDropzone endpoint={apiEndpoint}
        onClientUploadComplete={(res) => {
            onchange(res[0].url)
        }}
        onUploadProgress={(p) => console.log(p)}
        />
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
    </div>
  )
}

<<<<<<< HEAD
export default FileUpload
=======
export default FileUpload
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
