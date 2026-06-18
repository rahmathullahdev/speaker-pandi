'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useShops } from '@/hooks/useShops'
import { Store, Plus, X, MapPin, Wifi, WifiOff, Trash2, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'
import { cn, formatRelativeTime } from '@/lib/utils'
import type { Shop } from '@/types'
import Link from 'next/link'

interface ShopsManagementProps {
  initialShops: Shop[]
}

export function ShopsManagement({ initialShops }: ShopsManagementProps) {
  const { shops } = useShops()
  const effectiveShops = shops.length > 0 ? shops : initialShops
  const [showAdd, setShowAdd] = useState(false)
  const [name, setName] = useState('')
  const [location, setLocation] = useState('')
  const [adding, setAdding] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const supabase = createClient()

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    setAdding(true)

    const { error } = await supabase
      .from('shops')
      .insert({ name: name.trim(), location: location.trim() || null })

    if (error) {
      toast.error('Failed to add shop', { description: error.message })
    } else {
      toast.success('Shop added!', { description: name })
      setName('')
      setLocation('')
      setShowAdd(false)
    }
    setAdding(false)
  }

  const handleDelete = async (shop: Shop) => {
    setDeletingId(shop.id)
    const { error } = await supabase.from('shops').delete().eq('id', shop.id)
    if (error) {
      toast.error('Failed to delete shop')
    } else {
      toast.success('Shop deleted', { description: shop.name })
    }
    setDeletingId(null)
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[hsl(var(--foreground))]">Shops</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-0.5">
            Manage connected retail locations
          </p>
        </div>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl gradient-primary text-white font-medium text-sm hover:opacity-90 transition-all"
        >
          <Plus className="w-4 h-4" />
          Add Shop
        </button>
      </div>

      {/* Add shop form */}
      {showAdd && (
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-[hsl(var(--foreground))]">New Shop</h2>
            <button onClick={() => setShowAdd(false)} className="text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]">
              <X className="w-4 h-4" />
            </button>
          </div>
          <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-3">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Shop name (e.g. Shop 1)"
              required
              className="flex-1 px-4 py-2.5 rounded-xl bg-[hsl(var(--input))] border border-[hsl(var(--border))] text-sm text-[hsl(var(--foreground))] placeholder:text-[hsl(var(--muted-foreground))] focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]"
            />
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location (optional)"
              className="flex-1 px-4 py-2.5 rounded-xl bg-[hsl(var(--input))] border border-[hsl(var(--border))] text-sm text-[hsl(var(--foreground))] placeholder:text-[hsl(var(--muted-foreground))] focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]"
            />
            <button
              type="submit"
              disabled={adding}
              className="px-5 py-2.5 rounded-xl gradient-primary text-white text-sm font-medium hover:opacity-90 transition-all disabled:opacity-50 whitespace-nowrap"
            >
              {adding ? 'Adding...' : 'Add Shop'}
            </button>
          </form>
        </div>
      )}

      {/* Shops grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {effectiveShops.map((shop) => {
          const isOnline = shop.status === 'online'
          return (
            <div key={shop.id} className="glass-card rounded-2xl p-5 hover:scale-[1.01] transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className={cn(
                  'w-10 h-10 rounded-xl flex items-center justify-center',
                  isOnline ? 'bg-green-500/15' : 'bg-[hsl(var(--muted))]'
                )}>
                  <Store className={cn('w-5 h-5', isOnline ? 'text-green-400' : 'text-[hsl(var(--muted-foreground))]')} />
                </div>
                <div className="flex items-center gap-2">
                  <span className={cn(
                    'flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full',
                    isOnline ? 'bg-green-500/15 text-green-400' : 'bg-gray-500/10 text-gray-400'
                  )}>
                    {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                    {isOnline ? 'Online' : 'Offline'}
                  </span>
                  <button
                    onClick={() => handleDelete(shop)}
                    disabled={deletingId === shop.id}
                    className="w-7 h-7 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 flex items-center justify-center transition-all disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <h3 className="font-semibold text-[hsl(var(--foreground))] mb-1">{shop.name}</h3>
              {shop.location && (
                <div className="flex items-center gap-1.5 mb-3">
                  <MapPin className="w-3.5 h-3.5 text-[hsl(var(--muted-foreground))]" />
                  <span className="text-sm text-[hsl(var(--muted-foreground))]">{shop.location}</span>
                </div>
              )}

              <div className="text-xs text-[hsl(var(--muted-foreground))] mb-4">
                Last seen: {formatRelativeTime(shop.last_seen)}
              </div>

              <div className="pt-4 border-t border-[hsl(var(--border))]">
                <p className="text-xs text-[hsl(var(--muted-foreground))] mb-2 font-medium">Player URL</p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-xs bg-[hsl(var(--muted))] px-2.5 py-1.5 rounded-lg truncate text-[hsl(var(--foreground))]">
                    /player/{shop.id}
                  </code>
                  <Link
                    href={`/player/${shop.id}`}
                    target="_blank"
                    className="w-7 h-7 rounded-lg bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))] hover:bg-[hsl(var(--primary))]/20 flex items-center justify-center transition-all"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          )
        })}

        {effectiveShops.length === 0 && (
          <div className="col-span-3 flex flex-col items-center justify-center py-16 text-center">
            <Store className="w-12 h-12 text-[hsl(var(--muted-foreground))] mb-3" />
            <p className="font-medium text-[hsl(var(--foreground))]">No shops yet</p>
            <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">Add your first shop to get started</p>
          </div>
        )}
      </div>
    </div>
  )
}
