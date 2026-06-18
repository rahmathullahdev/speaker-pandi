'use client'

import { Store, Music, Radio, Activity } from 'lucide-react'
import type { PlaybackStatus } from '@/types'
import { cn } from '@/lib/utils'

interface StatsCardsProps {
  totalShops: number
  onlineShops: number
  totalSongs: number
  currentSong: string | null
  playbackStatus: PlaybackStatus
}

const statusColors: Record<PlaybackStatus, string> = {
  PLAY: 'text-green-400',
  PAUSE: 'text-yellow-400',
  STOP: 'text-[hsl(var(--muted-foreground))]',
}

const statusLabels: Record<PlaybackStatus, string> = {
  PLAY: 'Playing',
  PAUSE: 'Paused',
  STOP: 'Stopped',
}

export function StatsCards({
  totalShops,
  onlineShops,
  totalSongs,
  currentSong,
  playbackStatus,
}: StatsCardsProps) {
  const cards = [
    {
      label: 'Total Shops',
      value: totalShops.toString(),
      icon: Store,
      iconBg: 'bg-blue-500/10',
      iconColor: 'text-blue-400',
      sub: `${totalShops} registered`,
    },
    {
      label: 'Online Shops',
      value: onlineShops.toString(),
      icon: Activity,
      iconBg: onlineShops > 0 ? 'bg-green-500/10' : 'bg-gray-500/10',
      iconColor: onlineShops > 0 ? 'text-green-400' : 'text-gray-400',
      sub: onlineShops > 0 ? 'Shops connected' : 'No shops online',
      pulse: onlineShops > 0,
    },
    {
      label: 'Total Songs',
      value: totalSongs.toString(),
      icon: Music,
      iconBg: 'bg-purple-500/10',
      iconColor: 'text-purple-400',
      sub: 'In library',
    },
    {
      label: 'Now Broadcasting',
      value: playbackStatus === 'PLAY' ? (currentSong ?? 'Unknown') : statusLabels[playbackStatus],
      icon: Radio,
      iconBg: playbackStatus === 'PLAY' ? 'bg-violet-500/10' : 'bg-gray-500/10',
      iconColor: playbackStatus === 'PLAY' ? 'text-violet-400' : 'text-gray-400',
      sub: statusLabels[playbackStatus],
      isText: true,
      pulse: playbackStatus === 'PLAY',
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card, i) => {
        const Icon = card.icon
        return (
          <div
            key={i}
            className="glass-card rounded-2xl p-5 hover:scale-[1.01] transition-all duration-200"
          >
            <div className="flex items-start justify-between mb-4">
              <div className={cn('p-2.5 rounded-xl', card.iconBg)}>
                <Icon className={cn('w-5 h-5', card.iconColor)} />
              </div>
              {card.pulse && (
                <span className="flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
              )}
            </div>
            <div>
              <p className="text-xs text-[hsl(var(--muted-foreground))] uppercase tracking-wider font-medium mb-1">
                {card.label}
              </p>
              <p className={cn(
                'font-bold text-[hsl(var(--foreground))]',
                card.isText ? 'text-sm truncate' : 'text-2xl'
              )}>
                {card.value}
              </p>
              <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">{card.sub}</p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
