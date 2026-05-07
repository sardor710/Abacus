'use client'

import { useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Info, 
  Calendar as CalendarIcon,
  Clock
} from 'lucide-react'
import { 
  format, 
  addDays, 
  startOfWeek, 
  eachDayOfInterval, 
  isSameDay, 
  parseISO,
  setHours,
  setMinutes,
  isWithinInterval,
  addHours
} from 'date-fns'
import { cn } from '@/lib/utils'
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select'
import { toast } from 'sonner'
import { createManualBooking } from '@/lib/actions/bookings'

interface Booking {
  id: string
  start_time: string
  end_time: string
  status: string
  court_id: string
  notes?: string
  user: {
    full_name: string
    phone?: string
  }
}

interface Court {
  id: string
  name: string
}

interface WeeklyCalendarProps {
  venueId: string
  courts: Court[]
  initialBookings: Booking[]
  openingTime: string // e.g. "06:00"
  closingTime: string // e.g. "23:00"
}

export function WeeklyCalendar({ 
  venueId, 
  courts, 
  initialBookings,
  openingTime,
  closingTime
}: WeeklyCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [bookings, setBookings] = useState<Booking[]>(initialBookings)
  const [selectedCourt, setSelectedCourt] = useState<string>(courts[0]?.id || '')
  
  // Modals state
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false)
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
  const [selectedSlot, setSelectedSlot] = useState<{ date: Date; hour: number } | null>(null)
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  
  // Form state
  const [customerName, setCustomerName] = useState('')
  const [notes, setNotes] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 })
  const weekDays = eachDayOfInterval({
    start: weekStart,
    end: addDays(weekStart, 6)
  })

  const startHour = parseInt(openingTime.split(':')[0])
  const endHour = parseInt(closingTime.split(':')[0])
  const hours = Array.from({ length: endHour - startHour + 1 }, (_, i) => startHour + i)

  const getBookingForSlot = (day: Date, hour: number) => {
    const slotStart = setMinutes(setHours(day, hour), 0)
    const slotEnd = setMinutes(setHours(day, hour + 1), 0)

    return bookings.find(b => {
      if (b.court_id !== selectedCourt) return false
      const bStart = parseISO(b.start_time)
      const bEnd = parseISO(b.end_time)
      return (
        (bStart >= slotStart && bStart < slotEnd) ||
        (bEnd > slotStart && bEnd <= slotEnd) ||
        (bStart <= slotStart && bEnd >= slotEnd)
      )
    })
  }

  const handleSlotClick = (day: Date, hour: number) => {
    const booking = getBookingForSlot(day, hour)
    if (booking) {
      setSelectedBooking(booking)
      setIsDetailModalOpen(true)
    } else {
      setSelectedSlot({ date: day, hour })
      setIsBookingModalOpen(true)
    }
  }

  const handleCreateBooking = async () => {
    if (!selectedSlot || !selectedCourt) return
    
    setIsSubmitting(true)
    try {
      const startTime = setMinutes(setHours(selectedSlot.date, selectedSlot.hour), 0)
      const endTime = addHours(startTime, 1)

      const newBooking = await createManualBooking({
        venueId,
        courtId: selectedCourt,
        customerName,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        notes
      })

      // Optimistic update (sort of, since we wait for server but update local state)
      setBookings(prev => [...prev, newBooking as any])
      toast.success('Booking created successfully')
      setIsBookingModalOpen(false)
      setCustomerName('')
      setNotes('')
    } catch (err: any) {
      toast.error(err.message || 'Failed to create booking')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="border-0 shadow-lg dark:shadow-none dark:border dark:border-border overflow-hidden">
      <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b">
        <div className="flex items-center gap-4">
          <CardTitle className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5 text-primary" />
            Booking Calendar
          </CardTitle>
          <div className="flex items-center bg-muted rounded-lg p-1">
            <Button variant="ghost" size="icon" onClick={() => setCurrentDate(addDays(currentDate, -7))}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="px-3 text-sm font-medium min-w-[140px] text-center">
              {format(weekStart, 'MMM d')} - {format(addDays(weekStart, 6), 'MMM d, yyyy')}
            </div>
            <Button variant="ghost" size="icon" onClick={() => setCurrentDate(addDays(currentDate, 7))}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Select value={selectedCourt} onValueChange={setSelectedCourt}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select court" />
            </SelectTrigger>
            <SelectContent>
              {courts.map(c => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-muted/50">
                <th className="p-3 border-r text-xs font-bold uppercase tracking-wider text-muted-foreground w-20">Time</th>
                {weekDays.map(day => (
                  <th key={day.toString()} className={cn(
                    "p-3 border-r text-sm font-bold min-w-[120px]",
                    isSameDay(day, new Date()) && "bg-primary/5 text-primary"
                  )}>
                    <div className="uppercase text-[10px] text-muted-foreground">{format(day, 'EEE')}</div>
                    <div>{format(day, 'MMM d')}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {hours.map(hour => (
                <tr key={hour} className="border-t hover:bg-muted/5 transition-colors">
                  <td className="p-3 border-r text-center align-top">
                    <div className="text-xs font-bold text-muted-foreground">{hour % 12 || 12} {hour >= 12 ? 'PM' : 'AM'}</div>
                  </td>
                  {weekDays.map(day => {
                    const booking = getBookingForSlot(day, hour)
                    return (
                      <td 
                        key={day.toString() + hour} 
                        className={cn(
                          "p-1 border-r h-20 relative cursor-pointer group",
                          booking ? "bg-rose-500/10" : "hover:bg-emerald-500/5"
                        )}
                        onClick={() => handleSlotClick(day, hour)}
                      >
                        {booking ? (
                          <div className="absolute inset-1 rounded-lg bg-rose-500/20 border border-rose-500/30 p-2 overflow-hidden shadow-sm animate-in fade-in zoom-in duration-300">
                            <p className="text-[10px] font-bold text-rose-700 dark:text-rose-400 truncate">
                              {booking.user?.full_name || 'Booked'}
                            </p>
                            <p className="text-[8px] text-rose-600/80 dark:text-rose-400/60 truncate">
                              {booking.user?.phone || 'No phone'}
                            </p>
                          </div>
                        ) : (
                          <div className="w-full h-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Plus className="h-4 w-4 text-emerald-500" />
                          </div>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>

      {/* Booking Modal */}
      <Dialog open={isBookingModalOpen} onOpenChange={setIsBookingModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Quick Booking</DialogTitle>
            <DialogDescription>
              Create a manual booking for {selectedSlot && format(selectedSlot.date, 'MMMM d')} at {selectedSlot && `${selectedSlot.hour}:00`}.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Customer Name</label>
              <Input 
                placeholder="Enter athlete name" 
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Notes / Comments</label>
              <Textarea 
                placeholder="Extra details about this booking"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsBookingModalOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateBooking} disabled={isSubmitting || !customerName}>
              {isSubmitting ? 'Creating...' : 'Confirm Booking'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail Modal */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Info className="h-5 w-5 text-blue-500" />
              Booking Details
            </DialogTitle>
          </DialogHeader>
          {selectedBooking && (
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Athlete</p>
                  <p className="font-bold text-lg">{selectedBooking.user?.full_name}</p>
                </div>
                <div className="space-y-1 text-right">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Status</p>
                  <div className="flex justify-end">
                    <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 capitalize">
                      {selectedBooking.status}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="space-y-3 p-4 rounded-xl bg-muted/50">
                <div className="flex items-center gap-3 text-sm">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{format(parseISO(selectedBooking.start_time), 'h:mm a')} - {format(parseISO(selectedBooking.end_time), 'h:mm a')}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                  <span>{format(parseISO(selectedBooking.start_time), 'EEEE, MMMM d')}</span>
                </div>
                {selectedBooking.user?.phone && (
                  <div className="flex items-center gap-3 text-sm">
                    <span className="font-bold text-muted-foreground w-4 flex justify-center">T</span>
                    <span>{selectedBooking.user.phone}</span>
                  </div>
                )}
              </div>

              {selectedBooking.notes && (
                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Internal Notes</p>
                  <p className="text-sm p-3 rounded-lg border bg-background">{selectedBooking.notes}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button className="w-full" onClick={() => setIsDetailModalOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
