'use client'

import { Play, Pause, Trash2, Music, Clock, Calendar } from 'lucide-react'
import type { Song, PlaybackStatus } from '@/types'
import { cn, formatDuration, formatDate } from '@/lib/utils'

interface SongTableProps {
  songs: Song[]
  currentSong: Song | null
  playbackStatus: PlaybackStatus
  onPlay: (song: Song) => void
  onPause: () => void
  onDelete: (song: Song) => void
  deletingId: string | null
}

export function SongTable({
  songs,
  currentSong,
  playbackStatus,
  onPlay,
  onPause,
  onDelete,
  deletingId,
}: SongTableProps) {
  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      <div className="flex items-center gap-3 p-5 border-b border-[hsl(var(--border))]">
        <Music className="w-5 h-5 text-[hsl(var(--primary))]" />
        <h2 className="font-semibold text-[hsl(var(--foreground))]">Song Library</h2>
        <span className="ml-auto text-xs text-[hsl(var(--muted-foreground))] bg-[hsl(var(--muted))] px-2 py-0.5 rounded-full">
          {songs.length} {songs.length === 1 ? 'song' : 'songs'}
        </span>
      </div>

      {songs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 rounded-2xl bg-[hsl(var(--muted))] flex items-center justify-center mb-4">
            <Music className="w-8 h-8 text-[hsl(var(--muted-foreground))]" />
          </div>
          <p className="font-medium text-[hsl(var(--foreground))]">No songs uploaded yet</p>
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">Upload your first MP3 file to get started</p>
        </div>
      ) : (
        <div className="divide-y divide-[hsl(var(--border))]">
          {songs.map((song, index) => {
            const isCurrentSong = currentSong?.id === song.id
            const isPlaying = isCurrentSong && playbackStatus === 'PLAY'
            const isDeleting = deletingId === song.id

            return (
              <div
                key={song.id}
                className={cn(
                  'flex items-center gap-4 px-5 py-3.5 hover:bg-[hsl(var(--accent))]/50 transition-all group',
                  isCurrentSong && 'bg-[hsl(var(--primary))]/5'
                )}
              >
                {/* Track number / play indicator */}
                <div className="w-8 flex-shrink-0 text-center">
                  {isPlaying ? (
                    <div className="flex items-end justify-center gap-0.5 h-4">
                      {[0, 1, 2].map((i) => (
                        <div
                          key={i}
                          className="w-0.5 bg-[hsl(var(--primary))] rounded-full animate-wave"
                          style={{ animationDelay: `${i * 0.2}s`, height: `${[75, 100, 60][i]}%` }}
                        />
                      ))}
                    </div>
                  ) : (
                    <span className="text-xs text-[hsl(var(--muted-foreground))] group-hover:hidden">
                      {index + 1}
                    </span>
                  )}
                </div>

                {/* Song icon */}
                <div className={cn(
                  'w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0',
                  isCurrentSong ? 'bg-[hsl(var(--primary))]/15' : 'bg-[hsl(var(--muted))]'
                )}>
                  <Music className={cn('w-4 h-4', isCurrentSong ? 'text-[hsl(var(--primary))]' : 'text-[hsl(var(--muted-foreground))]')} />
                </div>

                {/* Song info */}
                <div className="flex-1 min-w-0">
                  <p className={cn(
                    'text-sm font-medium truncate',
                    isCurrentSong ? 'text-[hsl(var(--primary))]' : 'text-[hsl(var(--foreground))]'
                  )}>
                    {song.title}
                  </p>
                </div>

                {/* Duration */}
                <div className="flex items-center gap-1.5 text-xs text-[hsl(var(--muted-foreground))] flex-shrink-0 hidden sm:flex">
                  <Clock className="w-3 h-3" />
                  {formatDuration(song.duration)}
                </div>

                {/* Date */}
                <div className="flex items-center gap-1.5 text-xs text-[hsl(var(--muted-foreground))] flex-shrink-0 hidden lg:flex">
                  <Calendar className="w-3 h-3" />
                  {formatDate(song.created_at)}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  {isPlaying ? (
                    <button
                      onClick={onPause}
                      className="w-8 h-8 rounded-lg bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20 flex items-center justify-center transition-all"
                      title="Pause"
                    >
                      <Pause className="w-3.5 h-3.5 fill-current" />
                    </button>
                  ) : (
                    <button
                      onClick={() => onPlay(song)}
                      className="w-8 h-8 rounded-lg bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))] hover:bg-[hsl(var(--primary))]/20 flex items-center justify-center transition-all"
                      title="Play"
                    >
                      <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                    </button>
                  )}

                  <button
                    onClick={() => onDelete(song)}
                    disabled={isDeleting}
                    className="w-8 h-8 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 flex items-center justify-center transition-all disabled:opacity-50"
                    title="Delete"
                  >
                    {isDeleting ? (
                      <svg className="animate-spin h-3.5 w-3.5" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
