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
          className="inline-flex items-center gap-2 font-medium text-foreground transition-colors hover:text-primary"
          href={`/subaccount/${row.original.subAccountId}/funnels/${row.original.id}`}
        >
          <span>{row.getValue('name')}</span>
          <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
        </Link>
      )
    },
  },
  {
    accessorKey: 'updatedAt',
    header: 'Last Updated',
    cell: ({ row }) => {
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
    },
  },
  {
    accessorKey: 'published',
    header: 'Status',
    cell: ({ row }) => {
      const status = row.original.published
      return status ? (
        <Badge variant="success">Live · {row.original.subDomainName}</Badge>
      ) : (
        <Badge variant="secondary">Draft</Badge>
      )
    },
  },
]
