'use client'
import { Badge } from '@/components/ui/badge'
import { FunnelsForSubAccount } from '@/lib/types'
import { ColumnDef } from '@tanstack/react-table'
import { ExternalLink } from 'lucide-react'
import Link from 'next/link'

export const columns: ColumnDef<FunnelsForSubAccount>[] = [
  {
    accessorKey: 'name',
    header: 'Name',
    cell: ({ row }) => {
      return (
        <Link
<<<<<<< HEAD
          className="inline-flex items-center gap-2 font-medium text-foreground transition-colors hover:text-primary"
          href={`/subaccount/${row.original.subAccountId}/funnels/${row.original.id}`}
        >
          <span>{row.getValue('name')}</span>
          <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
=======
          className="flex gap-2 items-center"
          href={`/subaccount/${row.original.subAccountId}/funnels/${row.original.id}`}
        >
          {row.getValue('name')}
          <ExternalLink size={15} />
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
        </Link>
      )
    },
  },
  {
    accessorKey: 'updatedAt',
    header: 'Last Updated',
    cell: ({ row }) => {
<<<<<<< HEAD
      const updated = new Date(row.original.updatedAt)
      return (
        <span className="font-mono text-xs tabular-data text-muted-foreground">
          {updated.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })}{' '}
          ·{' '}
          {updated.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
      )
=======
      const date = ` ${row.original.updatedAt.toDateString()} ${row.original.updatedAt.toLocaleTimeString()} `
      return <span className="text-muted-foreground">{date}</span>
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
    },
  },
  {
    accessorKey: 'published',
    header: 'Status',
    cell: ({ row }) => {
      const status = row.original.published
      return status ? (
<<<<<<< HEAD
        <Badge variant="success">Live · {row.original.subDomainName}</Badge>
      ) : (
        <Badge variant="secondary">Draft</Badge>
=======
        <Badge variant={'default'}>Live - {row.original.subDomainName}</Badge>
      ) : (
        <Badge variant={'secondary'}>Draft</Badge>
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
      )
    },
  },
]
