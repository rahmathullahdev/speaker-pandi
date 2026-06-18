import { createClient } from '@/lib/supabase/server'
import { AdminDashboardClient } from '@/components/admin/AdminDashboardClient'

export const dynamic = 'force-dynamic'

export default async function AdminPage() {
  const supabase = await createClient()

  // Fetch initial data server-side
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
