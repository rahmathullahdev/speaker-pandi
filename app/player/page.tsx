import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export default async function PlayerIndexPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // For shop users, get their assigned shop from metadata
  const shopId = user.user_metadata?.shop_id
  if (shopId) {
    redirect(`/player/${shopId}`)
  }

  // Fetch first shop as fallback
  const { data: shops } = await supabase.from('shops').select('id').limit(1)
  if (shops && shops.length > 0) {
    redirect(`/player/${shops[0].id}`)
  }

  return (
    <div className="min-h-screen bg-[hsl(var(--background))] flex items-center justify-center text-center p-6">
      <div>
        <h1 className="text-2xl font-bold text-[hsl(var(--foreground))]">No Shops Available</h1>
        <p className="text-[hsl(var(--muted-foreground))] mt-2">
          An admin needs to create shops before you can connect.
        </p>
      </div>
    </div>
  )
}
