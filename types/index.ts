// Database types matching Supabase schema

export type PlaybackStatus = 'PLAY' | 'PAUSE' | 'STOP'
export type ShopStatus = 'online' | 'offline'
export type UserRole = 'admin' | 'shop'

export interface Shop {
  id: string
  name: string
  location: string | null
  status: ShopStatus
  last_seen: string
  created_at: string
}

export interface Song {
  id: string
  title: string
  file_url: string
  duration: number
  created_at: string
}

export interface PlaybackState {
  id: string
  current_song_id: string | null
  status: PlaybackStatus
  updated_at: string
  songs?: Song | null
}

export interface UserProfile {
  id: string
  email: string
  role: UserRole
  shop_id?: string | null
}

export interface UploadProgress {
  progress: number
  fileName: string
  status: 'uploading' | 'processing' | 'done' | 'error'
}

export interface DashboardStats {
  totalShops: number
  onlineShops: number
  totalSongs: number
  currentSong: string | null
  playbackStatus: PlaybackStatus
}
