'use client'

import {
  AuthUserWithAgencySigebarOptionsSubAccounts,
  UserWithPermissionsAndSubAccounts,
} from '@/lib/types'
import { useModal } from '@/providers/modal-provider'
import { Role, SubAccount, User } from '@prisma/client'
import React, { useEffect, useState } from 'react'
import { useToast } from '@/hooks/use-toast'
import { useRouter } from 'next/navigation'
import {
  changeUserPermissions,
  getAuthUserDetails,
  getUserPermissions,
  seveActivityLogsNotification,
  updateUser,
} from '@/lib/queries'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@/lib/zod-resolver'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../ui/card'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import FileUpload from '../global/file-upload'
import { Input } from '../ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select'
import { Button } from '../ui/button'
import Loading from '../global/loading'
import { Separator } from '../ui/separator'
import { Switch } from '../ui/switch'
import { v4 } from 'uuid'

type Props = {
  id: string | null
  type: 'agency' | 'subaccount'
  userData?: Partial<User>
  subAccounts?: SubAccount[]
  viewerRole?: Role
}

const UserDetails = ({ id, type, subAccounts, userData, viewerRole }: Props) => {
  const [subAccountPermissions, setSubAccountsPermissions] =
    useState<UserWithPermissionsAndSubAccounts | null>(null)
  const { data, setClose } = useModal()
  const [roleState, setRoleState] = useState('')
  const [loadingPermissions, setLoadingPermissions] = useState(false)
  const [authUserData, setAuthUserData] =
    useState<AuthUserWithAgencySigebarOptionsSubAccounts | null>(null)
  const { toast } = useToast()
  const router = useRouter()

  useEffect(() => {
    if (viewerRole || !subAccounts || subAccounts.length === 0) return
    const fetchDetails = async () => {
      const response = await getAuthUserDetails()
      if (response) setAuthUserData(response)
    }
    fetchDetails()
  }, [data?.user?.id, viewerRole, subAccounts])

  const userDataSchema = z.object({
    name: z.string().min(1, { message: 'Full name is required.' }),
    email: z.string().email({ message: 'Valid email is required.' }),
    avatarUrl: z.string(),
    role: z.enum([
      'AGENCY_OWNER',
      'AGENCY_ADMIN',
      'SUBACCOUNT_USER',
      'SUBACCOUNT_GUEST',
    ]),
  })

  const form = useForm<z.infer<typeof userDataSchema>>({
    resolver: zodResolver(userDataSchema),
    mode: 'onBlur',
    defaultValues: {
      name: userData?.name || data?.user?.name || '',
      email: userData?.email || data?.user?.email || '',
      avatarUrl: userData?.avatarUrl || data?.user?.avatarUrl || '',
      role: userData?.role || data?.user?.role || 'SUBACCOUNT_USER',
    },
  })

  const { reset } = form

  useEffect(() => {
    if (!subAccounts || subAccounts.length === 0) return
    const targetUserId = data.user?.id || userData?.id
    if (!targetUserId) return
    const loadPermissions = async () => {
      const permission = await getUserPermissions(targetUserId)
      setSubAccountsPermissions(permission)
    }
    loadPermissions()
  }, [data, userData?.id, subAccounts])

  useEffect(() => {
    if (data.user) {
      reset({
        name: data.user.name,
        email: data.user.email,
        avatarUrl: data.user.avatarUrl,
        role: data.user.role,
      })
    } else if (userData) {
      reset({
        name: userData.name || '',
        email: userData.email || '',
        avatarUrl: userData.avatarUrl || '',
        role: userData.role || 'SUBACCOUNT_USER',
      })
    }
  }, [
    userData?.id,
    userData?.name,
    userData?.email,
    userData?.avatarUrl,
    userData?.role,
    data?.user?.id,
    data?.user?.name,
    data?.user?.email,
    data?.user?.avatarUrl,
    data?.user?.role,
    reset,
  ])

  const onChangePermission = async (
    subAccountId: string,
    val: boolean,
    permissionsId: string | undefined
  ) => {
    const targetEmail = data.user?.email || userData?.email
    if (!targetEmail) return
    setLoadingPermissions(true)
    const response = await changeUserPermissions(
      permissionsId ? permissionsId : v4(),
      targetEmail,
      subAccountId,
      val
    )
    if (type === 'agency') {
      const subName = subAccounts?.find((s) => s.id === subAccountId)?.name
      try {
        await seveActivityLogsNotification({
          agencyId: authUserData?.Agency?.id || (id ?? undefined),
          description: `Updated ${userData?.name || data.user?.name || targetEmail} access to | ${subName || 'subaccount'}`,
          subaccountId: subAccountId,
        })
      } catch {
        // Non-blocking audit log notification
      }
    }

    if (response) {
      toast({
        title: 'Permissions updated',
        description: 'Subaccount access has been saved.',
      })
      const targetUserId = data.user?.id || userData?.id
      if (targetUserId) {
        const refreshed = await getUserPermissions(targetUserId)
        setSubAccountsPermissions(refreshed)
      }
    } else {
      toast({
        variant: 'destructive',
        title: 'Update failed',
        description: 'Could not update subaccount permissions.',
      })
    }
    router.refresh()
    setLoadingPermissions(false)
  }

  const onSubmit = async (values: z.infer<typeof userDataSchema>) => {
    if (!id) return
    if (userData || data?.user) {
      try {
        const targetId = userData?.id || data?.user?.id
        const updatedUser = await updateUser({
          ...values,
          ...(targetId ? { id: targetId } : {}),
        })
        const authorizedSubaccounts =
          authUserData?.Agency?.SubAccount.filter((subacc) =>
            authUserData.Permissions.find(
              (p) => p.subAccountId === subacc.id && p.access
            )
          ) || []

        if (authorizedSubaccounts.length > 0) {
          try {
            await Promise.all(
              authorizedSubaccounts.map((subaccount) =>
                seveActivityLogsNotification({
                  agencyId: authUserData?.Agency?.id || (type === 'agency' ? id : undefined),
                  description: `Updated ${values.name} profile`,
                  subaccountId: subaccount.id,
                })
              )
            )
          } catch {
            // Non-blocking audit log notification
          }
        }

        if (updatedUser) {
          toast({
            title: 'Profile saved',
            description: 'User information has been updated.',
          })
          setClose()
          router.refresh()
        } else {
          toast({
            variant: 'destructive',
            title: 'Update failed',
            description: 'Could not update user information.',
          })
        }
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Update failed',
          description:
            error instanceof Error
              ? error.message
              : 'Could not update user information.',
        })
      }
    }
  }

  return (
    <Card className="w-full">
      <CardHeader className="border-b border-border pb-5">
        <CardTitle>User profile &amp; permissions</CardTitle>
        <CardDescription>
          Update member details, role assignment, and per-subaccount access.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              disabled={form.formState.isSubmitting}
              control={form.control}
              name="avatarUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Profile picture</FormLabel>
                  <FormControl>
                    <FileUpload
                      apiEndpoint="avatar"
                      value={field.value}
                      onchange={field.onChange}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              disabled={form.formState.isSubmitting}
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full name</FormLabel>
                  <FormControl>
                    <Input required placeholder="Full name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              disabled={form.formState.isSubmitting}
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email address</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      readOnly={
                        Boolean(userData?.id || data?.user?.id) ||
                        form.formState.isSubmitting
                      }
                      placeholder="Email"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              disabled={form.formState.isSubmitting}
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Workspace role</FormLabel>
                  <Select
                    disabled={field.value === 'AGENCY_OWNER'}
                    onValueChange={(value) => {
                      if (
                        value === 'SUBACCOUNT_USER' ||
                        value === 'SUBACCOUNT_GUEST'
                      ) {
                        setRoleState(
                          'Enable subaccount switches below to grant access to specific client workspaces.'
                        )
                      } else {
                        setRoleState('')
                      }
                      field.onChange(value)
                    }}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select user role..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="AGENCY_ADMIN">Agency Admin</SelectItem>
                      {(data?.user?.role === 'AGENCY_OWNER' ||
                        userData?.role === 'AGENCY_OWNER') && (
                        <SelectItem value="AGENCY_OWNER">Agency Owner</SelectItem>
                      )}
                      <SelectItem value="SUBACCOUNT_USER">Subaccount User</SelectItem>
                      <SelectItem value="SUBACCOUNT_GUEST">Subaccount Guest</SelectItem>
                    </SelectContent>
                  </Select>
                  {roleState && (
                    <p className="text-xs text-muted-foreground">{roleState}</p>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button disabled={form.formState.isSubmitting} type="submit">
              {form.formState.isSubmitting ? (
                <>
                  <Loading />
                  Saving...
                </>
              ) : (
                'Save user details'
              )}
            </Button>

            {(viewerRole || authUserData?.role) === 'AGENCY_OWNER' &&
              subAccounts &&
              subAccounts.length > 0 && (
              <div className="pt-2">
                <Separator className="my-5" />
                <FormLabel className="text-sm font-semibold">
                  Subaccount permissions
                </FormLabel>
                <FormDescription className="mb-4 mt-1">
                  Control which client subaccounts this team member can open.
                </FormDescription>
                <div className="space-y-2.5">
                  {subAccounts.map((subAccount) => {
                    const subAccountPermissionsDetails =
                      subAccountPermissions?.Permissions.find(
                        (p) => p.subAccountId === subAccount.id
                      )
                    return (
                      <div
                        key={subAccount.id}
                        className="flex items-center justify-between rounded-md border border-border bg-secondary/35 px-4 py-3"
                      >
                        <p className="text-sm font-medium">{subAccount.name}</p>
                        <Switch
                          disabled={loadingPermissions}
                          checked={!!subAccountPermissionsDetails?.access}
                          onCheckedChange={(permission) => {
                            onChangePermission(
                              subAccount.id,
                              permission,
                              subAccountPermissionsDetails?.id
                            )
                          }}
                        />
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}

export default UserDetails
