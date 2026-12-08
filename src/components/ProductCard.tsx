import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useFavorites } from '../context/FavoritesContext'
import { money, stars } from '../lib/format'

export type ProductCardData = {
  categories?: { slug: string } | null
  id: number
  slug: string
  name: string
  price: number
  old_price: number | null
  stock: number
  avg_rating: number
  reviews_count: number
  brands: { name: string } | null
  product_images: { url: string; is_main: boolean }[]
  product_specs: { name: string; value: string; sort_order: number }[]
}

export const PRODUCT_CARD_SELECT =
  'id, slug, name, price, old_price, stock, avg_rating, reviews_count, categories(slug), brands(name), product_images(url, is_main), product_specs(name, value, sort_order)'

export function Placeholder() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
         strokeLinecap="round" strokeLinejoin="round">
      <rect x="6" y="6" width="12" height="12" rx="2" />
      <rect x="9.5" y="9.5" width="5" height="5" />
      <path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" />
    </svg>
  )
}

export default function ProductCard({ p }: { p: ProductCardData }) {
  const { add } = useCart()
  const { has, toggle } = useFavorites()

  const img = p.product_images.find((i) => i.is_main) ?? p.product_images[0]
  const categoryIcons: Record<string, string> = {
    'video-karti': 'gpu', procesori: 'cpu', monitori: 'mon', mishki: 'ms',
    'ssd-diskove': 'ssd', klaviaturi: 'kb', slushalki: 'hs', kompyutri: 'pc',
    'ram-pamet': 'ram',
  }
  const icon = categoryIcons[p.categories?.slug ?? '']
  const specs = [...p.product_specs].sort((a, b) => a.sort_order - b.sort_order).slice(0, 3)
  const discount = p.old_price ? Math.round(100 - (p.price / p.old_price) * 100) : 0

  return (
    <article className="card">
      <Link className="img" aria-label={p.name} to={`/product/${p.slug}`}>
        {img ? (
          <img src={img.url} alt={p.name}
               style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
        ) : icon ? (
          <img className="category-art" src={'/storefront/' + icon + '.svg'} alt="" />
        ) : (
          <Placeholder />
        )}
      </Link>
      {discount > 0 && <span className="disc">-{discount}%</span>}
      <button className={`fav${has(p.id) ? ' on' : ''}`} aria-label="Добави в любими"
              onClick={() => toggle(p.id)}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 21s-8-5.5-8-11a4.5 4.5 0 018-2.5A4.5 4.5 0 0120 10c0 5.5-8 11-8 11z" />
        </svg>
      </button>
      <div className="bn">{p.brands?.name}</div>
      <Link className="nm" to={`/product/${p.slug}`}>{p.name}</Link>
      <ul className="sp2">
        {specs.map((s) => (
          <li key={s.name}><span>{s.name}</span><b>{s.value}</b></li>
        ))}
      </ul>
      {p.reviews_count > 0 && (
        <div className="st">{stars(p.avg_rating)}<small>({p.reviews_count})</small></div>
      )}
      <div className="pr">
        <b>{money(p.price)}</b>
        {p.old_price && <s>{money(p.old_price)}</s>}
      </div>
      <button className="add" disabled={p.stock < 1} onClick={() => add(p.id)}>
        {p.stock < 1 ? 'Изчерпан' : 'Добави в количката'}
      </button>
      <Link className="compare-link" to={'/compare?ids=' + p.id}>Сравни</Link>
    </article>
  )
}
