import { VenueForm } from '@/components/venue-management/venue-form'
import { Building2 } from 'lucide-react'

export default function OwnerNewVenuePage() {
  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-5xl mx-auto">
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
          <Building2 className="h-6 w-6" /> Add New Venue
        </h1>
        <p className="text-muted-foreground mt-2">Enter the details to register a new venue on the platform.</p>
      </div>
      <VenueForm />
    </div>
  )
}
