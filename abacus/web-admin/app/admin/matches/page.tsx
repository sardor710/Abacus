import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Trophy } from 'lucide-react'

export default function AdminMatchesPage() {
  return (
    <div className="p-4 md:p-6 lg:p-8">
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-bold">Matches</h1>
        <p className="text-muted-foreground">View and moderate matchmaking (coming soon)</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5" />
            Matches
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            View open matches and tournament brackets. This section will be expanded with list and filters.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
