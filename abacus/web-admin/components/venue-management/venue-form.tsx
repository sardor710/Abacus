'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Building2, MapPin, Clock, Phone, Mail, Edit2, Save, Image as ImageIcon, X, Plus, Trash2 } from 'lucide-react'
import { createVenueAction, updateVenueAction } from '@/lib/actions/venues'
import { SportType, VenueStatus, CourtInsert } from '@actra/shared'

const AVAILABLE_AMENITIES = ['Parking', 'Showers', 'Night Lighting', 'Equipment Rental', 'Cafe', 'Locker Room']
const AVAILABLE_SPORTS: SportType[] = ['football', 'basketball', 'tennis', 'volleyball', 'badminton', 'table_tennis', 'swimming', 'gym', 'other']

export function VenueForm({ initialData }: { initialData?: any }) {
  const isEditMode = !!initialData
  const [isReadOnly, setIsReadOnly] = useState(isEditMode)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [amenities, setAmenities] = useState<string[]>(initialData?.amenities || [])
  const [images, setImages] = useState<string[]>(initialData?.images || [])
  const [newImage, setNewImage] = useState('')
  const [status, setStatus] = useState<VenueStatus>(initialData?.status || 'pending')
  const [description, setDescription] = useState(initialData?.description || '')
  
  // Location processing
  // If location exists and has coordinates, map to lat/lng. 
  // Assuming PostGIS point comes as string like 'POINT(lng lat)' or GeoJSON object.
  // We'll safely fallback to empty strings.
  let initLat = ''
  let initLng = ''
  if (initialData?.location && typeof initialData.location === 'string') {
    // E.g., 'POINT(69.2401 41.2995)'
    const match = initialData.location.match(/POINT\(([^ ]+)\s+([^)]+)\)/)
    if (match) {
      initLng = match[1]
      initLat = match[2]
    }
  } else if (initialData?.location?.coordinates) {
    initLng = initialData.location.coordinates[0]
    initLat = initialData.location.coordinates[1]
  }

  const [lat, setLat] = useState<string | number>(initLat)
  const [lng, setLng] = useState<string | number>(initLng)

  const defaultCourt: CourtInsert = {
    venue_id: '',
    name: '',
    sport_type: 'football',
    base_price: 0,
    capacity: 2,
    is_indoor: false,
    is_active: true,
    description: ''
  }

  const [courts, setCourts] = useState<any[]>(
    initialData?.courts?.length > 0 ? initialData.courts : [{...defaultCourt, name: 'Court 1'}]
  )

  const toggleAmenity = (amenity: string) => {
    if (isReadOnly) return
    setAmenities(prev => prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity])
  }

  const addImage = () => {
    if (newImage.trim()) {
      setImages(prev => [...prev, newImage.trim()])
      setNewImage('')
    }
  }

  const removeImage = (index: number) => {
    if (isReadOnly) return
    setImages(prev => prev.filter((_, i) => i !== index))
  }

  const addCourt = () => {
    if (isReadOnly) return
    setCourts(prev => [...prev, { ...defaultCourt, name: `Court ${prev.length + 1}` }])
  }

  const removeCourt = (index: number) => {
    if (isReadOnly) return
    setCourts(prev => prev.filter((_, i) => i !== index))
  }

  const updateCourt = (index: number, field: string, value: any) => {
    if (isReadOnly) return
    const newCourts = [...courts]
    newCourts[index] = { ...newCourts[index], [field]: value }
    setCourts(newCourts)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const formData = new FormData(e.currentTarget)
    
    const payload = {
      name: formData.get('name') as string,
      address: formData.get('address') as string,
      description,
      lat: Number(lat),
      lng: Number(lng),
      opening_time: formData.get('opening_time') as string,
      closing_time: formData.get('closing_time') as string,
      contact_phone: formData.get('contact_phone') as string,
      contact_email: formData.get('contact_email') as string,
      amenities,
      images,
      status,
      courts
    }
    
    try {
      if (isEditMode) {
        await updateVenueAction(initialData.id, payload)
        setIsReadOnly(true)
      } else {
        await createVenueAction(payload)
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
              <label className="text-sm font-medium mb-1 block">Description</label>
              <Textarea 
                value={description} 
                onChange={e => setDescription(e.target.value)} 
                disabled={isReadOnly} 
                placeholder="Describe the venue..."
                className="min-h-[100px]"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Status</label>
              <Select value={status} onValueChange={(v: VenueStatus) => setStatus(v)} disabled={isReadOnly}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Location Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <MapPin className="h-5 w-5" /> Location
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Full Address *</label>
              <Input name="address" defaultValue={initialData?.address} disabled={isReadOnly} required placeholder="123 Main St, City, District" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Latitude</label>
                <Input 
                  type="number" 
                  step="any"
                  value={lat} 
                  onChange={e => setLat(e.target.value)} 
                  disabled={isReadOnly} 
                  placeholder="e.g. 41.2995" 
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Longitude</label>
                <Input 
                  type="number" 
                  step="any"
                  value={lng} 
                  onChange={e => setLng(e.target.value)} 
                  disabled={isReadOnly} 
                  placeholder="e.g. 69.2401" 
                />
              </div>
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
                <div className="flex items-center gap-1"><ImageIcon className="w-4 h-4"/> Venue Images (URLs)</div>
              </label>
              <div className="space-y-2">
                {images.map((img, idx) => (
                  <div key={idx} className="flex items-center gap-2 bg-muted p-2 rounded">
                    <span className="flex-1 text-xs truncate" title={img}>{img}</span>
                    {!isReadOnly && (
                      <Button type="button" variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => removeImage(idx)}>
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
                {!isReadOnly && (
                  <div className="flex gap-2">
                    <Input 
                      placeholder="https://..." 
                      value={newImage} 
                      onChange={e => setNewImage(e.target.value)} 
                    />
                    <Button type="button" variant="secondary" onClick={addImage}>Add</Button>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Dynamic Courts Builder */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Courts Builder</CardTitle>
            {!isReadOnly && (
              <Button type="button" onClick={addCourt} size="sm">
                <Plus className="h-4 w-4 mr-2" /> Add Court
              </Button>
            )}
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {courts.map((court, index) => (
                <div key={index} className="border rounded-lg p-4 space-y-4 relative">
                  {!isReadOnly && courts.length > 1 && (
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="icon" 
                      className="absolute top-2 right-2 h-6 w-6 text-red-500 hover:text-red-700" 
                      onClick={() => removeCourt(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                  
                  <div>
                    <label className="text-xs font-medium mb-1 block">Court Name *</label>
                    <Input 
                      required 
                      value={court.name} 
                      onChange={e => updateCourt(index, 'name', e.target.value)} 
                      disabled={isReadOnly} 
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs font-medium mb-1 block">Sport Type *</label>
                      <Select 
                        value={court.sport_type} 
                        onValueChange={v => updateCourt(index, 'sport_type', v)} 
                        disabled={isReadOnly}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {AVAILABLE_SPORTS.map(s => (
                            <SelectItem key={s} value={s}>{s.replace('_', ' ')}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="text-xs font-medium mb-1 block">Base Price ($) *</label>
                      <Input 
                        type="number" 
                        required 
                        min="0" 
                        step="0.01" 
                        value={court.base_price} 
                        onChange={e => updateCourt(index, 'base_price', Number(e.target.value))} 
                        disabled={isReadOnly} 
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs font-medium mb-1 block">Capacity *</label>
                      <Input 
                        type="number" 
                        required 
                        min="1" 
                        value={court.capacity} 
                        onChange={e => updateCourt(index, 'capacity', Number(e.target.value))} 
                        disabled={isReadOnly} 
                      />
                    </div>
                    <div className="flex flex-col gap-2 pt-5">
                      <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={court.is_indoor} 
                          onChange={e => updateCourt(index, 'is_indoor', e.target.checked)} 
                          disabled={isReadOnly}
                        /> Indoor Court
                      </label>
                      <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={court.is_active} 
                          onChange={e => updateCourt(index, 'is_active', e.target.checked)} 
                          disabled={isReadOnly}
                        /> Active
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-medium mb-1 block">Description</label>
                    <Textarea 
                      value={court.description || ''} 
                      onChange={e => updateCourt(index, 'description', e.target.value)} 
                      disabled={isReadOnly} 
                      className="min-h-[60px] text-xs"
                    />
                  </div>

                </div>
              ))}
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
