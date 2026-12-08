import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './AuthContext'
import { useToast } from './ToastContext'

type FavState = {
  ids: ReadonlySet<number>
  loading: boolean
  error: boolean
  count: number
  has: (id: number) => boolean
  toggle: (id: number) => Promise<void>
}

const FavContext = createContext<FavState | null>(null)

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  return <FavoritesSession key={user?.id ?? 'guest'} uid={user?.id}>{children}</FavoritesSession>
}

function FavoritesSession({ children, uid }: { children: ReactNode; uid?: string }) {
  const toast = useToast()
  const [loading, setLoading] = useState(!!uid)
  const [error, setError] = useState(false)
  const [ids, setIds] = useState<Set<number>>(new Set())

  useEffect(() => {
    if (!uid) return
    const request = new AbortController()
    supabase
      .from('favorites')
      .select('product_id')
      .eq('user_id', uid).abortSignal(request.signal)
      .then(({ data, error }) => {
        if (request.signal.aborted) return
        setIds(new Set((data ?? []).map(r => r.product_id as number)))
        setLoading(false)
        setError(!!error)
      })
    return () => request.abort()
  }, [uid])

  function change(productId: number, add: boolean) {
    setIds((prev) => {
      const next = new Set(prev)
      if (add) next.add(productId)
      else next.delete(productId)
      return next
    })
  }

  async function toggle(productId: number) {
    if (!uid) {
      toast('Влез в профила си, за да добавяш в любими')
      return
    }
    const had = ids.has(productId)
    if (loading || error) return toast('Презареди любимите и опитай отново')
    change(productId, !had)
    const { error: saveError } = had
      ? await supabase.from('favorites').delete().eq('user_id', uid).eq('product_id', productId)
      : await supabase.from('favorites').insert({ user_id: uid, product_id: productId })
    if (saveError) {
      change(productId, had)
      toast('Възникна грешка, опитай пак')
    } else {
      toast(had ? 'Премахнато от любими' : 'Добавено в любими')
    }
  }

  return (
    <FavContext.Provider
      value={{ ids, loading, error, count: ids.size, has: (id) => ids.has(id), toggle }}
    >
      {children}
    </FavContext.Provider>
  )
}

export function useFavorites() {
  const ctx = useContext(FavContext)
  if (!ctx) throw new Error('useFavorites трябва да е вътре в FavoritesProvider')
  return ctx
}
