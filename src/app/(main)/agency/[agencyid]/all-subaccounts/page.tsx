import { AlertDescription } from '@/components/ui/alert'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { getAuthUserDetails } from '@/lib/queries'
import { SubAccount } from '@prisma/client'
import Image from 'next/image'
import Link from 'next/link'
<<<<<<< HEAD
import React from 'react'
import DeleteButton from './_components/delete-button'
import CreateSubaccountButton from './_components/create-subaccount-btn'
import { Building2, Trash2 } from 'lucide-react'

type Props = {
  params: Promise<{ agencyid: string }>
}

const AllSubaccountsPage = async ({ params }: Props) => {
  const { agencyid } = await params
  const user = await getAuthUserDetails()
  if (!user) return null

  const subaccounts = user.Agency?.SubAccount || []

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Client subaccounts
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage isolated client workspaces, switch dashboards, or remove unused accounts.
          </p>
        </div>
        <CreateSubaccountButton
          user={user}
          id={agencyid}
          className="w-full sm:w-auto"
        />
      </div>

      <div className="rounded-lg border border-border bg-card shadow-sheet">
        <Command className="bg-transparent">
          <div className="border-b border-border px-2 py-1">
            <CommandInput placeholder="Search client subaccounts..." />
          </div>
          <CommandList className="max-h-none p-4">
            <CommandEmpty className="py-10 text-center text-sm text-muted-foreground">
              No matching subaccounts found.
            </CommandEmpty>
            <CommandGroup>
              {subaccounts.length > 0 ? (
                <div className="space-y-3">
                  {subaccounts.map((subaccount: SubAccount) => (
                    <CommandItem
                      key={subaccount.id}
                      value={`${subaccount.name} ${subaccount.address}`}
                      className="flex flex-col justify-between gap-4 rounded-lg border border-border bg-background/60 p-4 aria-selected:bg-secondary/50 sm:flex-row sm:items-center"
                    >
                      <Link
                        href={`/subaccount/${subaccount.id}`}
                        className="flex min-w-0 flex-1 items-center gap-4"
                      >
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md border border-border bg-card">
                          <Image
                            src={subaccount.subAccountLogo || '/assets/nrs.svg'}
                            alt={subaccount.name}
                            fill
                            className="object-contain p-1.5"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-base font-semibold text-foreground">
                            {subaccount.name}
                          </p>
                          <p className="truncate text-sm text-muted-foreground">
                            {subaccount.address}
                          </p>
                        </div>
                      </Link>

                      <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/subaccount/${subaccount.id}`}>
                            Open workspace
                          </Link>
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-destructive/30 text-destructive hover:bg-destructive hover:text-destructive-foreground"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                              Delete
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>
                                Delete {subaccount.name}?
                              </AlertDialogTitle>
                              <AlertDescription>
                                This action cannot be undone. All funnels, pipelines, contacts,
                                and media inside this subaccount will be permanently deleted.
                              </AlertDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction asChild>
                                <DeleteButton subaccountId={subaccount.id} />
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </CommandItem>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-border py-14 text-center">
                  <Building2 className="mb-3 h-10 w-10 text-muted-foreground" aria-hidden="true" />
                  <h2 className="text-base font-semibold">No subaccounts yet</h2>
                  <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                    Create your first client subaccount to separate funnels, leads, and permissions.
                  </p>
=======

import React from 'react'
import DeleteButton from './_components/delete-button'
import CreateSubaccountButton from './_components/create-subaccount-btn'

type Props = {
  params: { agencyId: string }
}

const AllSubaccountsPage = async ({ params }: Props) => {
  const user = await getAuthUserDetails()
  if (!user) return

  return (
    <div className="flex flex-col ">
        <CreateSubaccountButton
          user={user}
          id={params.agencyId}
          className="w-[200px] self-end m-6"
        />
        <Command className="rounded-lg bg-transparent">
          <CommandInput placeholder="Search Account..." />
          <CommandList>
            <CommandEmpty>No Results Found.</CommandEmpty>
            <CommandGroup heading="Sub Accounts">
              {!!user.Agency?.SubAccount.length ? (
                user.Agency.SubAccount.map((subaccount: SubAccount) => (
                  <CommandItem
                    key={subaccount.id}
                    className="h-32 !bg-background my-2 text-primary/100 border-[1px] border-border p-4 rounded-lg hover:!bg-background cursor-pointer transition-all"
                  >
                    <Link
                      href={`/subaccount/${subaccount.id}`}
                      className="flex gap-4 w-full h-full"
                    >
                      <div className="relative w-32">
                        <Image
                          src={subaccount.subAccountLogo}
                          alt="subaccount logo"
                          fill
                          className="rounded-md object-contain bg-muted/50 p-4"
                        />
                      </div>
                      <div className="flex flex-col justify-between">
                        <div className="flex flex-col">
                          {subaccount.name}
                          <span className="text-muted-foreground text-xs">
                            {subaccount.address}
                          </span>
                        </div>
                      </div>
                    </Link>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          size={'sm'}
                          variant={'destructive'}
                          className="w-20 hover:bg-red-600 hover:text-white !text-white"
                        >
                          Delete
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle className="text-left">
                            Are you absolutely sure?
                          </AlertDialogTitle>
                          <AlertDescription className="text-left">
                            This action cannot be undone. This will delete the
                            subaccount and all data related to the subaccount.
                          </AlertDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter className="flex items-center">
                          <AlertDialogCancel className="mb-2">
                            Cancel
                          </AlertDialogCancel>
                          <AlertDialogAction className="bg-destructive hover:bg-destructive">
                            <DeleteButton subaccountId={subaccount.id} />
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </CommandItem>
                ))
              ) : (
                <div className="text-muted-foreground text-center p-4">
                  No Sub accounts
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                </div>
              )}
            </CommandGroup>
          </CommandList>
        </Command>
      </div>
<<<<<<< HEAD
    </div>
=======
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
  )
}

export default AllSubaccountsPage
<<<<<<< HEAD
=======

>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
