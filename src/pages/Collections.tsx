import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard, { PRODUCT_CARD_SELECT, type ProductCardData } from '../components/ProductCard'
import { useFavorites } from '../context/FavoritesContext'
import { supabase } from '../lib/supabase'

export function Favorites() {
  const { ids, loading, error: favoriteError } = useFavorites()
  const key = [...ids].join(',')
  const [result, setResult] = useState<{ key: string; products: ProductCardData[]; failed: boolean }>()
  useEffect(() => {
    if (!key) return
    const request = new AbortController()
    supabase.from('products').select(PRODUCT_CARD_SELECT).eq('is_active', true).in('id', key.split(','))
      .abortSignal(request.signal).returns<ProductCardData[]>().then(({ data, error }) => {
        if (!request.signal.aborted) setResult({ key, products: data ?? [], failed: !!error })
      })
    return () => request.abort()
  }, [key])
  const products = key && result?.key === key ? result.products : []
  return <main className="wrap"><h1>Любими продукти</h1>
    {favoriteError || (key && result?.key === key && result.failed) ? <p role="alert">Грешка при зареждане на любимите.</p>
      : loading || (key && result?.key !== key) ? <p>Зареждане…</p>
      : products.length ? <div className="product-grid">{products.map(p => <ProductCard key={p.id} p={p} />)}</div>
      : <p>Нямаш налични любими продукти. <Link className="more" to="/catalog">Към каталога</Link></p>}
  </main>
}
