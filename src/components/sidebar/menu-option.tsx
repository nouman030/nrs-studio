'use client'

import {
<<<<<<< HEAD
=======
  Agency,
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
  AgencySidebarOption,
  SubAccount,
  SubAccountSidebarOption,
} from '@prisma/client'
import { VisuallyHidden } from '@radix-ui/react-visually-hidden'
<<<<<<< HEAD
import React, { useEffect, useState } from 'react'
import { Sheet, SheetContent, SheetTrigger } from '../ui/sheet'
import { Button } from '../ui/button'
import { Building2, ChevronsUpDown, Compass, Menu, PlusCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
=======
import React, { useEffect, useMemo, useState } from 'react'
import { Sheet, SheetContent, SheetTrigger } from '../ui/sheet'
import { Button } from '../ui/button'
import { ChevronsUpDown, Compass, Menu, PlusCircleIcon } from 'lucide-react'
import clsx from 'clsx'
import { AspectRatio } from '../ui/aspect-ratio'
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
import Image from 'next/image'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '../ui/command'
import Link from 'next/link'
<<<<<<< HEAD
import { usePathname } from 'next/navigation'
=======

>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
import { Separator } from '../ui/separator'
import { icons } from '@/lib/constants'
import { useModal } from '@/providers/modal-provider'
import CustomModal from '../global/custom-modal'
import SubAccountDetails from '../forms/subaccount-details'
<<<<<<< HEAD
=======
import AgencyDetails from '../forms/agency-details'
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
import { DialogTitle } from '../ui/dialog'

type Props = {
  defaultOpen?: boolean
  subAccounts: SubAccount[]
  sidebarOpt: AgencySidebarOption[] | SubAccountSidebarOption[]
  sidebarLogo: string
  details: any
  user: any
  id: string
}

const MenuOptions = ({
  details,
<<<<<<< HEAD
=======
  id,
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
  sidebarLogo,
  sidebarOpt,
  subAccounts,
  user,
  defaultOpen,
}: Props) => {
  const { setOpen } = useModal()
<<<<<<< HEAD
  const pathname = usePathname()
  const [isMounted, setIsMounted] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [switcherOpen, setSwitcherOpen] = useState(false)
=======

  const [isMounted, setIsMounted] = useState(false)

  const openState = useMemo(
    () => (defaultOpen ? { open: true } : {}),
    [defaultOpen]
  )
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150

  useEffect(() => {
    setIsMounted(true)
  }, [])

<<<<<<< HEAD
  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  if (!isMounted) return null

  const canCreateSubaccount =
    user?.role === 'AGENCY_OWNER' || user?.role === 'AGENCY_ADMIN'

  const openCreateSubaccount = () => {
    setSwitcherOpen(false)
    setMobileOpen(false)
    setOpen(
      <CustomModal
        title="Create subaccount"
        subheading="Each subaccount keeps its own logo, funnels, pipelines, contacts, and team permissions."
      >
        <SubAccountDetails
          agencyDetails={user?.Agency?.id as string}
          userId={user?.id as string}
          userName={user?.name || 'Owner'}
          subscriptionPrice={Number(user?.Agency?.Subscription?.price || 0)}
          currentSubAccountsCount={user?.Agency?.SubAccount?.length || 0}
        />
      </CustomModal>
    )
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between">
      <div className="min-w-0">
        <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-3 shadow-sm">
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md border border-border bg-secondary/50">
            <Image
              src={sidebarLogo || '/assets/nrs.svg'}
              alt={`${details?.name || 'Workspace'} logo`}
              fill
              className="object-contain p-1"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-foreground">
              {details?.name || 'Workspace'}
            </p>
            <p className="truncate font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              {user?.Agency?.id === details?.id ? 'Agency console' : 'Client subaccount'}
            </p>
          </div>
        </div>

        <Popover open={switcherOpen} onOpenChange={setSwitcherOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className="mt-3 flex h-auto w-full items-center justify-between gap-2 bg-card px-3 py-2.5 text-left"
              aria-label="Switch workspace account"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <Compass className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">
                    {details?.name}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {details?.address || 'Switch account'}
                  </p>
                </div>
              </div>
              <ChevronsUpDown className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="z-[200] w-[260px] p-0" align="start">
            <Command className="rounded-lg">
              <CommandInput placeholder="Filter accounts..." />
              <CommandList className="max-h-72">
                <CommandEmpty>No accounts found.</CommandEmpty>
                {canCreateSubaccount && user?.Agency && (
                  <CommandGroup heading="Agency">
                    <CommandItem className="p-0">
                      <Link
                        href={`/agency/${user.Agency.id}`}
                        onClick={() => setSwitcherOpen(false)}
                        className="flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-sm hover:bg-secondary"
                      >
                        <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded border border-border bg-card">
                          <Image
                            src={user.Agency.agencyLogo || '/assets/nrs.svg'}
                            alt={user.Agency.name}
                            fill
                            className="object-contain p-1"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium">{user.Agency.name}</p>
                          <p className="truncate text-xs text-muted-foreground">
                            {user.Agency.address}
                          </p>
                        </div>
                      </Link>
                    </CommandItem>
                  </CommandGroup>
                )}

                <CommandGroup heading="Client subaccounts">
                  {subAccounts?.length ? (
                    subAccounts.map((subaccount) => (
                      <CommandItem key={subaccount.id} className="p-0">
                        <Link
                          href={`/subaccount/${subaccount.id}`}
                          onClick={() => setSwitcherOpen(false)}
                          className="flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-sm hover:bg-secondary"
                        >
                          <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded border border-border bg-card">
                            <Image
                              src={subaccount.subAccountLogo || '/assets/nrs.svg'}
                              alt={subaccount.name}
                              fill
                              className="object-contain p-1"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-medium">{subaccount.name}</p>
                            <p className="truncate text-xs text-muted-foreground">
                              {subaccount.address}
                            </p>
                          </div>
                        </Link>
                      </CommandItem>
                    ))
                  ) : (
                    <div className="px-3 py-4 text-center text-xs text-muted-foreground">
                      No subaccounts yet
                    </div>
                  )}
                </CommandGroup>
              </CommandList>

              {canCreateSubaccount && (
                <div className="border-t border-border p-2">
                  <Button
                    type="button"
                    className="w-full"
                    size="sm"
                    onClick={openCreateSubaccount}
                  >
                    <PlusCircle className="h-4 w-4" aria-hidden="true" />
                    Create subaccount
                  </Button>
                </div>
              )}
            </Command>
          </PopoverContent>
        </Popover>

        <div className="mt-6">
          <p className="px-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Navigation
          </p>
          <Separator className="my-2.5" />
          <nav aria-label="Workspace navigation">
            <Command className="overflow-visible bg-transparent">
              <CommandInput
                placeholder="Jump to page..."
                className="h-9 text-sm"
              />
              <CommandList className="mt-2 max-h-none overflow-visible">
                <CommandEmpty className="py-4 text-center text-xs text-muted-foreground">
                  No matching pages
                </CommandEmpty>
                <CommandGroup className="overflow-visible p-0">
                  <div className="space-y-1">
                    {sidebarOpt.map((option) => {
                      const result = icons.find((icon) => icon.value === option.icon)
                      const isActive =
                        pathname === option.link ||
                        (option.link.split('/').length > 3 &&
                          pathname.startsWith(option.link))

                      return (
                        <CommandItem
                          key={option.id}
                          value={option.name}
                          className="p-0 aria-selected:bg-transparent"
                        >
                          <Link
                            href={option.link}
                            aria-current={isActive ? 'page' : undefined}
                            className={cn(
                              'flex min-h-[40px] w-full items-center gap-2.5 rounded-md border px-3 py-2 text-sm font-medium transition-colors duration-150',
                              isActive
                                ? 'border-primary/25 bg-primary/10 text-primary'
                                : 'border-transparent text-muted-foreground hover:bg-card hover:text-foreground'
                            )}
                          >
                            <span
                              className={cn(
                                'flex h-5 w-5 shrink-0 items-center justify-center',
                                isActive ? 'text-primary' : 'text-muted-foreground'
                              )}
                              aria-hidden="true"
                            >
                              {result ? <result.path /> : <Building2 className="h-4 w-4" />}
                            </span>
                            <span className="truncate">{option.name}</span>
                            {isActive && (
                              <span
                                className="ml-auto h-1.5 w-1.5 rounded-full bg-brass"
                                aria-hidden="true"
                              />
                            )}
                          </Link>
                        </CommandItem>
                      )
                    })}
                  </div>
=======
  if (!isMounted) return null

  return (
    <Sheet modal={false} {...openState}>
      <SheetTrigger asChild className="absolute left-4 top-4 z-[100] md:!hidden felx">
        <Button variant="outline" size={'icon'}>
          <Menu />
        </Button>
      </SheetTrigger>

      <SheetContent
        showX={!defaultOpen}
        side={'left'}
        className={clsx(
          'bg-background/80 backdrop-blur-xl fixed top-0 border-r-[1px] p-6',
          {
            'hidden md:inline-block z-0 w-[300px] box-border ': defaultOpen,
            'inline-block md:hidden z-[100] w-full': !defaultOpen,
          }
        )}
      >
        <div>
          <AspectRatio ratio={16 / 5}>
            <Image
              src={sidebarLogo}
              alt="Sidebar Logo"
              fill
              className="rounded-md object-contain"
            />
          </AspectRatio>
          <Popover>
            <PopoverTrigger asChild>
              <Button className="w-full my-4 flex items-center justify-between py-8" variant="ghost">
                <div className="flex items-center text-left gap-2">
                  <Compass />
                  <div className="flex flex-col">
                    {details.name}
                    <span className="text-muted-foreground">{details.address}</span>
                  </div>
                </div>
                <div>
                  <ChevronsUpDown size={16} className="text-muted-foreground" />
                </div>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[280px] h-80 mt-4 z-[200]">
              <Command className="rounded-lg">
                <CommandInput placeholder="Search Accounts..." />
                <CommandList className="pb-16">
                  <CommandEmpty> No results found</CommandEmpty>
                  {(user?.role === 'AGENCY_OWNER' || user?.role === 'AGENCY_ADMIN') && user?.Agency && (
                    <CommandGroup heading="Agency">
                      <CommandItem className="!bg-transparent my-2 text-primary broder-[1px] border-border p-2 rounded-md hover:!bg-muted cursor-pointer transition-all">
                        {defaultOpen ? (
                          <Link href={`/agency/${user?.Agency?.id}`} className="flex gap-4 w-full h-full">
                            <div className="relative w-16">
                              <Image
                                src={user?.Agency?.agencyLogo}
                                alt="Agency Logo"
                                fill
                                className="rounded-md object-contain"
                              />
                            </div>
                            <div className="flex flex-col flex-1">
                              {user?.Agency?.name}
                              <span className="text-muted-foreground">{user?.Agency?.address}</span>
                            </div>
                          </Link>
                        ) : (
                          <Link href={`/agency/${user?.Agency?.id}`} className="flex gap-4 w-full h-full">
                            <div className="relative w-16">
                              <Image
                                src={user?.Agency?.agencyLogo}
                                alt="Agency Logo"
                                fill
                                className="rounded-md object-contain"
                              />
                            </div>
                            <div className="flex flex-col flex-1">
                              {user?.Agency?.name}
                              <span className="text-muted-foreground">{user?.Agency?.address}</span>
                            </div>
                          </Link>
                        )}
                      </CommandItem>
                    </CommandGroup>
                  )}
                  <CommandGroup heading="Accounts">
                    {!!subAccounts
                      ? subAccounts.map((subaccount) => (
                          <CommandItem key={subaccount.id}>
                            {defaultOpen ? (
                              <Link href={`/subaccount/${subaccount.id}`} className="flex gap-4 w-full h-full">
                                <div className="relative w-16">
                                  <Image
                                    src={subaccount.subAccountLogo}
                                    alt="subaccount Logo"
                                    fill
                                    className="rounded-md object-contain"
                                  />
                                </div>
                                <div className="flex flex-col flex-1">
                                  {subaccount.name}
                                  <span className="text-muted-foreground">{subaccount.address}</span>
                                </div>
                              </Link>
                            ) : (
                              <Link href={`/subaccount/${subaccount.id}`} className="flex gap-4 w-full h-full">
                                <div className="relative w-16">
                                  <Image
                                    src={subaccount.subAccountLogo}
                                    alt="subaccount Logo"
                                    fill
                                    className="rounded-md object-contain"
                                  />
                                </div>
                                <div className="flex flex-col flex-1">
                                  {subaccount.name}
                                  <span className="text-muted-foreground">{subaccount.address}</span>
                                </div>
                              </Link>
                            )}
                          </CommandItem>
                        ))
                      : 'No Accounts'}
                  </CommandGroup>
                </CommandList>
                {(user?.role === 'AGENCY_OWNER' || user?.role === 'AGENCY_ADMIN') && (
                  <Button
                    className="w-full flex gap-2"
                    onClick={() => {
                      setOpen(
                        <CustomModal
                          title="Create Subaccount"
                          subheading="You Can Switch between your agency account and the subaccount from sidebar"
                        >
                          <SubAccountDetails
                            agencyDetails={user?.Agency?.id as string}
                            userId={user?.id as string}
                            userName={user.name}
                            subscriptionPrice={Number(user?.Agency?.Subscription?.price || 0)}
                            currentSubAccountsCount={user?.Agency?.SubAccount.length || 0}
                          />
                        </CustomModal>
                      )
                    }}
                  >
                    <PlusCircleIcon size={15} />
                    Create Sub Account
                  </Button>
                )}
              </Command>
            </PopoverContent>
          </Popover>
          <p className="text-muted-foreground text-xs mb-2">MENU LINKS</p>
          <Separator className="mb-4" />
          <nav className="relative">
            <Command className="rounded-lg overflow-visible bg-transparent">
              <CommandInput placeholder="Search..." />
              <CommandList className="py-4 overflow-visible">
                <CommandEmpty>No Results Found</CommandEmpty>
                <CommandGroup className="overflow-visible">
                  {sidebarOpt.map((sidebarOptions) => {
                    let val
                    const result = icons.find((icon) => icon.value === sidebarOptions.icon)
                    if (result) {
                      val = <result.path />
                    }
                    return (
                      <CommandItem key={sidebarOptions.id} className="md:w-full w-full">
                        <Link
                          href={sidebarOptions.link}
                          className="flex items-center gap-2 hover:bg-transparent rounded-md transition-all w-full md:w-[320px]"
                        >
                          {val}
                          <span>{sidebarOptions.name}</span>
                        </Link>
                      </CommandItem>
                    )
                  })}
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                </CommandGroup>
              </CommandList>
            </Command>
          </nav>
        </div>
<<<<<<< HEAD
      </div>

      <div className="border-t border-border pt-3 text-xs text-muted-foreground">
        <div className="flex items-center justify-between px-1">
          <span className="font-mono">NRS STUDIO</span>
          <span className="truncate max-w-[140px]">{user?.role?.replace('_', ' ')}</span>
        </div>
      </div>
    </div>
  )

  if (defaultOpen) {
    return (
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[280px] border-r border-border bg-secondary/50 p-5 md:block">
        {sidebarContent}
      </aside>
    )
  }

  return (
    <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          aria-label="Open workspace navigation"
          className="fixed left-4 top-3 z-40 h-10 w-10 bg-card md:hidden"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="left"
        className="w-[280px] border-r border-border bg-secondary/95 p-5 backdrop-blur-md md:hidden"
      >
        <VisuallyHidden>
          <DialogTitle>Workspace navigation</DialogTitle>
        </VisuallyHidden>
        {sidebarContent}
=======
        <VisuallyHidden>
          <DialogTitle>Navigation Menu</DialogTitle>
        </VisuallyHidden>
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
      </SheetContent>
    </Sheet>
  )
}

export default MenuOptions
