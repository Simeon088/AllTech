import { createContext, useContext } from 'react'
import type { ProductCardData } from '../components/ProductCard'

type Comparison = {
  products: ProductCardData[]
  url: string
  busy: boolean
  failed: boolean
  retry: () => void
  toggle: (product: ProductCardData) => void
  clear: () => void
  openPicker: () => void
}

export const ComparisonContext = createContext<Comparison | null>(null)

export function useComparison() {
  const context = useContext(ComparisonContext)
  if (!context) throw new Error('Липсва ComparisonProvider')
  return context
}
