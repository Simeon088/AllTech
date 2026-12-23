import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import ProductCard, { PRODUCT_CARD_SELECT, type ProductCardData } from '../components/ProductCard'
import { useFavorites } from '../context/FavoritesContext'
import { supabase } from '../lib/supabase'
import { money, warrantyLabel } from '../lib/format'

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

type Comparable = ProductCardData & { category_id: number; warranty_months: number }

export function Compare() {
  const [params, setParams] = useSearchParams()
  const selection = [...new Set((params.get('ids') ?? '').split(',').filter(id => /^[1-9]\d*$/.test(id)))].slice(0, 4)
  const key = selection.join(',')
  const [result, setResult] = useState<{key: string; products: Comparable[]; options: { id: number; name: string }[]; failed: boolean}>()
  useEffect(() => {
    if (!key) return
    const request = new AbortController()
    async function load() {
      const ids = key.split(',').map(Number)
      const {data, error} = await supabase.from('products').select(PRODUCT_CARD_SELECT + ', category_id, warranty_months')
        .eq('is_active', true).in('id', ids).abortSignal(request.signal).returns<Comparable[]>()
      const ordered = ids.flatMap(id => data?.filter(p => p.id === id) ?? [])
      const products = ordered.filter(p => p.category_id === ordered[0]?.category_id)
      const choices = products.length ? await supabase.from('products').select('id, name')
        .eq('category_id', products[0].category_id).eq('is_active', true).order('name').abortSignal(request.signal) : null
      if (!request.signal.aborted) setResult({key, products, options: choices?.data ?? [], failed: !!error || !!choices?.error})
    }
    void load()
    return () => request.abort()
  }, [key])
  const products = result?.key === key ? result.products : []
  const choose = (ids: number[]) => setParams(ids.length ? {ids: ids.join(',')} : {})
  const rows: [string, (p: Comparable) => string][] = [
    ['Цена', p => money(p.price)], ['Производител', p => p.brands?.name ?? '—'],
    ['Наличност', p => p.stock + ' бр.'], ['Гаранция', warrantyLabel],
    ['Оценка', p => p.reviews_count ? String(p.avg_rating) + ' / 5' : '—'],
  ]
  for (const name of new Set(products.flatMap(p => p.product_specs.map(s => s.name)))) {
    if (name === 'Гаранция') continue
    rows.push([name, p => p.product_specs.filter(s => s.name === name).map(s => s.value).join(', ') || '—'])
  }
  return <main className="wrap"><h1>Сравнение на продукти</h1>
    {key && result?.key !== key ? <p>Зареждане…</p> : key && result?.failed ? <p role="alert">Грешка при зареждане.</p> : !products.length ?
      <p>Избери „Сравни“ на продукт в каталога. <Link className="more" to="/catalog">Към каталога</Link></p> : <>
      {products.length < 4 && <label>Добави от същата категория<select value="" onChange={e => choose([...products.map(p => p.id), Number(e.target.value)])}>
        <option value="" disabled>Избери продукт</option>{result?.options.filter(o => !products.some(p => p.id === o.id)).map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
      </select></label>}
      <div className="box compare-scroll"><table className="sp"><thead><tr><th>Характеристика</th>{products.map(p => <th key={p.id}>
        <Link to={'/product/' + p.slug}>{p.name}</Link><br/><button onClick={() => choose(products.filter(o => o.id !== p.id).map(o => o.id))}>Премахни</button>
      </th>)}</tr></thead><tbody>{rows.map(([name, value], i) => <tr key={i}><th scope="row">{name}</th>{products.map(p => <td key={p.id}>{value(p)}</td>)}</tr>)}</tbody></table></div>
    </>}
  </main>
}
