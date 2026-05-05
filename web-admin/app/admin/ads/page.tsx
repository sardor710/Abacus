'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatDate } from '@/lib/utils'
import { Plus, Trash2, Edit, GripVertical, Image as ImageIcon, ExternalLink, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { useDropzone } from 'react-dropzone'
import { HeroAd } from '@actra/shared'

export default function AdminAdsPage() {
  const [ads, setAds] = useState<HeroAd[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    image_url: '',
    link_url: '',
    link_type: 'external',
    is_active: true,
  })
  const supabase = createClient()

  useEffect(() => {
    fetchAds()
  }, [])

  const fetchAds = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('hero_ads')
      .select('*')
      .order('display_order', { ascending: true })

    if (error) {
      toast.error('Failed to fetch ads')
    } else {
      setAds(data || [])
    }
    setLoading(false)
  }

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const file = acceptedFiles[0]
      if (!file) return

      setUploading(true)
      try {
        const fileExt = file.name.split('.').pop()
        const fileName = `${Date.now()}.${fileExt}`
        const filePath = `hero-ads/${fileName}`

        const { error: uploadError } = await supabase.storage
          .from('hero-ads')
          .upload(filePath, file)

        if (uploadError) throw uploadError

        const {
          data: { publicUrl },
        } = supabase.storage.from('hero-ads').getPublicUrl(filePath)

        setFormData((prev) => ({ ...prev, image_url: publicUrl }))
        toast.success('Image uploaded!')
      } catch {
        toast.error('Failed to upload image')
      } finally {
        setUploading(false)
      }
    },
    [supabase]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp'] },
    maxFiles: 1,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.title || !formData.image_url) {
      toast.error('Please fill in all required fields')
      return
    }

    const {
      data: { user },
    } = await supabase.auth.getUser()

    const { error } = await (supabase.from('hero_ads') as any).insert({
      title: formData.title,
      image_url: formData.image_url,
      link_url: formData.link_url,
      link_type: formData.link_type,
      is_active: formData.is_active,
      display_order: ads.length,
      created_by: user?.id,
    })

    if (error) {
      toast.error('Failed to create ad')
    } else {
      toast.success('Ad created!')
      setShowForm(false)
      setFormData({
        title: '',
        image_url: '',
        link_url: '',
        link_type: 'external',
        is_active: true,
      })
      fetchAds()
    }
  }

  const toggleActive = async (ad: HeroAd) => {
    const { error } = await (supabase.from('hero_ads') as any)
      .update({ is_active: !ad.is_active })
      .eq('id', ad.id)

    if (error) {
      toast.error('Failed to update ad')
    } else {
      fetchAds()
    }
  }

  const deleteAd = async (id: string) => {
    if (!confirm('Are you sure you want to delete this ad?')) return

    const { error } = await supabase.from('hero_ads').delete().eq('id', id)

    if (error) {
      toast.error('Failed to delete ad')
    } else {
      toast.success('Ad deleted!')
      fetchAds()
    }
  }

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 md:mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Hero Ad Manager</h1>
          <p className="text-muted-foreground">Manage home screen hero banners</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4 mr-2" />
          Add New Ad
        </Button>
      </div>

      {showForm && (
        <Card className="mb-6 md:mb-8">
          <CardHeader>
            <CardTitle>Create New Ad</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium">Title *</label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Ad title"
                  className="mt-2"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Image *</label>
                <div
                  {...getRootProps()}
                  className={`mt-2 border-2 border-dashed rounded-lg p-6 md:p-8 text-center cursor-pointer transition-colors ${
                    isDragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'
                  }`}
                >
                  <input {...getInputProps()} />
                  {uploading ? (
                    <div className="flex items-center justify-center">
                      <Loader2 className="h-6 w-6 animate-spin" />
                      <span className="ml-2">Uploading...</span>
                    </div>
                  ) : formData.image_url ? (
                    <div className="space-y-2">
                      <img
                        src={formData.image_url}
                        alt="Preview"
                        className="max-h-40 mx-auto rounded"
                      />
                      <p className="text-sm text-muted-foreground">Click or drag to replace</p>
                    </div>
                  ) : (
                    <div>
                      <ImageIcon className="h-10 w-10 mx-auto text-muted-foreground" />
                      <p className="mt-2 text-sm text-muted-foreground">
                        Drag & drop an image or click to select
                      </p>
                    </div>
                  )}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">Link URL</label>
                <Input
                  value={formData.link_url}
                  onChange={(e) => setFormData({ ...formData, link_url: e.target.value })}
                  placeholder="https://..."
                  className="mt-2"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Link Type</label>
                <Select
                  value={formData.link_type}
                  onValueChange={(value) => setFormData({ ...formData, link_type: value })}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="external">External Link</SelectItem>
                    <SelectItem value="venue">Venue</SelectItem>
                    <SelectItem value="event">Event</SelectItem>
                    <SelectItem value="match">Match</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2 pt-4">
                <Button type="submit">Create Ad</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <div className="text-center py-8 text-muted-foreground">Loading...</div>
      ) : ads.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">No ads created yet</div>
      ) : (
        <div className="space-y-4">
          {ads.map((ad, index) => (
            <Card key={ad.id}>
              <CardContent className="p-4">
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                  <GripVertical className="h-5 w-5 text-muted-foreground cursor-grab shrink-0 hidden md:block" />
                  <div className="h-16 w-28 rounded-lg bg-muted overflow-hidden shrink-0">
                    {ad.image_url ? (
                      <img
                        src={ad.image_url}
                        alt={ad.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="h-full flex items-center justify-center">
                        <ImageIcon className="h-6 w-6 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold">{ad.title}</h3>
                      <Badge
                        className={
                          ad.is_active
                            ? 'bg-green-500/20 text-green-700 dark:text-green-400'
                            : ''
                        }
                        variant={ad.is_active ? 'default' : 'secondary'}
                      >
                        {ad.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 mt-1 text-sm text-muted-foreground">
                      {ad.link_url && (
                        <span className="flex items-center gap-1">
                          <ExternalLink className="h-3 w-3" />
                          {ad.link_type}
                        </span>
                      )}
                      <span>Order: {index + 1}</span>
                      <span>Created: {formatDate(ad.created_at)}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => toggleActive(ad)}>
                      {ad.is_active ? 'Deactivate' : 'Activate'}
                    </Button>
                    <Button size="sm" variant="ghost">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => deleteAd(ad.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
