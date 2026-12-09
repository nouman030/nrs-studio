'use client'
<<<<<<< HEAD

import React from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  useReactTable,
} from '@tanstack/react-table'
=======
import React, { useEffect } from 'react'
import { Table , TableBody, TableCell, TableHead, TableHeader, TableRow  } from '@/components/ui/table'
import { ColumnDef , flexRender, getCoreRowModel ,getFilteredRowModel,useReactTable } from '@tanstack/react-table'
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
import { useModal } from '@/providers/modal-provider'
import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import CustomModal from '@/components/global/custom-modal'

<<<<<<< HEAD
interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  filterValue: string
  actionButtonText?: React.ReactNode
  modalChildren?: React.ReactNode
}

export default function DataTable<TData, TValue>({
  columns,
  data,
  filterValue,
  actionButtonText,
  modalChildren,
}: DataTableProps<TData, TValue>) {
  const { setOpen } = useModal()
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  })

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            aria-label="Filter team members by name"
            placeholder="Search team member..."
            value={(table.getColumn(filterValue)?.getFilterValue() as string) ?? ''}
            onChange={(event) => {
              table.getColumn(filterValue)?.setFilterValue(event.target.value)
            }}
            className="pl-9"
          />
        </div>

        {modalChildren && actionButtonText && (
          <Button
            type="button"
            className="w-full sm:w-auto"
            onClick={() => {
              setOpen(
                <CustomModal
                  title="Invite team member"
                  subheading="Send an email invitation and choose their role."
                >
                  {modalChildren}
                </CustomModal>
              )
            }}
          >
            {actionButtonText}
          </Button>
        )}
      </div>

      <div className="overflow-hidden rounded-lg border border-border bg-card shadow-sheet">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
=======

interface DataTableProps<TData,TValue> {
    columns: ColumnDef<TData,TValue>[]
    data : TData[]
    filterValue : string
    actionButtonText? :React.ReactNode
    modalChildren? : React.ReactNode
}

export default function DataTable<TData,TValue>({
    columns,
    data,
    filterValue,
    actionButtonText,
    modalChildren
}:DataTableProps<TData,TValue>) {
    const {setOpen} =useModal()
    const table = useReactTable({
        data,columns,getCoreRowModel:getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
    })
   
    return(
        <>
            <div className='flex items-center justify-between'>
                <div className='flex items-center py-4 gap-2'>
                    <Search />
                    <Input placeholder="Search Name..." value={(table.getColumn(
                        filterValue
                    )?.getFilterValue() as string)} onChange={(event) =>{
                        table.getColumn(filterValue)?.setFilterValue(event.target.value)
                    }} className='h-12'/>
                </div>
                <Button className='flex gap-2' onClick={( )=>{
                    if(modalChildren){
                        setOpen(<CustomModal title='Add a team member' subheading='Send an invitation'>
                            {modalChildren}
                        </CustomModal>)
                    }
                }}>{actionButtonText}</Button>
            </div>
            <div  className='border bg-background rounded-lg'>
                <Table>
                <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  )
                })}
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
<<<<<<< HEAD
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
=======
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
<<<<<<< HEAD
                  className="h-28 text-center text-muted-foreground"
                >
                  No matching team members found.
=======
                  className="h-24 text-center"
                >
                  No Results.
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                </TableCell>
              </TableRow>
            )}
          </TableBody>
<<<<<<< HEAD
        </Table>
      </div>
    </div>
  )
}
=======
                </Table>
            </div>
        </>
    )
}
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
