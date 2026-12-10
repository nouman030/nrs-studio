"use client"

import type React from "react"
import { useEffect, useState, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card"
import { Badge } from "../ui/badge"
import { Button } from "../ui/button"
import { Loader2, RefreshCw, Trash2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Invitation {
  id: string
  email: string
  role: string
  status: "PENDING" | "ACCEPTED" | "EXPIRED" | "REVOKED"
  createdAt?: string | null
  expiresAt?: string | null
}

interface InvitationsListProps {
  agencyId: string
  initialInvitations?: Invitation[]
}

const InvitationsList: React.FC<InvitationsListProps> = ({
  agencyId,
  initialInvitations,
}) => {
  const [invitations, setInvitations] = useState<Invitation[]>(
    initialInvitations ?? []
  )
  const [loading, setLoading] = useState(initialInvitations === undefined)
  const [revoking, setRevoking] = useState<string | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    if (initialInvitations !== undefined) {
      setInvitations(initialInvitations)
      setLoading(false)
    }
  }, [initialInvitations])

  const fetchInvitations = useCallback(async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/invitations?agencyId=${agencyId}`)

      if (!response.ok) {
        throw new Error("Failed to fetch invitations")
      }

      const data = await response.json()
      setInvitations(data.invitations)
    } catch (error) {
      console.error("Error fetching invitations:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load invitations",
      })
    } finally {
      setLoading(false)
    }
  }, [agencyId, toast])

  useEffect(() => {
    if (initialInvitations === undefined) {
      fetchInvitations()
    }
  }, [fetchInvitations, initialInvitations])

  const handleRevokeInvitation = async (id: string) => {
    try {
      setRevoking(id)
      const response = await fetch(`/api/invitations?id=${id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Failed to revoke invitation")
      }

      // Update the local state
      setInvitations(invitations.map((inv) => (inv.id === id ? { ...inv, status: "REVOKED" } : inv)))

      toast({
        title: "Success",
        description: "Invitation has been revoked",
      })
    } catch (error) {
      console.error("Error revoking invitation:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to revoke invitation",
      })
    } finally {
      setRevoking(null)
    }
  }

  const formatRole = (role: string) => {
    switch (role) {
      case "AGENCY_OWNER":
        return "Agency Owner"
      case "AGENCY_ADMIN":
        return "Agency Admin"
      case "SUBACCOUNT_USER":
        return "Subaccount User"
      case "SUBACCOUNT_GUEST":
        return "Subaccount Guest"
      default:
        return role
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const getStatusVariant = (status: string): "brass" | "success" | "secondary" | "destructive" => {
    switch (status) {
      case "PENDING":
        return "brass"
      case "ACCEPTED":
        return "success"
      case "REVOKED":
        return "destructive"
      default:
        return "secondary"
    }
  }

  const pendingInvitations = invitations.filter((inv) => inv.status === "PENDING")

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <CardTitle>Pending Invitations</CardTitle>
          <CardDescription>Review open invitations or revoke unused links</CardDescription>
        </div>
        <Button
          variant="outline"
          size="icon"
          onClick={fetchInvitations}
          disabled={loading}
          aria-label="Refresh invitations"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
        </Button>
      </CardHeader>
      <CardContent className="pt-6">
        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : pendingInvitations.length === 0 ? (
          <div className="rounded-md border border-dashed border-border py-8 text-center text-sm text-muted-foreground">
            No pending invitations right now.
          </div>
        ) : (
          <div className="divide-y divide-border rounded-md border border-border">
            {pendingInvitations.map((invitation) => (
              <div
                key={invitation.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="truncate text-sm font-medium text-foreground">{invitation.email}</div>
                  <div className="text-xs text-muted-foreground">
                    {formatRole(invitation.role)}
                    {invitation.createdAt ? (
                      <>
                        {" "}
                        · Sent{" "}
                        <span className="font-mono tabular-data">{formatDate(invitation.createdAt)}</span>
                      </>
                    ) : null}
                    {invitation.expiresAt ? (
                      <>
                        {" "}
                        · Expires{" "}
                        <span className="font-mono tabular-data">{formatDate(invitation.expiresAt)}</span>
                      </>
                    ) : null}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge variant={getStatusVariant(invitation.status)}>{invitation.status}</Badge>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRevokeInvitation(invitation.id)}
                    disabled={revoking === invitation.id}
                    aria-label={`Revoke invitation for ${invitation.email}`}
                  >
                    {revoking === invitation.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4 text-destructive" />
                    )}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default InvitationsList

