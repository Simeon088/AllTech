import { useEffect, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { PRODUCT_CARD_SELECT, type ProductCardData } from '../components/ProductCard'
import { CompareTray, ProductPicker, ReplaceComparison } from '../components/CompareTools'
import { comparisonIds, compareLimit, restoreComparison, selectionAction } from '../lib/comparison'
import { supabase } from '../lib/supabase'
import { useAuth } from './AuthContext'
import { ComparisonContext } from './comparison'
import { useToast } from './ToastContext'
import '../pages/Compare.css'

const link = (key: string) => key ? '/compare?ids=' + key : '/compare'

function readKey(storage: string) {
  try { return comparisonIds(localStorage.getItem(storage)).join(',') } catch { return '' }
}

type Selection = { key: string; products: ProductCardData[]; failed?: boolean }

export default function ComparisonProvider({ children }: { children: ReactNode }) {
  const { pathname, search } = useLocation()
  const { user } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()
  const storage = 'alltech:compare:' + (user?.id ?? 'guest')
  const [saved, setSaved] = useState(() => readKey(storage))
  const [selection, setSelection] = useState<Selection>({ key: '', products: [] })
  const [picker, setPicker] = useState(false)
  const [replacement, setReplacement] = useState<ProductCardData | null>(null)
  const [collapsed, setCollapsed] = useState(false)

  const onPage = pathname === '/compare'
  const shared = onPage ? new URLSearchParams(search).get('ids') : null
  const key = shared === null ? saved : comparisonIds(shared).join(',')
  const busy = !!key && selection.key !== key
  const failed = !!key && !busy && !!selection.failed
  const products = !key || busy ? [] : selection.products

  // Persist IDs only. Resolve saved and shared lists against the active catalog.
  useEffect(() => {
    try {
      if (saved) localStorage.setItem(storage, saved)
      else localStorage.removeItem(storage)
    } catch { /* The in-memory selection still works. */ }
  }, [storage, saved])

  useEffect(() => {
    if (!busy) return
    const request = new AbortController()
    const ids = comparisonIds(key)
    supabase.from('products').select(PRODUCT_CARD_SELECT).eq('is_active', true).in('id', ids)
      .abortSignal(request.signal).returns<ProductCardData[]>().then(({ data, error }) => {
        if (request.signal.aborted) return
        if (error) {
          setSelection({ key, products: [], failed: true })
          return
        }
        const valid = restoreComparison(ids, data)
        const resolved = valid.map(p => p.id).join(',')
        setSelection({ key: resolved, products: valid })
        setSaved(resolved)
        if (resolved !== key) {
          toast('Показваме само активни продукти от една категория.')
          if (onPage) navigate(link(resolved), { replace: true })
        }
      })
    return () => request.abort()
  }, [busy, key, navigate, onPage, toast])

  function choose(next: ProductCardData[]) {
    const nextKey = next.map(p => p.id).join(',')
    setSelection({ key: nextKey, products: next })
    setSaved(nextKey)
    setCollapsed(false)
    setReplacement(null)
    setPicker(false)
    if (onPage) navigate(link(nextKey), { replace: true })
  }

  function toggle(product: ProductCardData) {
    if (busy) return
    if (failed) return toast('Сравнението не се зареди. Отвори „Сравнение“ и опитай отново.')
    switch (selectionAction(products, product)) {
      case 'remove': return choose(products.filter(p => p.id !== product.id))
      case 'replace': return setReplacement(product)
      case 'full': return toast('Можеш да сравниш до ' + compareLimit + ' продукта. Премахни един, за да добавиш друг.')
      case 'add': return choose([...products, product])
    }
  }

  const shopping = ['/', '/catalog', '/favorites'].includes(pathname) || pathname.startsWith('/product/')
  return <ComparisonContext.Provider value={{
    products, url: link(key), busy, failed, toggle, clear: () => choose([]),
    retry: () => setSelection({ key: '', products: [] }), openPicker: () => setPicker(true),
  }}>
    {children}
    {shopping && products.length > 0 && <CompareTray collapsed={collapsed} collapse={setCollapsed} />}
    {picker && <ProductPicker close={() => setPicker(false)} />}
    {replacement && <ReplaceComparison product={replacement} cancel={() => setReplacement(null)}
      confirm={() => choose([replacement])} />}
  </ComparisonContext.Provider>
}
