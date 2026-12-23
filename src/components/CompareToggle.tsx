import { useComparison } from '../context/comparison'
import type { ProductCardData } from './ProductCard'

export default function CompareToggle({ product }: { product: ProductCardData }) {
  const { products, toggle, busy } = useComparison()
  return <label className="compare-toggle">
    <input type="checkbox" checked={products.some(p => p.id === product.id)} disabled={busy}
      aria-label={'Сравни: ' + product.name} onChange={() => toggle(product)} />
    Сравни
  </label>
}
