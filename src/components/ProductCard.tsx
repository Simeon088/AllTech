import { shortSpecs } from '../lib/shortSpecs'
import CompareToggle from './CompareToggle'
import Icon from './Icon'
import Rating from './Rating'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useFavorites } from '../context/FavoritesContext'
import { money } from '../lib/format'

export type ProductCardData = {
  categories: { name: string; slug: string } | null
  category_id: number
  warranty_months: number
  id: number
  sku: string
  slug: string
  name: string
  price: number
  old_price: number | null
  sold_count?: number
  created_at?: string
  stock: number
  avg_rating: number
  reviews_count: number
  brands: { name: string } | null
  product_images: { url: string; is_main: boolean }[]
  product_specs: { name: string; value: string; sort_order: number }[]
}

export const PRODUCT_CARD_SELECT =
  'id, sku, slug, name, price, old_price, stock, category_id, warranty_months, sold_count, created_at, avg_rating, reviews_count, categories(name, slug), brands(name), product_images(url, is_main), product_specs(name, value, sort_order)'

export function Placeholder() {
  return <Icon name="image" />
}

const newSince = Date.now() - 14 * 86400000

export default function ProductCard({ p, bestSeller }: { p: ProductCardData; bestSeller?: boolean }) {
  const { add } = useCart()
  const { has, toggle } = useFavorites()

  const img = p.product_images.find((i) => i.is_main) ?? p.product_images[0]
  const specs = shortSpecs(p.product_specs)
  const discount = p.old_price ? Math.round(100 - (p.price / p.old_price) * 100) : 0
  const fresh = p.created_at && Date.parse(p.created_at) >= newSince
  const productUrl = '/product/' + p.slug
  const score = p.avg_rating.toLocaleString('bg-BG', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

  return (
    <article className="listing-product">
      <div className="listing-visual">
        <Link to={productUrl} aria-label={p.name}>
          {img ? <img src={img.url} alt="" loading="lazy" /> : <Placeholder />}
        </Link>
        {discount > 0 ? <span className="listing-discount"><span>Промоция </span>-{discount}%</span>
          : bestSeller ? <span className="listing-discount fresh bestseller">Топ продажби</span>
          : fresh && <span className="listing-discount fresh">Ново</span>}
      </div>
      <Link className="listing-name" to={productUrl} title={p.name}>{p.name}</Link>
      <div className="listing-meta">
        <Link className="listing-rating" to={productUrl + '#reviews'}
              aria-label={p.reviews_count ? `Оценка ${score} от 5, отзиви: ${p.reviews_count}` : 'Все още няма отзиви'}>
          <Rating value={p.reviews_count ? p.avg_rating : 0} />
          <span>{p.reviews_count > 0 && <b>{score} </b>}({p.reviews_count})</span>
        </Link>
        <div className="listing-tools">
          <button type="button" aria-label={'Любими: ' + p.name} title="Любими" aria-pressed={has(p.id)} onClick={() => toggle(p.id)}>
            <Icon name="favorites" />
          </button>
        </div>
      </div>
      {specs.length > 0 && <ul className="listing-specs">
        {specs.map(value => <li key={value}>{value}</li>)}
      </ul>}
      <div className="listing-price">
        {p.old_price !== null && p.old_price > p.price && <s>{p.sku.startsWith('AT-RRP-') && 'ПЦД '}{money(p.old_price)}</s>}
        <strong>{money(p.price)}</strong>
      </div>
      <button className="btn" type="button" aria-label={'Добави в количката: ' + p.name} disabled={p.stock < 1} onClick={() => add(p.id, 1, p.name)}>
        <Icon name="cart" /><span>Добави в количката</span>
      </button>
      <div className="listing-bottom">
        <span className={'listing-stock' + (p.stock > 0 ? ' available' : '')}>{p.stock > 0 ? 'В наличност' : 'Изчерпан'}</span>
        <CompareToggle product={p} />
      </div>
    </article>
  )
}
