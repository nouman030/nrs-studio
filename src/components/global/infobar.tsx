'use client'
<<<<<<< HEAD

import { NotificationWithUser } from '@/lib/types'
import React, { useEffect, useState } from 'react'
=======
import { NotificationWithUser } from '@/lib/types'
import React, { useState } from 'react'
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
import { twMerge } from 'tailwind-merge'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '../ui/sheet'
import { Bell } from 'lucide-react'
import { Role } from '@prisma/client'
<<<<<<< HEAD
=======
import { Card } from '../ui/card'
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
import { Switch } from '../ui/switch'
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar'
import { ModeToggle } from './mode-toggle'
import { UserButton } from '@clerk/nextjs'
<<<<<<< HEAD
import { Button } from '../ui/button'
=======
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150

type Props = {
  notifications: NotificationWithUser | []
  role?: Role
  className?: string
  subAccountId?: string
<<<<<<< HEAD
  workspaceLabel?: string
}

const InfoBar = ({
  notifications,
  subAccountId,
  className,
  role,
  workspaceLabel,
}: Props) => {
  const [allNotifications, setAllNotifications] = useState(notifications)
  const [showAll, setShowAll] = useState(true)

  useEffect(() => {
    setAllNotifications(notifications)
  }, [notifications])

  const handleFilterChange = (checked: boolean) => {
    setShowAll(!checked)
    if (!checked) {
      setAllNotifications(notifications)
    } else if (notifications?.length) {
      setAllNotifications(
        notifications.filter((item) => item.subAccountId === subAccountId)
      )
    }
  }

  return (
    <header
      className={twMerge(
        'fixed inset-x-0 top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-background/90 px-4 pl-16 backdrop-blur-md sm:px-6 md:left-[280px] md:pl-6',
        className
      )}
    >
      <div className="min-w-0">
        <p className="truncate font-mono text-xs uppercase tracking-wider text-muted-foreground">
          {workspaceLabel || (subAccountId ? 'Client workspace' : 'Agency console')}
        </p>
      </div>

      <div className="flex items-center gap-2.5">
        <Sheet>
          <SheetTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Open activity notifications"
              className="relative h-10 w-10 bg-card"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {allNotifications && allNotifications.length > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brass px-1 font-mono text-[10px] font-semibold text-brass-foreground tabular-data"
                >
                  {allNotifications.length > 99 ? '99+' : allNotifications.length}
                </span>
              )}
            </Button>
          </SheetTrigger>

          <SheetContent className="flex w-full flex-col overflow-y-auto border-l border-border bg-card p-6 sm:max-w-md">
            <SheetHeader className="border-b border-border pb-4 text-left">
              <SheetTitle>Activity notifications</SheetTitle>
              <SheetDescription>
                Recent workspace events, subaccount updates, and billing changes.
              </SheetDescription>
              {(role === 'AGENCY_ADMIN' || role === 'AGENCY_OWNER') && subAccountId && (
                <div className="mt-3 flex items-center justify-between rounded-md border border-border bg-secondary/50 px-3 py-2.5 text-sm text-foreground">
                  <label htmlFor="notif-subaccount-filter" className="cursor-pointer font-medium">
                    Current subaccount only
                  </label>
                  <Switch
                    id="notif-subaccount-filter"
                    checked={!showAll}
                    onCheckedChange={handleFilterChange}
                  />
                </div>
              )}
            </SheetHeader>

            <div className="mt-4 flex-1 space-y-3">
              {allNotifications?.map((notification) => {
                const parts = notification.notification.split('|')
                return (
                  <div
                    key={notification.id}
                    className="flex items-start gap-3 rounded-md border border-border bg-background/60 p-3"
                  >
                    <Avatar className="h-9 w-9 border border-border">
                      <AvatarImage
                        src={notification.User.avatarUrl}
                        alt={notification.User.name}
                      />
                      <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                        {notification.User.name.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm leading-snug">
                        <span className="font-semibold">{parts[0]}</span>
                        <span className="text-muted-foreground">{parts[1]}</span>
                        <span className="font-semibold">{parts[2]}</span>
                      </p>
                      <p className="mt-1 font-mono text-xs text-muted-foreground">
                        {new Date(notification.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                )
              })}

              {(!allNotifications || allNotifications.length === 0) && (
                <div className="rounded-md border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
                  No notifications recorded yet.
                </div>
              )}
            </div>
          </SheetContent>
        </Sheet>

        <ModeToggle />
        <UserButton />
      </div>
    </header>
=======
}

const InfoBar = ({ notifications, subAccountId, className, role }: Props) => {
  const [allNotifications, setAllNotifications] = useState(notifications)
  const [showAll, setShowAll] = useState(true)

  const handleClick = () => {
    if (!showAll) {
      setAllNotifications(notifications)
    } else {
      if (notifications?.length !== 0) {
        setAllNotifications(
          notifications?.filter((item) => item.subAccountId === subAccountId) ??
            []
        )
      }
    }
    setShowAll((prev) => !prev)
  }

  return (
    <>
      <div
        className={twMerge(
          'fixed z-[20] md:left-[300px] left-0 right-0 top-0 p-3 bg-background/80 backdrop-blur-md flex  gap-4 items-center border-b-[1px] ',
          className
        )}
      >
        <div className="flex item s-center gap-2 ml-auto">
          <UserButton />
          <Sheet>
            <SheetTrigger>
              <div className="rounded-full w-9 h-9 bg-primary flex items-center justify-center text-white">
                <Bell size={17} />
              </div>
            </SheetTrigger>
            <SheetContent className="mt-4 mr-4 pr-4 overflow-auto rounded">
              <SheetHeader className="text-left">
                <SheetTitle>Notifications</SheetTitle>
                <SheetDescription>
                  {(role === 'AGENCY_ADMIN' || role === 'AGENCY_OWNER') && (
                    <Card className="flex items-center justify-between p-4">
                      Current Subaccount
                      <Switch onCheckedChange={handleClick} />
                    </Card>
                  )}
                </SheetDescription>
              </SheetHeader>
              {allNotifications?.map((notification) => (
                <div
                  key={notification.id}
                  className="flex flex-col gap-y-2 mb-2 overflow-x-auto text-ellipsis"
                >
                  <div className="flex gap-2">
                    <Avatar>
                      <AvatarImage
                        src={notification.User.avatarUrl}
                        alt="Profile Picture"
                      />
                      <AvatarFallback className="bg-primary">
                        {notification.User.name.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <p>
                        <span className="font-bold">
                          {notification.notification.split('|')[0]}
                        </span>
                        <span className="text-muted-foreground">
                          {notification.notification.split('|')[1]}
                        </span>
                        <span className="font-bold">
                          {notification.notification.split('|')[2]}
                        </span>
                      </p>
                      <small className="text-xs text-muted-foreground">
                        {new Date(notification.createdAt).toLocaleDateString()}
                      </small>
                    </div>
                  </div>
                </div>
              ))}
              {allNotifications?.length === 0 && (
                <div
                  className="flex items-center justify-center text-muted-foreground mb-4"
                  
                >
                  You have no notifications
                </div>
              )}
            </SheetContent>
          </Sheet>
          <ModeToggle />
        </div>
      </div>
    </>
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
  )
}

export default InfoBar
