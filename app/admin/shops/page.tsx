import { createClient } from '@/lib/supabase/server'
import { ShopsManagement } from '@/components/admin/ShopsManagement'

export const dynamic = 'force-dynamic'

export default async function AdminShopsPage() {
  const supabase = await createClient()
  const { data: shops } = await supabase
    .from('shops')
    .select('*')
    .order('created_at', { ascending: true })

  return <ShopsManagement initialShops={shops ?? []} />
}
