'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatCurrency } from '@/lib/utils'
import { Plus, Trash2, Edit2, Zap } from 'lucide-react'
import { toast } from 'sonner'

interface Court {
  id: string
  name: string
  sport_type: string
  base_price: number
  is_active: boolean
}

interface CourtListProps {
  venueId: string
  initialCourts: Court[]
}

export function CourtList({ venueId, initialCourts }: CourtListProps) {
  const [courts, setCourts] = useState<Court[]>(initialCourts)
  const supabase = createClient()

  const toggleCourtStatus = async (courtId: string, currentStatus: boolean) => {
    try {
      const { error } = await (supabase.from('courts') as any)
        .update({ is_active: !currentStatus })
        .eq('id', courtId)

      if (error) throw error
      
      setCourts(prev => prev.map(c => 
        c.id === courtId ? { ...c, is_active: !currentStatus } : c
      ))
      toast.success('Court status updated')
    } catch (err) {
      toast.error('Failed to update status')
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Courts</h2>
        <Button size="sm" className="gap-2">
          <Plus className="h-4 w-4" />
          Add Court
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {courts.map((court) => (
          <Card key={court.id} className="border-0 shadow-md dark:shadow-none dark:border dark:border-border overflow-hidden">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{court.name}</CardTitle>
                <Badge variant={court.is_active ? 'default' : 'secondary'}>
                  {court.is_active ? 'Active' : 'Inactive'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between text-sm">
                <div className="space-y-1">
                  <p className="text-muted-foreground uppercase text-[10px] font-bold tracking-wider">Sport</p>
                  <p className="font-medium capitalize">{court.sport_type}</p>
                </div>
                <div className="space-y-1 text-right">
                  <p className="text-muted-foreground uppercase text-[10px] font-bold tracking-wider">Base Price</p>
                  <p className="font-bold text-primary">{formatCurrency(court.base_price)}/hr</p>
                </div>
              </div>
              
              <div className="mt-6 flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="flex-1 gap-1"
                  onClick={() => toggleCourtStatus(court.id, court.is_active)}
                >
                  <Zap className={`h-3.5 w-3.5 ${court.is_active ? 'text-amber-500' : ''}`} />
                  {court.is_active ? 'Deactivate' : 'Activate'}
                </Button>
                <Button variant="outline" size="sm" className="gap-1">
                  <Edit2 className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10">
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}

        {courts.length === 0 && (
          <div className="md:col-span-2 text-center py-12 bg-accent/10 rounded-xl border border-dashed">
            <p className="text-muted-foreground">No courts registered for this venue yet.</p>
          </div>
        )}
      </div>
    </div>
  )
}
