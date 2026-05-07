import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, UserPlus, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function OwnerStaffPage() {
  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Staff Management</h1>
        <p className="text-muted-foreground mt-1">Manage venue managers and front-desk staff</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-0 shadow-lg dark:shadow-none dark:border dark:border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-primary" />
              Add Staff Member
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Invite a staff member to help manage your venues. They will be able to use the Quick Check-in tool and view bookings.
            </p>
            <div className="p-4 rounded-xl bg-muted/50 border border-dashed text-center">
              <p className="text-xs text-muted-foreground mb-4">Staff management is coming soon in the next update.</p>
              <Button disabled>Invite Staff</Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg dark:shadow-none dark:border dark:border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="h-5 w-5 text-blue-500" />
              Roles & Permissions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="mt-1 h-2 w-2 rounded-full bg-primary" />
                <div>
                  <p className="text-sm font-bold">Venue Manager</p>
                  <p className="text-xs text-muted-foreground">Full access to specific venues, courts, and pricing.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="mt-1 h-2 w-2 rounded-full bg-emerald-500" />
                <div>
                  <p className="text-sm font-bold">Front Desk</p>
                  <p className="text-xs text-muted-foreground">Access to Quick Check-in and daily booking schedules only.</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
