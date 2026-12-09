'use client'
<<<<<<< HEAD

=======
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
import {
  AuthUserWithAgencySigebarOptionsSubAccounts,
  UserWithPermissionsAndSubAccounts,
} from '@/lib/types'
import { useModal } from '@/providers/modal-provider'
import { SubAccount, User } from '@prisma/client'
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
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../ui/card'
<<<<<<< HEAD
=======

>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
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
}

const UserDetails = ({ id, type, subAccounts, userData }: Props) => {
  const [subAccountPermissions, setSubAccountsPermissions] =
    useState<UserWithPermissionsAndSubAccounts | null>(null)
<<<<<<< HEAD
=======

>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
  const { data, setClose } = useModal()
  const [roleState, setRoleState] = useState('')
  const [loadingPermissions, setLoadingPermissions] = useState(false)
  const [authUserData, setAuthUserData] =
    useState<AuthUserWithAgencySigebarOptionsSubAccounts | null>(null)
  const { toast } = useToast()
  const router = useRouter()

<<<<<<< HEAD
  useEffect(() => {
    const fetchDetails = async () => {
      const response = await getAuthUserDetails()
      if (response) setAuthUserData(response)
    }
    fetchDetails()
  }, [data])

  const userDataSchema = z.object({
    name: z.string().min(1, { message: 'Full name is required.' }),
    email: z.string().email({ message: 'Valid email is required.' }),
=======
  //Get authUSerDtails

  useEffect(() => {
    if (data.user) {
      const fetchDetails = async () => {
        const response = await getAuthUserDetails()
        if (response) setAuthUserData(response)
      }
      fetchDetails()
    }
  }, [data])

  const userDataSchema = z.object({
    name: z.string().min(1),
    email: z.string().email(),
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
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
<<<<<<< HEAD
    mode: 'onBlur',
    defaultValues: {
      name: userData?.name || data?.user?.name || '',
      email: userData?.email || data?.user?.email || '',
      avatarUrl: userData?.avatarUrl || data?.user?.avatarUrl || '',
      role: userData?.role || data?.user?.role || 'SUBACCOUNT_USER',
=======
    mode: 'onChange',
    defaultValues: {
      name: userData ? userData.name : data?.user?.name,
      email: userData ? userData.email : data?.user?.email,
      avatarUrl: userData ? userData.avatarUrl : data?.user?.avatarUrl,
      role: userData ? userData.role : data?.user?.role,
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
    },
  })

  useEffect(() => {
<<<<<<< HEAD
    const targetUserId = data.user?.id || userData?.id
    if (!targetUserId) return
    const loadPermissions = async () => {
      const permission = await getUserPermissions(targetUserId)
      setSubAccountsPermissions(permission)
    }
    loadPermissions()
  }, [data, userData?.id])

  useEffect(() => {
    if (data.user) {
      form.reset({
        name: data.user.name,
        email: data.user.email,
        avatarUrl: data.user.avatarUrl,
        role: data.user.role,
      })
    } else if (userData) {
      form.reset({
        name: userData.name || '',
        email: userData.email || '',
        avatarUrl: userData.avatarUrl || '',
        role: userData.role || 'SUBACCOUNT_USER',
      })
    }
  }, [userData, data, form])
=======
    if (!data.user) return
    const getPermissions = async () => {
      if (!data.user) return
      const permission = await getUserPermissions(data.user.id)
      setSubAccountsPermissions(permission)
    }
    getPermissions()
  }, [data, form])

  useEffect(() => {
    if (data.user) {
      form.reset(data.user)
    }
    if (userData) {
      form.reset(userData)
    }
  }, [userData, data])
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150

  const onChangePermission = async (
    subAccountId: string,
    val: boolean,
    permissionsId: string | undefined
  ) => {
<<<<<<< HEAD
    const targetEmail = data.user?.email || userData?.email
    if (!targetEmail) return
    setLoadingPermissions(true)
    const response = await changeUserPermissions(
      permissionsId ? permissionsId : v4(),
      targetEmail,
=======
    if (!data.user?.email) return
    setLoadingPermissions(true)
    const response = await changeUserPermissions(
      permissionsId ? permissionsId : v4(),
      data.user.email,
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
      subAccountId,
      val
    )
    if (type === 'agency') {
<<<<<<< HEAD
      const subName = subAccounts?.find((s) => s.id === subAccountId)?.name
      await seveActivityLogsNotification({
        agencyId: authUserData?.Agency?.id,
        description: `Updated ${userData?.name || data.user?.name || targetEmail} access to | ${subName || 'subaccount'}`,
        subaccountId: subAccountId,
=======
      await seveActivityLogsNotification({
        agencyId: authUserData?.Agency?.id,
        description: `Gave ${userData?.name} access to | ${
          subAccountPermissions?.Permissions.find(
            (p) => p.subAccountId === subAccountId
          )?.SubAccount.name
        } `,
        subaccountId: subAccountPermissions?.Permissions.find(
          (p) => p.subAccountId === subAccountId
        )?.SubAccount.id,
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
      })
    }

    if (response) {
      toast({
<<<<<<< HEAD
        title: 'Permissions updated',
        description: 'Subaccount access has been saved.',
      })
      const targetUserId = data.user?.id || userData?.id
      if (targetUserId) {
        const refreshed = await getUserPermissions(targetUserId)
        setSubAccountsPermissions(refreshed)
=======
        title: 'Success',
        description: 'The request was successfull',
      })
      if (subAccountPermissions) {
        subAccountPermissions.Permissions.find((perm) => {
          if (perm.subAccountId === subAccountId) {
            return { ...perm, access: !perm.access }
          }
          return perm
        })
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
      }
    } else {
      toast({
        variant: 'destructive',
<<<<<<< HEAD
        title: 'Update failed',
        description: 'Could not update subaccount permissions.',
=======
        title: 'Failed',
        description: 'Could not update permissions',
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
      })
    }
    router.refresh()
    setLoadingPermissions(false)
  }

  const onSubmit = async (values: z.infer<typeof userDataSchema>) => {
    if (!id) return
    if (userData || data?.user) {
      const updatedUser = await updateUser(values)
<<<<<<< HEAD
      const authorizedSubaccounts =
        authUserData?.Agency?.SubAccount.filter((subacc) =>
          authUserData.Permissions.find(
            (p) => p.subAccountId === subacc.id && p.access
          )
        ) || []

      for (const subaccount of authorizedSubaccounts) {
        await seveActivityLogsNotification({
          agencyId: undefined,
          description: `Updated ${values.name} profile`,
          subaccountId: subaccount.id,
        })
      }

      if (updatedUser) {
        toast({
          title: 'Profile saved',
          description: 'User information has been updated.',
=======
      authUserData?.Agency?.SubAccount.filter((subacc) =>
        authUserData.Permissions.find(
          (p) => p.subAccountId === subacc.id && p.access
        )
      ).forEach(async (subaccount) => {
        await seveActivityLogsNotification({
          agencyId: undefined,
          description: `Updated ${userData?.name} information`,
          subaccountId: subaccount.id,
        })
      })

      if (updatedUser) {
        toast({
          title: 'Success',
          description: 'Update User Information',
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
        })
        setClose()
        router.refresh()
      } else {
        toast({
          variant: 'destructive',
<<<<<<< HEAD
          title: 'Update failed',
          description: 'Could not update user information.',
        })
      }
=======
          title: 'Oppse!',
          description: 'Could not update user information',
        })
      }
    } else {
      console.log('Error could not submit')
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
    }
  }

  return (
    <Card className="w-full">
<<<<<<< HEAD
      <CardHeader className="border-b border-border pb-5">
        <CardTitle>User profile &amp; permissions</CardTitle>
        <CardDescription>
          Update member details, role assignment, and per-subaccount access.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
=======
      <CardHeader>
        <CardTitle>User Details</CardTitle>
        <CardDescription>Add or update your information</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4"
          >
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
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
<<<<<<< HEAD
                <FormItem>
                  <FormLabel>Full name</FormLabel>
                  <FormControl>
                    <Input required placeholder="Full name" {...field} />
=======
                <FormItem className="flex-1">
                  <FormLabel>User full name</FormLabel>
                  <FormControl>
                    <Input
                      required
                      placeholder="Full Name"
                      {...field}
                    />
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
<<<<<<< HEAD

=======
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
            <FormField
              disabled={form.formState.isSubmitting}
              control={form.control}
              name="email"
              render={({ field }) => (
<<<<<<< HEAD
                <FormItem>
                  <FormLabel>Email address</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
=======
                <FormItem className="flex-1">
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                      readOnly={
                        userData?.role === 'AGENCY_OWNER' ||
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
<<<<<<< HEAD

=======
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
            <FormField
              disabled={form.formState.isSubmitting}
              control={form.control}
              name="role"
              render={({ field }) => (
<<<<<<< HEAD
                <FormItem>
                  <FormLabel>Workspace role</FormLabel>
=======
                <FormItem className="flex-1">
                  <FormLabel> User Role</FormLabel>
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                  <Select
                    disabled={field.value === 'AGENCY_OWNER'}
                    onValueChange={(value) => {
                      if (
                        value === 'SUBACCOUNT_USER' ||
                        value === 'SUBACCOUNT_GUEST'
                      ) {
                        setRoleState(
<<<<<<< HEAD
                          'Enable subaccount switches below to grant access to specific client workspaces.'
=======
                          'You need to have subaccounts to assign Subaccount access to team members.'
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                        )
                      } else {
                        setRoleState('')
                      }
                      field.onChange(value)
                    }}
<<<<<<< HEAD
                    value={field.value}
=======
                    defaultValue={field.value}
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select user role..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
<<<<<<< HEAD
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
=======
                      <SelectItem value="AGENCY_ADMING">
                        Agency Admin
                      </SelectItem>
                      {(data?.user?.role === 'AGENCY_OWNER' ||
                        userData?.role === 'AGENCY_OWNER') && (
                        <SelectItem value="AGENCY_OWNER">
                          Agency Owner
                        </SelectItem>
                      )}
                      <SelectItem value="SUBACCOUNT_USER">
                        Sub Account User
                      </SelectItem>
                      <SelectItem value="SUBACCOUNT_GUEST">
                        Sub Account Guest
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-muted-foreground">{roleState}</p>
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                </FormItem>
              )}
            />

<<<<<<< HEAD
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

            {authUserData?.role === 'AGENCY_OWNER' && subAccounts && subAccounts.length > 0 && (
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
=======
            <Button
              disabled={form.formState.isSubmitting}
              type="submit"
            >
              {form.formState.isSubmitting ? <Loading /> : 'Save User Details'}
            </Button>
            {authUserData?.role === 'AGENCY_OWNER' && (
              <div>
                <Separator className="my-4" />
                <FormLabel> User Permissions</FormLabel>
                <FormDescription className="mb-4">
                  You can give Sub Account access to team member by turning on
                  access control for each Sub Account. This is only visible to
                  agency owners
                </FormDescription>
                <div className="flex flex-col gap-4">
                  {subAccounts?.map((subAccount) => {
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                    const subAccountPermissionsDetails =
                      subAccountPermissions?.Permissions.find(
                        (p) => p.subAccountId === subAccount.id
                      )
                    return (
                      <div
                        key={subAccount.id}
<<<<<<< HEAD
                        className="flex items-center justify-between rounded-md border border-border bg-secondary/35 px-4 py-3"
                      >
                        <p className="text-sm font-medium">{subAccount.name}</p>
                        <Switch
                          disabled={loadingPermissions}
                          checked={!!subAccountPermissionsDetails?.access}
=======
                        className="flex items-center justify-between rounded-lg border p-4"
                      >
                        <div>
                          <p>{subAccount.name}</p>
                        </div>
                        <Switch
                          disabled={loadingPermissions}
                          checked={subAccountPermissionsDetails?.access}
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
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
