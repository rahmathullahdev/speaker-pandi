'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Shop } from '@/types'

export function useShops() {
  const [shops, setShops] = useState<Shop[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const fetchShops = async () => {
      const { data } = await supabase
        .from('shops')
        .select('*')
        .order('created_at', { ascending: true })

      if (data) setShops(data)
      setLoading(false)
    }

    fetchShops()

    const channel = supabase
      .channel('shops-status')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'shops' },
        (payload) => {
          if (payload.eventType === 'UPDATE') {
            setShops((prev) =>
              prev.map((s) =>
                s.id === payload.new.id ? (payload.new as Shop) : s
              )
            )
          } else if (payload.eventType === 'INSERT') {
            setShops((prev) => [...prev, payload.new as Shop])
          } else if (payload.eventType === 'DELETE') {
            setShops((prev) => prev.filter((s) => s.id !== payload.old.id))
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  return { shops, loading }
}

export function useShopPresence(shopId: string, shopName: string) {
  const supabase = createClient()

  useEffect(() => {
    if (!shopId) return

    // Mark online
    const markOnline = async () => {
      await supabase
        .from('shops')
        .update({ status: 'online', last_seen: new Date().toISOString() })
        .eq('id', shopId)
    }

    const markOffline = async () => {
      await supabase
        .from('shops')
        .update({ status: 'offline', last_seen: new Date().toISOString() })
        .eq('id', shopId)
    }

    markOnline()

    // Heartbeat every 30 seconds
    const heartbeat = setInterval(markOnline, 30000)

    // Mark offline on page close
    window.addEventListener('beforeunload', markOffline)

    return () => {
      clearInterval(heartbeat)
      window.removeEventListener('beforeunload', markOffline)
      markOffline()
    }
  }, [shopId, shopName])
}
