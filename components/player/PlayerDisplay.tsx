'use client'

import { useEffect, useState, RefObject } from 'react'
import { Music2, Wifi, WifiOff, Play, Pause, Square, Volume2, VolumeX } from 'lucide-react'
import type { Shop, PlaybackState, Song } from '@/types'
import { cn, formatDuration } from '@/lib/utils'

interface PlayerDisplayProps {
  shop: Shop
  playbackState: PlaybackState | null
  currentSong: Song | null
  audioRef: RefObject<HTMLAudioElement | null>
}

export function PlayerDisplay({ shop, playbackState, currentSong, audioRef }: PlayerDisplayProps) {
  const [currentTime, setCurrentTime] = useState(0)
  const [volume, setVolume] = useState(1)
  const [muted, setMuted] = useState(false)
  const status = playbackState?.status ?? 'STOP'
  const isPlaying = status === 'PLAY'
  const isPaused = status === 'PAUSE'

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const updateTime = () => setCurrentTime(audio.currentTime)
    const resetTime = () => setCurrentTime(0)

    audio.addEventListener('timeupdate', updateTime)
    audio.addEventListener('ended', resetTime)

    return () => {
      audio.removeEventListener('timeupdate', updateTime)
      audio.removeEventListener('ended', resetTime)
    }
  }, [audioRef])

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = muted ? 0 : volume
    }
  }, [volume, muted, audioRef])

  const duration = currentSong?.duration ?? 0
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0

  return (
    <div className="min-h-screen bg-[hsl(var(--background))] flex flex-col overflow-hidden relative">
      {/* Animated background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className={cn(
            'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full blur-3xl transition-all duration-[3000ms]',
            isPlaying ? 'bg-purple-600/15 scale-100' : 'bg-purple-600/5 scale-75'
          )}
        />
        <div className="absolute top-0 right-0 w-96 h-96 bg-violet-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-700/5 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between p-6">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center">
            <Music2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-xs text-[hsl(var(--muted-foreground))] uppercase tracking-wider">Broadcast Player</p>
            <p className="text-sm font-semibold text-[hsl(var(--foreground))]">{shop.name}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {shop.location && (
            <span className="text-xs text-[hsl(var(--muted-foreground))] hidden sm:block">
              📍 {shop.location}
            </span>
          )}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[hsl(var(--card))] border border-[hsl(var(--border))]">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            <Wifi className="w-3.5 h-3.5 text-green-400" />
            <span className="text-xs text-green-400 font-medium">Online</span>
          </div>
        </div>
      </header>

      {/* Main Player Area */}
      <main className="flex-1 flex flex-col items-center justify-center relative z-10 p-8">
        {/* Album Art / Status Circle */}
        <div className="relative mb-10">
          {/* Outer rings */}
          {isPlaying && (
            <>
              <div className="absolute -inset-8 rounded-full border border-purple-500/10 animate-ping" style={{ animationDuration: '3s' }} />
              <div className="absolute -inset-4 rounded-full border border-purple-500/15 animate-ping" style={{ animationDuration: '2s' }} />
            </>
          )}

          <div className={cn(
            'w-52 h-52 rounded-full flex items-center justify-center transition-all duration-[2000ms]',
            isPlaying
              ? 'gradient-primary shadow-2xl shadow-purple-500/40 animate-pulse-glow'
              : 'bg-[hsl(var(--card))] border-2 border-[hsl(var(--border))] shadow-xl'
          )}>
            {isPlaying ? (
              /* Animated equalizer bars */
              <div className="flex items-end gap-2 h-16">
                {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                  <div
                    key={i}
                    className="w-2.5 bg-white/70 rounded-full animate-wave"
                    style={{
                      animationDelay: `${i * 0.12}s`,
                      animationDuration: `${0.8 + (i % 3) * 0.2}s`,
                      height: `${[50, 90, 70, 100, 60, 85, 45][i]}%`,
                    }}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center">
                {isPaused ? (
                  <Pause className="w-16 h-16 text-[hsl(var(--muted-foreground))] mx-auto" />
                ) : (
                  <Music2 className="w-16 h-16 text-[hsl(var(--muted-foreground))] mx-auto" />
                )}
              </div>
            )}
          </div>
        </div>

        {/* Song info */}
        <div className="text-center mb-8 max-w-lg">
          {currentSong ? (
            <>
              <h1 className={cn(
                'text-3xl font-bold mb-2 transition-all',
                isPlaying ? 'gradient-text' : 'text-[hsl(var(--foreground))]'
              )}>
                {currentSong.title}
              </h1>
              <p className="text-[hsl(var(--muted-foreground))]">
                {isPlaying ? '🎵 Now Broadcasting' : isPaused ? '⏸ Paused' : 'Ready'}
              </p>
            </>
          ) : (
            <>
              <h1 className="text-3xl font-bold text-[hsl(var(--muted-foreground))] mb-2">
                Waiting for Broadcast
              </h1>
              <p className="text-[hsl(var(--muted-foreground))] text-sm">
                The admin will start music playback from the dashboard
              </p>
            </>
          )}
        </div>

        {/* Progress bar */}
        {currentSong && duration > 0 && (
          <div className="w-full max-w-md mb-6">
            <div className="h-1.5 bg-[hsl(var(--border))] rounded-full overflow-hidden">
              <div
                className="h-full gradient-primary rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex justify-between mt-1.5">
              <span className="text-xs text-[hsl(var(--muted-foreground))]">{formatDuration(currentTime)}</span>
              <span className="text-xs text-[hsl(var(--muted-foreground))]">{formatDuration(duration)}</span>
            </div>
          </div>
        )}

        {/* Status badge */}
        <div className={cn(
          'px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2',
          isPlaying ? 'bg-green-500/15 text-green-400' :
          isPaused ? 'bg-yellow-500/15 text-yellow-400' :
          'bg-[hsl(var(--muted))]/60 text-[hsl(var(--muted-foreground))]'
        )}>
          {isPlaying ? (
            <><span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" /> Broadcasting</>
          ) : isPaused ? (
            <><Pause className="w-3.5 h-3.5" /> Paused by Admin</>
          ) : (
            <><Square className="w-3.5 h-3.5" /> Standby</>
          )}
        </div>

        {/* Volume Control */}
        <div className="flex items-center gap-3 mt-8">
          <button
            onClick={() => setMuted(!muted)}
            className="text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"
          >
            {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={muted ? 0 : volume}
            onChange={(e) => {
              setVolume(parseFloat(e.target.value))
              setMuted(false)
            }}
            className="w-32 accent-purple-500"
          />
          <span className="text-xs text-[hsl(var(--muted-foreground))] w-8">
            {Math.round((muted ? 0 : volume) * 100)}%
          </span>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 text-center p-4">
        <p className="text-xs text-[hsl(var(--muted-foreground))]">
          Central Music Broadcast System &bull; {shop.name}
        </p>
      </footer>
    </div>
  )
}
