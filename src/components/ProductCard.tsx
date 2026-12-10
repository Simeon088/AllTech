import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useFavorites } from '../context/FavoritesContext'
import { money } from '../lib/format'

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
  const specs = [...p.product_specs].sort((a, b) => a.sort_order - b.sort_order).slice(0, 4)
  const discount = p.old_price ? Math.round(100 - (p.price / p.old_price) * 100) : 0

  const [leva, stotinki] = (p.price * 1.95583).toFixed(2).split('.')
  const productUrl = `/product/${p.slug}`

  return (
    <article className="listing-product">
      <div className="listing-visual">
        <Link to={productUrl} aria-label={p.name}>
          {img ? <img src={img.url} alt="" loading="lazy" />
            : icon ? <img src={'/storefront/' + icon + '.svg'} alt="" loading="lazy" />
            : <Placeholder />}
          <span className="listing-details">Виж повече <span aria-hidden="true">→</span></span>
        </Link>
        {discount > 0 && <span className="listing-discount">-{discount}%</span>}
          <button className="listing-favorite" type="button" aria-label={`Любими: ${p.name}`} aria-pressed={has(p.id)} onClick={() => toggle(p.id)}>
            {has(p.id) ? '♥' : '♡'}
          </button>
      </div>
      <Link className="listing-name" to={productUrl}>{p.name}</Link>
      {specs.length > 0 && <ul className="listing-specs">
        {specs.map(s => <li key={s.name}><span aria-hidden="true">✓</span><span>{s.name}: <b>{s.value}</b></span></li>)}
      </ul>}
      <div className="listing-price">
        {p.old_price !== null && p.old_price > p.price &&
          <small>Предишна: <s>{money(p.old_price)}</s> {discount > 0 && <em>(-{discount}%)</em>}</small>}
        <strong>{money(p.price)}</strong>
        <strong aria-label={leva + ',' + stotinki + ' лева'}>{leva}<sup>.{stotinki}</sup> лв.</strong>
      </div>
      <div className="listing-tools">
        <button type="button" disabled={p.stock < 1} onClick={() => add(p.id)}>
          {p.stock < 1 ? 'Изчерпан' : '+ Количка'}
        </button>
        <Link to={'/compare?ids=' + p.id}>Сравни</Link>
      </div>
    </article>
  )
}
