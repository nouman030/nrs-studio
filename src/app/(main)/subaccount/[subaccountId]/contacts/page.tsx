import BlurPage from '@/components/global/blur-page'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { db } from '@/lib/db'
import { Contact, SubAccount, Ticket } from '@prisma/client'
import { format } from 'date-fns'
import React from 'react'
import CraeteContactButton from './_components/create-contact-btn'

type Props = {
<<<<<<< HEAD
    params: Promise<{ subaccountId: string }>
=======
    params : {subaccountId : string}
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
}

const ContactPage = async ({params}: Props) => {
    const pr = await params
    type SubAccountWithContacts = SubAccount & {
        Contact: (Contact & { Ticket: Ticket[] })[]
      }
    
      const contacts = (await db.subAccount.findUnique({
        where: {
          id: pr.subaccountId,
        },
    
        include: {
          Contact: {
            include: {
              Ticket: {
                select: {
                  value: true,
                },
              },
            },
            orderBy: {
              createdAt: 'asc',
            },
          },
        },
      })) as SubAccountWithContacts

<<<<<<< HEAD
      const allContacts = contacts?.Contact || []
      const formatTotal = (Tickets: Ticket[]) => {
        if (!Tickets || !Tickets.length) return '₹0.00'
        const amt = new Intl.NumberFormat('en-IN', {
          style: 'currency',
          currency: 'INR',
        })
        const laneAmt = Tickets.reduce(
          (sum, ticket) => sum + (Number(ticket?.value) || 0),
          0
        )

        return amt.format(laneAmt)
      }

  return (
    <BlurPage>
      <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="heading-2 text-foreground">Contacts</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Captured leads, active deal records, and cumulative pipeline value for this subaccount.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="secondary" className="font-mono tabular-data">
              {allContacts.length} total
            </Badge>
            <CraeteContactButton subaccountId={pr.subaccountId} />
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead scope="col" className="min-w-[200px]">Name</TableHead>
                <TableHead scope="col" className="min-w-[240px]">Email</TableHead>
                <TableHead scope="col">Status</TableHead>
                <TableHead scope="col">Created Date</TableHead>
                <TableHead scope="col" className="text-right">Total Value</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allContacts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-28 text-center text-sm text-muted-foreground">
                    No contacts added yet. Create your first client contact above.
                  </TableCell>
                </TableRow>
              ) : (
                allContacts.map((contact) => (
                  <TableRow key={contact.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8 border border-border">
                          <AvatarImage alt={contact.name} />
                          <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                            {contact.name.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <span className="truncate font-medium text-foreground">{contact.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{contact.email}</TableCell>
                    <TableCell>
                      {formatTotal(contact.Ticket) === '₹0.00' ? (
                        <Badge variant="secondary">Inactive</Badge>
                      ) : (
                        <Badge variant="success">Active</Badge>
                      )}
                    </TableCell>
                    <TableCell className="font-mono text-xs tabular-data text-muted-foreground">
                      {format(contact.createdAt, 'dd MMM yyyy')}
                    </TableCell>
                    <TableCell className="text-right font-mono font-medium tabular-data text-foreground">
                      {formatTotal(contact.Ticket)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </BlurPage>
=======
      const allContacts = contacts.Contact
      const formatTotal = (Tickets : Ticket[]) =>{
        if(!Tickets || !Tickets.length) return '₹0.00'
        const amt = new Intl.NumberFormat(undefined, {
            style: 'currency',
            currency: 'INR',
          })
          const laneAmt = Tickets.reduce(
            (sum, ticket) => sum + (Number(ticket?.value) || 0),
            0
          )
      
          return amt.format(laneAmt)
      }
    
  return (
  <BlurPage >
     <h1 className="text-4xl p-4">Contacts</h1>
     <CraeteContactButton subaccountId={pr.subaccountId} />
     <Table>
      <TableHeader>
      <TableRow>
            <TableHead className="w-[200px]">Name</TableHead>
            <TableHead className="w-[300px]">Email</TableHead>
            <TableHead className="w-[200px]">Active</TableHead>
            <TableHead>Created Date</TableHead>
            <TableHead className="text-right">Total Value</TableHead>
          </TableRow>
      </TableHeader>
      <TableBody className="font-medium truncate">
      {allContacts.map((contact) => (
            <TableRow key={contact.id}>
              <TableCell>
                <Avatar>
                  <AvatarImage alt="@shadcn" />
                  <AvatarFallback className="bg-primary text-white">
                    {contact.name.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </TableCell>
              <TableCell>{contact.email}</TableCell>
              <TableCell>
                {formatTotal(contact.Ticket) === '₹0.00' ? (
                  <Badge variant={'destructive'}>Inactive</Badge>
                ) : (
                  <Badge className="bg-emerald-700">Active</Badge>
                )}
              </TableCell>
              <TableCell>{format(contact.createdAt, 'MM/dd/yyyy')}</TableCell>
              <TableCell className="text-right">
                {formatTotal(contact.Ticket)}
              </TableCell>
            </TableRow>
          ))}
      </TableBody>
     </Table>
  </BlurPage>
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
  )
}

export default ContactPage