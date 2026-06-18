'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { usePlayback } from '@/hooks/usePlayback'
import { useShops } from '@/hooks/useShops'
import { StatsCards } from './StatsCards'
import { GlobalControls } from './GlobalControls'
import { SongTable } from './SongTable'
import { ShopStatusList } from './ShopStatusList'
import { UploadModal } from './UploadModal'
import { toast } from 'sonner'
import type { Song, Shop, PlaybackState } from '@/types'
import { Upload, RefreshCw } from 'lucide-react'

interface AdminDashboardClientProps {
  initialSongs: Song[]
  initialShops: Shop[]
  initialPlaybackState: PlaybackState | null
}

export function AdminDashboardClient({
  initialSongs,
  initialShops,
  initialPlaybackState,
}: AdminDashboardClientProps) {
  const [songs, setSongs] = useState<Song[]>(initialSongs)
  const [showUpload, setShowUpload] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const { playbackState, currentSong, updatePlayback } = usePlayback()
  const { shops } = useShops()

  const supabase = createClient()

  const effectivePlayback = playbackState ?? initialPlaybackState
  const effectiveShops = shops.length > 0 ? shops : initialShops

  const refreshSongs = useCallback(async () => {
    const { data } = await supabase
      .from('songs')
      .select('*')
      .order('created_at', { ascending: false })
    if (data) setSongs(data)
  }, [])

  // Realtime song updates
  useEffect(() => {
    const channel = supabase
      .channel('songs-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'songs' }, () => {
        refreshSongs()
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [refreshSongs])

  const handlePlay = async (song: Song) => {
    await updatePlayback('PLAY', song.id)
    toast.success(`Now playing`, { description: song.title })
  }

  const handlePause = async () => {
    await updatePlayback('PAUSE')
    toast.info('Playback paused')
  }

  const handleStop = async () => {
    await updatePlayback('STOP', null)
    toast.info('Playback stopped')
  }

  const handleDelete = async (song: Song) => {
    setDeletingId(song.id)
    try {
      // If this song is currently playing, stop first
      if (effectivePlayback?.current_song_id === song.id) {
        await updatePlayback('STOP', null)
      }

      // Delete from storage
      const urlParts = song.file_url.split('/storage/v1/object/public/songs/')
      if (urlParts[1]) {
        await supabase.storage.from('songs').remove([urlParts[1]])
      }

      // Delete from DB
      const { error } = await supabase.from('songs').delete().eq('id', song.id)
      if (error) throw error

      toast.success('Song deleted', { description: song.title })
    } catch (err) {
      toast.error('Failed to delete song')
    } finally {
      setDeletingId(null)
    }
  }

  const onUploadSuccess = (song: Song) => {
    setSongs((prev) => [song, ...prev])
    setShowUpload(false)
    toast.success('Song uploaded!', { description: song.title })
  }

  const onlineShops = effectiveShops.filter((s) => s.status === 'online').length

  return (
    <div className="p-6 space-y-6 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[hsl(var(--foreground))]">Dashboard</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-0.5">
            Control music across all connected shops
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={refreshSongs}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] hover:bg-[hsl(var(--accent))] transition-all text-sm"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
          <button
            onClick={() => setShowUpload(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl gradient-primary text-white font-medium text-sm hover:opacity-90 hover:shadow-lg hover:shadow-purple-500/30 transition-all"
          >
            <Upload className="w-4 h-4" />
            Upload Song
          </button>
        </div>
      </div>

      {/* Stats */}
      <StatsCards
        totalShops={effectiveShops.length}
        onlineShops={onlineShops}
        totalSongs={songs.length}
        currentSong={currentSong?.title ?? null}
        playbackStatus={effectivePlayback?.status ?? 'STOP'}
      />

      {/* Global Controls */}
      <GlobalControls
        playbackState={effectivePlayback}
        currentSong={currentSong}
        onPause={handlePause}
        onStop={handleStop}
        songs={songs}
        onPlay={handlePlay}
      />

      {/* Main grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Song Library */}
        <div className="xl:col-span-2">
          <SongTable
            songs={songs}
            currentSong={currentSong}
            playbackStatus={effectivePlayback?.status ?? 'STOP'}
            onPlay={handlePlay}
            onPause={handlePause}
            onDelete={handleDelete}
            deletingId={deletingId}
          />
        </div>

        {/* Shop Status */}
        <div>
          <ShopStatusList shops={effectiveShops} />
        </div>
      </div>

      {/* Upload Modal */}
      {showUpload && (
        <UploadModal
          onClose={() => setShowUpload(false)}
          onSuccess={onUploadSuccess}
        />
      )}
    </div>
  )
}
