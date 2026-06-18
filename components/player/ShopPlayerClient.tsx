'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useShopPresence } from '@/hooks/useShops'
import { AudioEnableScreen } from './AudioEnableScreen'
import { PlayerDisplay } from './PlayerDisplay'
import type { Shop, PlaybackState, Song } from '@/types'

interface ShopPlayerClientProps {
  shop: Shop
  initialPlaybackState: PlaybackState | null
}

export function ShopPlayerClient({ shop, initialPlaybackState }: ShopPlayerClientProps) {
  const [audioEnabled, setAudioEnabled] = useState(false)
  const [playbackState, setPlaybackState] = useState<PlaybackState | null>(initialPlaybackState)
  const [currentSong, setCurrentSong] = useState<Song | null>(
    (initialPlaybackState?.songs as Song) ?? null
  )
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const supabase = createClient()

  // Register shop presence
  useShopPresence(shop.id, shop.name)

  // Setup audio element
  useEffect(() => {
    audioRef.current = new Audio()
    audioRef.current.preload = 'auto'

    return () => {
      audioRef.current?.pause()
      audioRef.current = null
    }
  }, [])

  // 1. Handle realtime playback commands
  useEffect(() => {
    if (!audioEnabled) return

    const channel = supabase
      .channel(`player-${shop.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'playback_state' },
        (payload) => {
          const updated = payload.new as PlaybackState
          if (updated) {
            console.log('Realtime playback state update received:', updated)
            setPlaybackState(updated)
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [audioEnabled, shop.id])

  // 2. Polling fallback to keep state in sync even if Realtime is disconnected/disabled
  useEffect(() => {
    if (!audioEnabled) return

    const interval = setInterval(async () => {
      try {
        const { data, error } = await supabase
          .from('playback_state')
          .select('*')
          .single()

        if (!error && data) {
          // Compare with current local state to prevent unnecessary updates
          if (
            !playbackState ||
            playbackState.status !== data.status ||
            playbackState.current_song_id !== data.current_song_id ||
            playbackState.updated_at !== data.updated_at
          ) {
            console.log('Syncing state via polling fallback:', data)
            setPlaybackState(data)
          }
        }
      } catch (err) {
        console.error('Polling error:', err)
      }
    }, 3000)

    return () => clearInterval(interval)
  }, [audioEnabled, playbackState])

  // 3. Synchronize audio playback with playbackState changes
  useEffect(() => {
    if (!audioEnabled || !playbackState) return

    const audio = audioRef.current
    if (!audio) return

    const syncAudio = async () => {
      const { status, current_song_id } = playbackState

      if (status === 'PLAY') {
        if (current_song_id) {
          // If song is not loaded or the song ID changed, fetch song details
          if (!currentSong || currentSong.id !== current_song_id) {
            const { data: song } = await supabase
              .from('songs')
              .select('*')
              .eq('id', current_song_id)
              .single()

            if (song) {
              setCurrentSong(song)
              if (audio.src !== song.file_url) {
                audio.src = song.file_url
                audio.load()
              }
              try {
                await audio.play()
              } catch (err) {
                console.error('Playback error:', err)
              }
            }
          } else {
            // Song is already set, make sure it is playing if paused
            try {
              if (audio.paused) {
                await audio.play()
              }
            } catch (err) {
              console.error('Play resumption error:', err)
            }
          }
        }
      } else if (status === 'PAUSE') {
        audio.pause()
      } else if (status === 'STOP') {
        audio.pause()
        audio.currentTime = 0
        audio.src = ''
        setCurrentSong(null)
      }
    }

    syncAudio()
  }, [audioEnabled, playbackState])

  const handleEnableAudio = () => {
    // Unlock audio context with a silent play
    const silentAudio = new Audio()
    silentAudio.play().catch(() => {})
    setAudioEnabled(true)
  }

  if (!audioEnabled) {
    return <AudioEnableScreen shopName={shop.name} onEnable={handleEnableAudio} />
  }

  return (
    <PlayerDisplay
      shop={shop}
      playbackState={playbackState}
      currentSong={currentSong}
      audioRef={audioRef}
    />
  )
}
