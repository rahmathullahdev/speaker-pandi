'use client'

import { Play, Pause, Square, Radio, ChevronDown } from 'lucide-react'
import { useState } from 'react'
import type { PlaybackState, Song } from '@/types'
import { cn, formatDuration } from '@/lib/utils'

interface GlobalControlsProps {
  playbackState: PlaybackState | null
  currentSong: Song | null
  songs: Song[]
  onPlay: (song: Song) => void
  onPause: () => void
  onStop: () => void
}

export function GlobalControls({
  playbackState,
  currentSong,
  songs,
  onPlay,
  onPause,
  onStop,
}: GlobalControlsProps) {
  const [showSongPicker, setShowSongPicker] = useState(false)
  const status = playbackState?.status ?? 'STOP'
  const isPlaying = status === 'PLAY'
  const isPaused = status === 'PAUSE'

  const handlePlayPause = () => {
    if (isPlaying) {
      onPause()
    } else if (isPaused && currentSong) {
      onPlay(currentSong)
    } else {
      setShowSongPicker(true)
    }
  }

  return (
    <div className="glass-card rounded-2xl p-6">
      <div className="flex items-center gap-2 mb-5">
        <Radio className="w-5 h-5 text-[hsl(var(--primary))]" />
        <h2 className="font-semibold text-[hsl(var(--foreground))]">Global Broadcast Controls</h2>
        <span className={cn(
          'ml-auto px-2.5 py-0.5 rounded-full text-xs font-medium',
          isPlaying ? 'bg-green-500/15 text-green-400' :
          isPaused ? 'bg-yellow-500/15 text-yellow-400' :
          'bg-gray-500/15 text-gray-400'
        )}>
          {isPlaying ? '● Broadcasting' : isPaused ? '⏸ Paused' : '■ Stopped'}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
        {/* Current song info */}
        <div className="flex-1 min-w-0">
          {currentSong ? (
            <div>
              <p className="text-xs text-[hsl(var(--muted-foreground))] mb-1 uppercase tracking-wider">
                {isPlaying ? 'Now Broadcasting' : isPaused ? 'Paused' : 'Last Song'}
              </p>
              <p className="text-lg font-semibold text-[hsl(var(--foreground))] truncate">{currentSong.title}</p>
              <p className="text-sm text-[hsl(var(--muted-foreground))]">{formatDuration(currentSong.duration)}</p>
            </div>
          ) : (
            <div>
              <p className="text-[hsl(var(--muted-foreground))] text-sm">No song selected</p>
              <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">Select a song below and click Play</p>
            </div>
          )}
        </div>

        {/* Wave animation when playing */}
        {isPlaying && (
          <div className="flex items-end gap-0.5 h-8 shrink-0">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="w-1.5 bg-[hsl(var(--primary))] rounded-full animate-wave"
                style={{ animationDelay: `${i * 0.15}s`, height: `${[60, 100, 75, 90, 50][i]}%` }}
              />
            ))}
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center gap-3">
          {/* Song picker button */}
          <div className="relative">
            <button
              onClick={() => setShowSongPicker(!showSongPicker)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[hsl(var(--border))] text-sm text-[hsl(var(--foreground))] hover:bg-[hsl(var(--accent))] transition-all"
            >
              Select Song
              <ChevronDown className={cn('w-4 h-4 transition-transform', showSongPicker && 'rotate-180')} />
            </button>

            {showSongPicker && (
              <div className="absolute right-0 top-full mt-2 w-72 bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl shadow-2xl z-50 overflow-hidden">
                <div className="p-2 max-h-64 overflow-y-auto">
                  {songs.length === 0 ? (
                    <p className="text-center text-sm text-[hsl(var(--muted-foreground))] py-4">No songs uploaded yet</p>
                  ) : (
                    songs.map((song) => (
                      <button
                        key={song.id}
                        onClick={() => {
                          onPlay(song)
                          setShowSongPicker(false)
                        }}
                        className={cn(
                          'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left hover:bg-[hsl(var(--accent))] transition-all',
                          currentSong?.id === song.id && 'bg-[hsl(var(--primary))]/10'
                        )}
                      >
                        <div className="w-8 h-8 rounded-lg bg-[hsl(var(--primary))]/10 flex items-center justify-center flex-shrink-0">
                          <span className="text-[hsl(var(--primary))] text-xs">♪</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-[hsl(var(--foreground))] truncate">{song.title}</p>
                          <p className="text-xs text-[hsl(var(--muted-foreground))]">{formatDuration(song.duration)}</p>
                        </div>
                        {currentSong?.id === song.id && <span className="text-[hsl(var(--primary))] text-xs">●</span>}
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Play/Pause */}
          <button
            onClick={handlePlayPause}
            className={cn(
              'w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 shadow-lg',
              isPlaying
                ? 'bg-yellow-500 hover:bg-yellow-400 shadow-yellow-500/30'
                : 'gradient-primary hover:opacity-90 shadow-purple-500/30'
            )}
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause className="w-5 h-5 text-white fill-white" />
            ) : (
              <Play className="w-5 h-5 text-white fill-white ml-0.5" />
            )}
          </button>

          {/* Stop */}
          <button
            onClick={onStop}
            disabled={status === 'STOP'}
            className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 hover:bg-red-500/20 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            title="Stop"
          >
            <Square className="w-4 h-4 fill-current" />
          </button>
        </div>
      </div>
    </div>
  )
}
