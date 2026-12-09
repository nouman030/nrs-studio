<<<<<<< HEAD
'use client'

import React from 'react'
=======
"use client"

import React from 'react'

>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  useReactTable,
} from '@tanstack/react-table'
<<<<<<< HEAD
import { Search } from 'lucide-react'
=======
import { Plus, Search } from 'lucide-react'

>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useModal } from '@/providers/modal-provider'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import CustomModal from '@/components/global/custom-modal'

interface FunnelsDataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  filterValue: string
  actionButtonText?: React.ReactNode
  modalChildren?: React.ReactNode
}

export default function FunnelsDataTable<TData, TValue>({
  columns,
  data,
  filterValue,
  modalChildren,
  actionButtonText,
}: FunnelsDataTableProps<TData, TValue>) {
<<<<<<< HEAD
  const { setOpen } = useModal()
=======
  const { isOpen, setOpen, setClose } = useModal()
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  })
<<<<<<< HEAD

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            aria-label="Filter funnels by name"
            placeholder="Search funnels..."
            value={(table.getColumn(filterValue)?.getFilterValue() as string) ?? ''}
            onChange={(event) =>
              table.getColumn(filterValue)?.setFilterValue(event.target.value)
            }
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
                  title="Create funnel"
                  subheading="Build a multi-step marketing funnel hosted on your client subdomain."
=======
  return (
    <>
      <div className="flex items-center justify-between">
        <div className="flex items-center py-4 gap-2">
          <Search />
          <Input
            placeholder="Search funnel name..."
            value={
              (table.getColumn(filterValue)?.getFilterValue() as string) ?? ''
            }
            onChange={(event) =>
              table.getColumn(filterValue)?.setFilterValue(event.target.value)
            }
            className="h-12"
          />
        </div>
        <Button
          className="flex- gap-2"
          onClick={() => {
            if (modalChildren)
              setOpen(
                <CustomModal
                  title="Create A Funnel"
                  subheading="Funnels are a like websites, but better! Try creating one!"
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                >
                  {modalChildren}
                </CustomModal>
              )
<<<<<<< HEAD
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
          }}
        >
          {actionButtonText}
        </Button>
      </div>
      <div className=" border bg-background rounded-lg">
        <Table className="">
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
                  No funnels created yet.
=======
                  className="h-24 text-center"
                >
                  No Results.
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
<<<<<<< HEAD
    </div>
=======
    </>
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
  )
}
