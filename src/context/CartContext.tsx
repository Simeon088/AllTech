import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { useToast } from './ToastContext'
import { mergeBundle } from '../lib/cartBundle'

type Items = Record<number, number>

type CartState = {
  items: Items
  count: number
  add: (id: number, qty?: number, productName?: string) => void
  addBundle: (parts: { id: number; stock: number }[]) => boolean
  setQty: (id: number, qty: number) => void
  remove: (id: number) => void
  clear: () => void
  removeOrderedItems: (ordered: Items) => void
  promoCode: string
  setPromoCode: (code: string) => void
}

const KEY = 'alltech_cart'
const CartContext = createContext<CartState | null>(null)

function load(): Items {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return {}
    return Object.fromEntries(
      Object.entries(stored).filter(([id, quantity]) =>
        /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id)) &&
        Number.isInteger(quantity) && quantity > 0 && quantity <= 99
      )
    )
  } catch {
    return {}
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const toast = useToast()
  const [items, setItems] = useState<Items>(load)
  const [promoCode, setPromoCode] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items))
    } catch {
      /* ignore */
    }
  }, [items])

  const add = (id: number, qty = 1, productName = 'Продуктът') => {
    if (items[id] >= 99) return toast('В количката вече има 99 броя от този продукт.')
    setItems((prev) => ({ ...prev, [id]: Math.min((prev[id] ?? 0) + qty, 99) }))
    toast({ productName })
  }

  const addBundle: CartState['addBundle'] = parts => {
    const next = mergeBundle(items, parts)
    if (!next) return false
    setItems(next)
    toast({ productName: 'Комплектът от ' + parts.length + ' компонента' })
    return true
  }

  const setQty = (id: number, qty: number) =>
    setItems((prev) => {
      const next = { ...prev }
      if (qty <= 0) delete next[id]
      else next[id] = Math.min(qty, 99)
      return next
    })

  const remove = (id: number) => setQty(id, 0)
  const clear = () => {
    setItems({})
    setPromoCode('')
  }
  const removeOrderedItems = (ordered: Items) => {
    setItems((current) => {
      const remaining = { ...current }
      for (const [key, quantity] of Object.entries(ordered)) {
        const id = Number(key)
        const difference = (remaining[id] ?? 0) - quantity
        if (difference > 0) remaining[id] = difference
        else delete remaining[id]
      }
      return remaining
    })
    setPromoCode('')
  }
  const count = Object.values(items).reduce((a, b) => a + b, 0)

  return (
    <CartContext.Provider value={{
      items, count, add, addBundle, setQty, remove, clear, removeOrderedItems, promoCode, setPromoCode,
    }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart трябва да е вътре в CartProvider')
  return ctx
}
