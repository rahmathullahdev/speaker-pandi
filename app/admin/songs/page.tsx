import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { AdminDashboardClient } from '@/components/admin/AdminDashboardClient'

export const dynamic = 'force-dynamic'

export default async function AdminSongsPage() {
  const supabase = await createClient()

  const [{ data: songs }, { data: shops }, { data: playbackState }] = await Promise.all([
    supabase.from('songs').select('*').order('created_at', { ascending: false }),
    supabase.from('shops').select('*').order('created_at', { ascending: true }),
    supabase.from('playback_state').select('*, songs(*)').single(),
  ])

  return (
    <AdminDashboardClient
      initialSongs={songs ?? []}
      initialShops={shops ?? []}
      initialPlaybackState={playbackState}
    />
  )
}
