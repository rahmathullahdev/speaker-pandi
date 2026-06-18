import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ShopPlayerClient } from '@/components/player/ShopPlayerClient'

interface PlayerPageProps {
  params: Promise<{ shopId: string }>
}

export default async function PlayerPage({ params }: PlayerPageProps) {
  const { shopId } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Fetch shop info
  const { data: shop } = await supabase
    .from('shops')
    .select('*')
    .eq('id', shopId)
    .single()

  if (!shop) {
    return (
      <div className="min-h-screen bg-[hsl(var(--background))] flex items-center justify-center text-center p-6">
        <div>
          <h1 className="text-2xl font-bold text-[hsl(var(--foreground))]">Shop Not Found</h1>
          <p className="text-[hsl(var(--muted-foreground))] mt-2">
            No shop found with ID: <code className="text-xs bg-[hsl(var(--muted))] px-1.5 py-0.5 rounded">{shopId}</code>
          </p>
        </div>
      </div>
    )
  }

  // Fetch initial playback state
  const { data: playbackState } = await supabase
    .from('playback_state')
    .select('*, songs(*)')
    .single()

  return (
    <ShopPlayerClient
      shop={shop}
      initialPlaybackState={playbackState}
    />
  )
}
