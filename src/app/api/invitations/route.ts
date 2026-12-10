import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentUserAgency } from '@/lib/auth-user'

const canManageAgencyInvitations = (
  user: Awaited<ReturnType<typeof getCurrentUserAgency>>,
  agencyId: string
) =>
  Boolean(
    user &&
      user.agencyId === agencyId &&
      (user.role === 'AGENCY_OWNER' || user.role === 'AGENCY_ADMIN')
  )

export async function GET(request: Request) {
  try {
    const user = await getCurrentUserAgency()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const requestedAgencyId = searchParams.get('agencyId') || user.agencyId

    if (!requestedAgencyId || !canManageAgencyInvitations(user, requestedAgencyId)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const invitations = await db.invitation.findMany({
      where: { agencyId: requestedAgencyId },
      orderBy: { email: 'asc' },
    })

    return NextResponse.json({ invitations })
  } catch (error) {
    console.error('Error listing invitations:', error)
    return NextResponse.json(
      { error: 'Failed to load invitations' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUserAgency()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) {
      return NextResponse.json(
        { error: 'Invitation ID is required' },
        { status: 400 }
      )
    }

    const invitation = await db.invitation.findUnique({
      where: { id },
    })

    if (!invitation) {
      return NextResponse.json(
        { error: 'Invitation not found' },
        { status: 404 }
      )
    }

    if (!canManageAgencyInvitations(user, invitation.agencyId)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const updated = await db.invitation.update({
      where: { id },
      data: { status: 'REVOKED' },
    })

    return NextResponse.json({ success: true, invitation: updated })
  } catch (error) {
    console.error('Error revoking invitation:', error)
    return NextResponse.json(
      { error: 'Failed to revoke invitation' },
      { status: 500 }
    )
  }
}
