import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Trophy } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function OwnerNewEventPage() {
  return (
    <div className="p-4 md:p-6 lg:p-8">
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-bold">Create Tournament</h1>
        <p className="text-muted-foreground">Set up a new tournament (form coming soon)</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5" />
            New Tournament
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            You will be able to set title, venue, date, fee, and capacity here.
          </p>
        </CardHeader>
        <CardContent>
          <Button variant="outline" asChild>
            <Link href="/owner/events">Back to Events</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
