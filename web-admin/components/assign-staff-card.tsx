'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { UserPlus } from 'lucide-react'

export function AssignStaffCard() {
  const [venues, setVenues] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [selectedVenue, setSelectedVenue] = useState('')
  const [selectedUser, setSelectedUser] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    async function fetchData() {
      try {
        const [{ data: venuesData, error: venuesError }, { data: usersData, error: usersError }] = await Promise.all([
          supabase.from('venues').select('id, name').order('name'),
          supabase.from('profiles').select('id, full_name, role').order('full_name').limit(100)
        ])
        
        if (venuesError) throw venuesError
        if (usersError) throw usersError

        if (venuesData) setVenues(venuesData)
        if (usersData) setUsers(usersData)
      } catch (err: any) {
        console.error('Error fetching assignment data:', err)
        toast.error('Failed to load users or venues')
      }
    }
    fetchData()
  }, [])

  const handleAssign = async () => {
    if (!selectedVenue || !selectedUser) {
      toast.error('Please select both a venue and a user')
      return
    }

    setIsLoading(true)
    try {
      const res = await fetch('/api/venues/assign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ venue_id: selectedVenue, user_id: selectedUser })
      })
      const data = await res.json()
      
      if (!res.ok) throw new Error(data.error)
      
      toast.success('Staff assigned successfully!')
      setSelectedVenue('')
      setSelectedUser('')
    } catch (err: any) {
      toast.error(err.message || 'Failed to assign staff')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="border-0 shadow-lg dark:shadow-none dark:border dark:border-border mt-6">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <UserPlus className="h-5 w-5" />
          Assign Venue Manager
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 items-end">
          <div className="space-y-2">
            <label className="text-sm font-medium">Select Venue</label>
            <Select value={selectedVenue} onValueChange={setSelectedVenue}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a venue..." />
              </SelectTrigger>
              <SelectContent>
                {venues.map(v => (
                  <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Select User</label>
            <Select value={selectedUser} onValueChange={setSelectedUser}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a user..." />
              </SelectTrigger>
              <SelectContent>
                {users.map(u => (
                  <SelectItem key={u.id} value={u.id}>
                    <div className="flex flex-col">
                      <span>{u.full_name || 'No Name (' + u.id.substring(0, 8) + '...)'}</span>
                      <span className="text-xs text-muted-foreground capitalize">{u.role}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleAssign} disabled={isLoading || !selectedVenue || !selectedUser} className="w-full lg:w-auto">
            {isLoading ? 'Assigning...' : 'Assign to Venue'}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
