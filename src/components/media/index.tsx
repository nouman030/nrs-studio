import { getMediaFiles } from '@/lib/types'
import React from 'react'
import MediaUploadButton from './upload-buttons'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '../ui/command'
import MediaCard from './media-card'
import { FolderSearch } from 'lucide-react'

type Props = {
  data: getMediaFiles
  subaccountId: string
<<<<<<< HEAD
  compact?: boolean
}

const MediaComponent = ({ data, subaccountId, compact = false }: Props) => {
  return (
    <div
      className={
        compact
          ? 'flex w-full flex-col gap-4'
          : 'mx-auto flex h-full w-full max-w-7xl flex-col gap-6 p-4 sm:p-6 lg:p-8'
      }
    >
      {compact ? (
        <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
          <h2 className="text-sm font-semibold text-foreground">Media assets</h2>
          <MediaUploadButton subaccountId={subaccountId} />
        </div>
      ) : (
        <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="heading-2 text-foreground">Media bucket</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Upload, search, and copy reusable visual assets for client funnels and pages.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-md border border-border bg-card px-3 py-2 text-xs text-muted-foreground">
              Files{' '}
              <span className="font-mono font-semibold tabular-data text-foreground">
                {data?.Media.length || 0}
              </span>
            </span>
            <MediaUploadButton subaccountId={subaccountId} />
          </div>
        </div>
      )}

      <Command className="overflow-visible rounded-lg border border-border bg-card">
        <CommandInput placeholder="Search files by name..." />
        <CommandList className={compact ? 'max-h-full p-2' : 'max-h-full p-4'}>
          <CommandEmpty className="py-10 text-center text-sm text-muted-foreground">
            No matching media files.
          </CommandEmpty>
          <CommandGroup heading="Uploaded Assets">
            <div
              className={
                compact
                  ? 'grid grid-cols-1 gap-3 pt-2'
                  : 'grid grid-cols-1 gap-4 pt-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
              }
            >
              {data?.Media.map((file) => (
                <CommandItem
                  key={file.id}
                  className="h-auto w-full p-0 !bg-transparent !font-normal !text-foreground data-[selected=true]:!bg-transparent"
=======
}

const MediaComponent = ({ data, subaccountId }: Props) => {
  return (
    <div className="flex flex-col gap-4 h-full w-full">
      <div className="flex justify-between items-center">
        <h1 className="text-4xl">Media Bucket</h1>
        <MediaUploadButton subaccountId={subaccountId} />
      </div>
      <Command className="bg-transparent">
        <CommandInput placeholder="Search for file name..." />
        <CommandList className="pb-40 max-h-full ">
          <CommandEmpty>No Media Files</CommandEmpty>
          <CommandGroup heading="Media Files">
            <div className="flex flex-wrap gap-4 pt-4">
              {data?.Media.map((file) => (
                <CommandItem
                  key={file.id}
                  className="p-0 max-w-[300px] w-full rounded-lg !bg-transparent !font-medium !text-white"
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                >
                  <MediaCard file={file} />
                </CommandItem>
              ))}
              {!data?.Media.length && (
<<<<<<< HEAD
                <div className="col-span-full flex flex-col items-center justify-center gap-3 rounded-md border border-dashed border-border py-16 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-md border border-border bg-background text-muted-foreground">
                    <FolderSearch className="h-5 w-5" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-foreground">No assets uploaded yet</p>
                    <p className="text-xs text-muted-foreground">
                      Upload images to insert them across funnel pages and sections.
                    </p>
                  </div>
=======
                <div className="flex items-center justify-center w-full flex-col">
                  <FolderSearch
                    size={200}
                    className="dark:text-muted text-slate-300"
                  />
                  <p className="text-muted-foreground ">
                    Empty! no files to show.
                  </p>
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                </div>
              )}
            </div>
          </CommandGroup>
        </CommandList>
      </Command>
    </div>
  )
}

export default MediaComponent
