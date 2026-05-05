import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Building2 } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function OwnerVenueDetailPage({
  params,
}: {
  params: { id: string }
}) {
  return (
    <div className="p-4 md:p-6 lg:p-8">
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-bold">Venue Details</h1>
        <p className="text-muted-foreground">Manage courts and pricing (coming soon)</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Venue {params.id}
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Edit venue info, courts, and dynamic pricing here.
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
