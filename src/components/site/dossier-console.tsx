'use client'

import { useState } from 'react'
import { Building2, Globe, Kanban, Layers, Laptop, Smartphone, Tablet } from 'lucide-react'
import { cn } from '@/lib/utils'

type TabId = 'subaccounts' | 'funnels' | 'pipelines'

const tabs: { id: TabId; code: string; label: string }[] = [
  { id: 'subaccounts', code: '01', label: 'Subaccounts' },
  { id: 'funnels', code: '02', label: 'Funnels' },
  { id: 'pipelines', code: '03', label: 'Pipelines' },
]

const sampleAccounts = [
  {
    name: 'Northwind Retail',
    domain: 'northwind.nrs.studio',
    funnels: '3 live',
    contacts: '148',
    members: '4',
  },
  {
    name: 'Kaveri Dental Care',
    domain: 'kaveri.nrs.studio',
    funnels: '2 live',
    contacts: '94',
    members: '2',
  },
  {
    name: 'Deccan Freight',
    domain: 'deccan.nrs.studio',
    funnels: '1 draft',
    contacts: '52',
    members: '3',
  },
]

export function DossierConsole() {
  const [activeTab, setActiveTab] = useState<TabId>('subaccounts')
  const [selectedAccount, setSelectedAccount] = useState(0)
  const [device, setDevice] = useState<'Desktop' | 'Tablet' | 'Mobile'>('Desktop')

  const currentAccount = sampleAccounts[selectedAccount]

  return (
    <div className="overflow-hidden rounded-lg border border-foreground/20 bg-card text-card-foreground shadow-sheet-lg">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-secondary/70 px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <span className="h-2 w-2 rounded-full bg-brass" aria-hidden="true" />
          <span className="font-mono uppercase tracking-wider">
            Interactive workspace preview
          </span>
        </div>
        <span className="font-mono text-xs text-muted-foreground">
          Sample dossier data
        </span>
      </div>

      <div
        role="tablist"
        aria-label="Workspace modules"
        className="grid grid-cols-3 border-b border-border bg-secondary/40"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`panel-${tab.id}`}
              id={`tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex min-h-[44px] cursor-pointer items-center justify-center gap-2 border-r border-border px-3 py-2.5 text-xs font-semibold transition-colors duration-200 last:border-r-0 sm:text-sm',
                isActive
                  ? 'bg-foreground text-background'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              )}
            >
              <span className="font-mono text-[11px] opacity-75">{tab.code}</span>
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      <div className="min-h-[340px] p-5 sm:p-6">
        {activeTab === 'subaccounts' && (
          <div
            id="panel-subaccounts"
            role="tabpanel"
            aria-labelledby="tab-subaccounts"
            className="space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
              <div>
                <p className="text-sm font-semibold">Client subaccount ledger</p>
                <p className="text-xs text-muted-foreground">
                  Select a client to inspect isolated domains and access scope.
                </p>
              </div>
              <span className="shrink-0 whitespace-nowrap rounded-md border border-brass/30 bg-brass/15 px-2.5 py-1 font-mono text-[11px] font-medium text-brass">
                White label
              </span>
            </div>

            <div className="space-y-2">
              {sampleAccounts.map((account, index) => {
                const selected = index === selectedAccount
                return (
                  <button
                    key={account.name}
                    type="button"
                    onClick={() => setSelectedAccount(index)}
                    className={cn(
                      'flex w-full cursor-pointer items-center justify-between rounded-md border px-3.5 py-3 text-left transition-colors duration-150',
                      selected
                        ? 'border-primary bg-primary/5'
                        : 'border-border bg-background/50 hover:bg-secondary/60'
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-card text-primary">
                        <Building2 className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold">{account.name}</p>
                        <p className="font-mono text-xs text-muted-foreground">
                          {account.domain}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-medium text-foreground">
                      {account.funnels}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="grid grid-cols-3 gap-2 rounded-md border border-border bg-secondary/50 p-3 text-center tabular-data">
              <div>
                <p className="font-mono text-[11px] text-muted-foreground">Contacts</p>
                <p className="mt-0.5 text-sm font-semibold">{currentAccount.contacts}</p>
              </div>
              <div>
                <p className="font-mono text-[11px] text-muted-foreground">Team access</p>
                <p className="mt-0.5 text-sm font-semibold">{currentAccount.members} assigned</p>
              </div>
              <div>
                <p className="font-mono text-[11px] text-muted-foreground">Status</p>
                <p className="mt-0.5 text-sm font-semibold text-primary">Isolated</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'funnels' && (
          <div
            id="panel-funnels"
            role="tabpanel"
            aria-labelledby="tab-funnels"
            className="space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Globe className="h-4 w-4 text-primary" aria-hidden="true" />
                <span className="font-mono text-xs">{currentAccount.domain}/offer</span>
              </div>
              <div className="inline-flex rounded-md border border-border bg-secondary p-0.5">
                {(['Desktop', 'Tablet', 'Mobile'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setDevice(mode)}
                    aria-label={`Preview ${mode} width`}
                    className={cn(
                      'inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm transition-colors',
                      device === mode
                        ? 'bg-card text-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {mode === 'Desktop' && <Laptop className="h-3.5 w-3.5" aria-hidden="true" />}
                    {mode === 'Tablet' && <Tablet className="h-3.5 w-3.5" aria-hidden="true" />}
                    {mode === 'Mobile' && <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-center rounded-md border border-border bg-secondary/40 p-4">
              <div
                className={cn(
                  'rounded-md border border-border bg-card p-4 transition-[width] duration-300 ease-atelier',
                  device === 'Desktop' && 'w-full',
                  device === 'Tablet' && 'w-4/5',
                  device === 'Mobile' && 'w-3/5'
                )}
              >
                <div className="flex items-center justify-between border-b border-border pb-2.5">
                  <span className="text-xs font-semibold">Step 1: Lead Capture</span>
                  <span className="rounded-sm bg-success/15 px-2 py-0.5 font-mono text-[11px] font-medium text-success">
                    Published
                  </span>
                </div>
                <div className="mt-3 space-y-2">
                  <div className="rounded-sm border border-dashed border-border bg-secondary/40 px-3 py-2 text-xs font-medium">
                    Section block · Hero headline &amp; client mark
                  </div>
                  <div className="rounded-sm border border-dashed border-border bg-secondary/40 px-3 py-2 text-xs font-medium">
                    Two column block · Offer details &amp; media bucket asset
                  </div>
                  <div className="rounded-sm border border-primary/40 bg-primary/5 px-3 py-2 text-xs font-semibold text-primary">
                    Contact form block · Syncs straight to CRM contacts
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                Drag and drop page tree with undo and redo history
              </span>
              <span className="font-mono">{device} canvas</span>
            </div>
          </div>
        )}

        {activeTab === 'pipelines' && (
          <div
            id="panel-pipelines"
            role="tabpanel"
            aria-labelledby="tab-pipelines"
            className="space-y-4"
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <Kanban className="h-4 w-4 text-primary" aria-hidden="true" />
                <span className="text-sm font-semibold">Retainer sales pipeline</span>
              </div>
              <span className="font-mono text-xs font-semibold text-foreground tabular-data">
                Total ₹2,59,500
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {[
                {
                  lane: 'Qualified',
                  deal: 'SEO Audit Sprint',
                  value: '₹48,500',
                  tag: 'Inbound',
                },
                {
                  lane: 'Proposal Sent',
                  deal: 'Funnel Redesign',
                  value: '₹1,25,000',
                  tag: 'Priority',
                },
                {
                  lane: 'Won Retainer',
                  deal: 'Monthly Growth',
                  value: '₹86,000',
                  tag: 'Active',
                },
              ].map((col) => (
                <div
                  key={col.lane}
                  className="rounded-md border border-border bg-secondary/40 p-3"
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                    <span>{col.lane}</span>
                    <span className="font-mono">1</span>
                  </div>
                  <div className="mt-2.5 rounded-md border border-border bg-card p-3 shadow-sm">
                    <p className="text-xs font-semibold">{col.deal}</p>
                    <p className="mt-1 font-mono text-sm font-semibold text-primary tabular-data">
                      {col.value}
                    </p>
                    <span className="mt-2 inline-block rounded-sm border border-border bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                      {col.tag}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
