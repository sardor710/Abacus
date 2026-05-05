import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Trophy } from 'lucide-react'
import Link from 'next/link'

export default function OwnerEventsPage() {
  return (
    <div className="p-4 md:p-6 lg:p-8">
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-bold">Events</h1>
        <p className="text-muted-foreground">Create and manage tournaments at your venues</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5" />
            Create Tournament
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Set up a new tournament or event. Full form coming soon.
          </p>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href="/owner/events/new">
              <Trophy className="h-4 w-4 mr-2" />
              Create Tournament
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
