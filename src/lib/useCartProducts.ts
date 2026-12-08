import { useEffect, useState } from 'react'
import { useCart } from '../context/CartContext'
import { supabase } from './supabase'

type CartProduct = {
  id: number
  slug: string
  name: string
  price: number
  stock: number
  product_images: { url: string; is_main: boolean }[]
}

export function useCartProducts() {
  const { items } = useCart()
  const ids = Object.keys(items).join(',')
  const [result, setResult] = useState<{ ids: string; products: CartProduct[]; error: boolean }>()

  useEffect(() => {
    if (!ids) return
    const request = new AbortController()
    supabase.from('products')
      .select('id, slug, name, price, stock, product_images(url, is_main)')
      .in('id', ids.split(',')).eq('is_active', true)
      .abortSignal(request.signal).returns<CartProduct[]>()
      .then(({ data, error }) => {
        if (!request.signal.aborted) setResult({ ids, products: data ?? [], error: Boolean(error) })
      })
    return () => request.abort()
  }, [ids])

  const current = result?.ids === ids ? result : undefined
  const rows = Object.entries(items).map(([id, quantity]) => ({
    id: Number(id),
    quantity,
    product: current?.products.find((product) => product.id === Number(id)),
  }))
  const subtotalCents = rows.reduce(
    (total, { product, quantity }) => total + Math.round((product?.price ?? 0) * 100) * quantity,
    0,
  )

  return {
    rows,
    subtotal: subtotalCents / 100,
    loading: Boolean(ids && !current),
    error: current?.error === true,
    canOrder: rows.length > 0 && rows.every(({ product, quantity }) => product && product.stock >= quantity),
  }
}
