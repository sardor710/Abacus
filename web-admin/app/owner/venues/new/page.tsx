import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Building2 } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function OwnerNewVenuePage() {
  return (
    <div className="p-4 md:p-6 lg:p-8">
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-bold">Add New Venue</h1>
        <p className="text-muted-foreground">Register a new venue (form coming soon)</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            New Venue
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            You will be able to add name, address, opening hours, courts, and pricing here.
          </p>
        </CardHeader>
        <CardContent>
          <Button variant="outline" asChild>
            <Link href="/owner/venues">Back to My Venues</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
