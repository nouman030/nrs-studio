import { FileIcon, X } from 'lucide-react'
import Image from 'next/image'
import React from 'react'
import { Button } from '../ui/button'
import { UploadDropzone } from '@/lib/uploadthing'

type Props = {
  apiEndpoint: 'agencyLogo' | 'avatar' | 'subaccountLogo'
  onchange: (url?: string) => void
  value?: string
}

const FileUpload = ({ apiEndpoint, onchange, value }: Props) => {
  const cleanValue = value?.trim()
  const type = cleanValue?.split('?')[0]?.split('.').pop()?.toLowerCase()

  if (cleanValue) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-secondary/40 p-4">
        {type !== 'pdf' ? (
          <div className="relative h-32 w-32 overflow-hidden rounded-md border border-border bg-card">
            <Image
              src={cleanValue}
              alt="Uploaded asset preview"
              fill
              unoptimized
              className="object-contain p-2"
            />
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2">
            <FileIcon className="h-4 w-4 text-primary" aria-hidden="true" />
            <a
              href={cleanValue}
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
          const uploaded = res?.[0] as
            | { ufsUrl?: string; url?: string }
            | undefined
          onchange(uploaded?.ufsUrl || uploaded?.url || '')
        }}
      />
    </div>
  )
}

export default FileUpload
