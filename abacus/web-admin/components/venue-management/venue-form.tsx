'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Building2, MapPin, Clock, Phone, Mail, Edit2, Save, Image as ImageIcon, X } from 'lucide-react'
import { createVenueAction, updateVenueAction } from '@/lib/actions/venues'
import { SportType } from '@actra/shared'

const AVAILABLE_AMENITIES = ['Parking', 'Showers', 'Night Lighting', 'Equipment Rental', 'Cafe', 'Locker Room']
const AVAILABLE_CATEGORIES: SportType[] = ['football', 'basketball', 'tennis', 'volleyball', 'badminton', 'table_tennis', 'swimming', 'gym', 'other']

export function VenueForm({ initialData }: { initialData?: any }) {
  const isEditMode = !!initialData
  const [isReadOnly, setIsReadOnly] = useState(isEditMode)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [amenities, setAmenities] = useState<string[]>(initialData?.amenities || [])
  const [categories, setCategories] = useState<SportType[]>(initialData?.courts?.map((c: any) => c.sport_type) || [])
  const [pricing, setPricing] = useState({ hourlyRate: initialData?.courts?.[0]?.base_price || 0 })

  const toggleAmenity = (amenity: string) => {
    if (isReadOnly) return
    setAmenities(prev => prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity])
  }

  const toggleCategory = (category: SportType) => {
    if (isReadOnly) return
    setCategories(prev => prev.includes(category) ? prev.filter(c => c !== category) : [...prev, category])
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const formData = new FormData(e.currentTarget)
    
    try {
      if (isEditMode) {
        await updateVenueAction(initialData.id, formData, amenities, categories, pricing)
        setIsReadOnly(true)
      } else {
        await createVenueAction(formData, amenities, categories, pricing)
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 animate-fade-in">
      {isEditMode && (
        <div className="flex justify-end">
          <Button 
            type="button" 
            variant={isReadOnly ? 'default' : 'outline'} 
            onClick={() => setIsReadOnly(!isReadOnly)}
            className="flex items-center gap-2"
          >
            {isReadOnly ? <><Edit2 className="w-4 h-4" /> Edit Mode</> : <><Save className="w-4 h-4" /> Editing</>}
          </Button>
        </div>
      )}

      {error && <div className="text-red-500 text-sm mb-4">{error}</div>}

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Basic Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Building2 className="h-5 w-5" /> Basic Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Venue Name *</label>
              <Input name="name" defaultValue={initialData?.name} disabled={isReadOnly} required placeholder="e.g., Downtown Sports Center" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">
                <div className="flex items-center gap-1"><MapPin className="w-4 h-4"/> Full Address *</div>
              </label>
              <Input name="address" defaultValue={initialData?.address} disabled={isReadOnly} required placeholder="123 Main St, City, District" />
            </div>
          </CardContent>
        </Card>

        {/* Contact & Hours */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Clock className="h-5 w-5" /> Operations & Contact
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Opening Time</label>
                <Input type="time" name="opening_time" defaultValue={initialData?.opening_time || '08:00'} disabled={isReadOnly} />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Closing Time</label>
                <Input type="time" name="closing_time" defaultValue={initialData?.closing_time || '22:00'} disabled={isReadOnly} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">
                  <div className="flex items-center gap-1"><Phone className="w-4 h-4"/> Phone</div>
                </label>
                <Input name="contact_phone" defaultValue={initialData?.contact_phone} disabled={isReadOnly} placeholder="+1 234 567 890" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">
                  <div className="flex items-center gap-1"><Mail className="w-4 h-4"/> Email</div>
                </label>
                <Input type="email" name="contact_email" defaultValue={initialData?.contact_email} disabled={isReadOnly} placeholder="contact@venue.com" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Categories & Pricing */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Categories & Pricing</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <label className="text-sm font-medium mb-2 block">Sport Categories *</label>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_CATEGORIES.map(cat => (
                  <Badge 
                    key={cat} 
                    variant={categories.includes(cat) ? 'default' : 'outline'}
                    className={`cursor-pointer capitalize ${isReadOnly ? 'opacity-70 pointer-events-none' : ''}`}
                    onClick={() => toggleCategory(cat)}
                  >
                    {cat.replace('_', ' ')}
                  </Badge>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Base Hourly Rate ($)</label>
              <Input 
                type="number" 
                value={pricing.hourlyRate} 
                onChange={(e) => setPricing({ ...pricing, hourlyRate: Number(e.target.value) })}
                disabled={isReadOnly} 
                min="0"
                step="0.01"
              />
            </div>
          </CardContent>
        </Card>

        {/* Facilities & Media */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Facilities & Media</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <label className="text-sm font-medium mb-2 block">Amenities</label>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_AMENITIES.map(amenity => (
                  <Badge 
                    key={amenity} 
                    variant={amenities.includes(amenity) ? 'secondary' : 'outline'}
                    className={`cursor-pointer ${isReadOnly ? 'opacity-70 pointer-events-none' : ''}`}
                    onClick={() => toggleAmenity(amenity)}
                  >
                    {amenity}
                  </Badge>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">
                <div className="flex items-center gap-1"><ImageIcon className="w-4 h-4"/> Venue Images</div>
              </label>
              <div className="border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center text-muted-foreground bg-muted/20">
                <ImageIcon className="h-8 w-8 mb-2 opacity-50" />
                <p className="text-sm">Image upload placeholder</p>
                <p className="text-xs mt-1">URLs will be supported in future versions.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {!isReadOnly && (
        <div className="flex justify-end gap-4 mt-8">
          <Button type="button" variant="outline" onClick={() => {
            if (isEditMode) setIsReadOnly(true)
            else window.history.back()
          }}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? 'Saving...' : isEditMode ? 'Update Venue' : 'Create Venue'}
          </Button>
        </div>
      )}
    </form>
  )
}
