'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { PlaybackState, Song } from '@/types'

export function usePlayback() {
  const [playbackState, setPlaybackState] = useState<PlaybackState | null>(null)
  const [currentSong, setCurrentSong] = useState<Song | null>(null)
  const [loading, setLoading] = useState(true)

  const supabase = createClient()

  const fetchPlaybackState = useCallback(async () => {
    const { data, error } = await supabase
      .from('playback_state')
      .select('*, songs(*)')
      .single()

    if (!error && data) {
      setPlaybackState(data)
      setCurrentSong(data.songs ?? null)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchPlaybackState()

    const channel = supabase
      .channel('playback-state-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'playback_state',
        },
        async (payload) => {
          const updated = payload.new as PlaybackState
          setPlaybackState(updated)

          // Fetch song details if there's a current song
          if (updated.current_song_id) {
            const { data: song } = await supabase
              .from('songs')
              .select('*')
              .eq('id', updated.current_song_id)
              .single()
            setCurrentSong(song ?? null)
          } else {
            setCurrentSong(null)
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [fetchPlaybackState])

  const updatePlayback = async (
    status: 'PLAY' | 'PAUSE' | 'STOP',
    songId?: string | null
  ) => {
    // 1. Fetch current playback state row to get correct ID and current song ID fallback
    const { data: existing, error: fetchErr } = await supabase
      .from('playback_state')
      .select('*')
      .single()

    if (fetchErr || !existing) {
      console.error('Failed to fetch existing playback state:', fetchErr)
      return
    }

    const targetSongId = songId !== undefined ? songId : existing.current_song_id

    // 2. Perform the update
    const { error: updateErr } = await supabase
      .from('playback_state')
      .update({
        status,
        current_song_id: targetSongId,
        updated_at: new Date().toISOString(),
      })
      .eq('id', existing.id)

    if (updateErr) {
      console.error('Failed to update playback state:', updateErr)
      return
    }

    // 3. Optimistically update local state so the UI reacts immediately
    const updatedState: PlaybackState = {
      ...existing,
      status,
      current_song_id: targetSongId,
      updated_at: new Date().toISOString()
    }
    setPlaybackState(updatedState)

    // Fetch and update song details if the song ID changed or if we need to load it
    if (targetSongId) {
      if (currentSong?.id !== targetSongId) {
        const { data: song } = await supabase
          .from('songs')
          .select('*')
          .eq('id', targetSongId)
          .single()
        setCurrentSong(song ?? null)
      }
    } else {
      setCurrentSong(null)
    }
  }

  return { playbackState, currentSong, loading, updatePlayback, refetch: fetchPlaybackState }
}
