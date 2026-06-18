'use client'

import { Store, Wifi, WifiOff, MapPin, Clock } from 'lucide-react'
import type { Shop } from '@/types'
import { cn, formatRelativeTime } from '@/lib/utils'

interface ShopStatusListProps {
  shops: Shop[]
}

export function ShopStatusList({ shops }: ShopStatusListProps) {
  const onlineCount = shops.filter((s) => s.status === 'online').length

  return (
    <div className="glass-card rounded-2xl overflow-hidden h-full">
      <div className="flex items-center gap-3 p-5 border-b border-[hsl(var(--border))]">
        <Store className="w-5 h-5 text-[hsl(var(--primary))]" />
        <h2 className="font-semibold text-[hsl(var(--foreground))]">Shop Status</h2>
        {onlineCount > 0 && (
          <span className="ml-auto flex items-center gap-1.5 text-xs font-medium text-green-400 bg-green-500/10 px-2 py-0.5 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            {onlineCount} online
          </span>
        )}
      </div>

      <div className="p-3 space-y-2">
        {shops.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <Store className="w-8 h-8 text-[hsl(var(--muted-foreground))] mb-2" />
            <p className="text-sm text-[hsl(var(--muted-foreground))]">No shops configured</p>
          </div>
        ) : (
          shops.map((shop) => {
            const isOnline = shop.status === 'online'
            return (
              <div
                key={shop.id}
                className={cn(
                  'flex items-start gap-3 p-3.5 rounded-xl transition-all',
                  isOnline ? 'bg-green-500/5 border border-green-500/10' : 'bg-[hsl(var(--muted))]/40 border border-transparent'
                )}
              >
                <div className={cn(
                  'w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5',
                  isOnline ? 'bg-green-500/15' : 'bg-[hsl(var(--muted))]'
                )}>
                  {isOnline ? (
                    <Wifi className="w-4 h-4 text-green-400" />
                  ) : (
                    <WifiOff className="w-4 h-4 text-[hsl(var(--muted-foreground))]" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-[hsl(var(--foreground))] truncate">{shop.name}</p>
                    <span className={cn(
                      'flex-shrink-0 w-1.5 h-1.5 rounded-full',
                      isOnline ? 'bg-green-400 animate-pulse' : 'bg-gray-400'
                    )} />
                  </div>

                  {shop.location && (
                    <div className="flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-[hsl(var(--muted-foreground))]" />
                      <p className="text-xs text-[hsl(var(--muted-foreground))] truncate">{shop.location}</p>
                    </div>
                  )}

                  <div className="flex items-center gap-1 mt-1">
                    <Clock className="w-3 h-3 text-[hsl(var(--muted-foreground))]" />
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">
                      {isOnline ? 'Connected now' : `Last seen ${formatRelativeTime(shop.last_seen)}`}
                    </p>
                  </div>
                </div>

                <span className={cn(
                  'text-xs font-medium px-2 py-0.5 rounded-full flex-shrink-0',
                  isOnline
                    ? 'bg-green-500/15 text-green-400'
                    : 'bg-gray-500/10 text-gray-400'
                )}>
                  {isOnline ? 'Online' : 'Offline'}
                </span>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
