import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { CompareImage } from '../components/CompareTools'
import Icon from '../components/Icon'
import type { ProductCardData } from '../components/ProductCard'
import Rating from '../components/Rating'
import { useCart } from '../context/CartContext'
import { useComparison } from '../context/comparison'
import { useFavorites } from '../context/FavoritesContext'
import { useToast } from '../context/ToastContext'
import { compareLimit, comparisonRows } from '../lib/comparison'
import { money } from '../lib/format'

function ProductColumn({ product: p }: { product: ProductCardData }) {
  const { toggle } = useComparison()
  const { add } = useCart()
  const favorites = useFavorites()
  const path = '/product/' + p.slug
  return <th scope="col" className="comparison-product">
    <button className="comparison-favorite" aria-label={'Любими: ' + p.name} aria-pressed={favorites.has(p.id)}
      onClick={() => favorites.toggle(p.id)}><Icon name="favorites" /></button>
    <button className="comparison-remove" aria-label={'Премахни от сравнението: ' + p.name}
      onClick={() => toggle(p)}><Icon name="close" /></button>
    <Link to={path} className="comparison-photo" aria-label={p.name}><CompareImage product={p} /></Link>
    <Link className="comparison-name" to={path}>{p.name}</Link>
    <Link className="comparison-rating" to={path + '#reviews'}>
      {p.reviews_count > 0 ? <><Rating value={p.avg_rating} />
        <span>{p.avg_rating.toLocaleString('bg-BG')} ({p.reviews_count})</span></> : 'Няма оценки'}
    </Link>
    <div className="comparison-price">
      {p.old_price !== null && p.old_price > p.price && <s>{p.sku.startsWith('AT-RRP-') && 'ПЦД '}{money(p.old_price)}</s>}
      <strong>{money(p.price)}</strong>
    </div>
    <span className={'listing-stock' + (p.stock ? ' available' : '')}>{p.stock ? 'В наличност' : 'Изчерпан'}</span>
    <button className="btn" aria-label={'Добави в количката: ' + p.name}
      disabled={!p.stock} onClick={() => add(p.id, 1, p.name)}>
      <Icon name="cart" /><span>Добави<span className="compare-long"> в количката</span></span>
    </button>
  </th>
}

function Share() {
  const { url } = useComparison()
  const toast = useToast()
  const [manual, setManual] = useState(false)
  const href = new URL(url, window.location.origin).href
  async function copy() {
    try {
      await navigator.clipboard.writeText(href)
      toast('Връзката за сравнение е копирана.')
    } catch { setManual(true) }
  }
  return <>
    <button onClick={copy}><Icon name="share" />Сподели</button>
    {manual && <input className="fi" aria-label="Връзка за сравнение" readOnly autoFocus value={href}
      onFocus={e => e.currentTarget.select()} />}
  </>
}

export default function Compare() {
  const { products, busy, failed, retry, clear, openPicker } = useComparison()
  const [diffOnly, setDiffOnly] = useState(false)
  const [pinned, setPinned] = useState(false)
  const scroller = useRef<HTMLDivElement>(null)
  const summary = useRef<HTMLDivElement>(null)
  const count = products.length
  useEffect(() => {
    const header = scroller.current?.querySelector('thead')
    if (!header) return
    // Keep column names in view once the product cards have scrolled past the navigation.
    const observer = new IntersectionObserver(([entry]) => {
      setPinned(!entry.isIntersecting && entry.boundingClientRect.bottom <= 110)
    }, { rootMargin: '-110px 0px 0px' })
    observer.observe(header)
    return () => observer.disconnect()
  }, [count])

  function slide(direction: number) {
    const el = scroller.current
    if (el) el.scrollBy({ left: direction * el.clientWidth / 2 })
  }
  const category = products[0]?.categories
  const differences = diffOnly && count > 1
  const groups = comparisonRows(products).map(group => ({
    ...group, rows: group.rows.filter(row => !differences || row.different),
  })).filter(group => group.rows.length)

  return <main className="wrap comparison" style={{ '--columns': count } as CSSProperties}>
    <div className="crumb"><Link to="/">Начало</Link> / <Link to="/catalog">Каталог</Link>
      {category && <> / <Link to={'/catalog?category=' + category.slug}>{category.name}</Link></>}
    </div>
    <div className="comparison-heading">
      <h1>Сравнение на продукти</h1>
      {count > 0 && <div className="comparison-actions">
        <Share /><button onClick={clear}><Icon name="trash" />Изчисти</button>
      </div>}
    </div>
    {busy ? <p role="status">Зареждане на сравнението…</p> : failed ?
      <div className="box"><p role="alert">Продуктите не се заредиха.</p>
        <button className="btn2" onClick={retry}>Опитай отново</button></div>
      : !count ? <section className="box comparison-empty">
        <Icon name="compare" /><h2>Кои продукти искаш да сравниш?</h2>
        <p>Избери до {compareLimit} модела от една категория тук или отбележи „Сравни“ в каталога.</p>
        <button className="btn" onClick={openPicker}><Icon name="plus" />Избери продукт</button>
        <Link className="btn2" to="/catalog">Към каталога</Link>
      </section> : <>
        <div className="comparison-toolbar">
          <strong>{category?.name} <span>({count}/{compareLimit})</span></strong>
          {count > 1 && <label><input type="checkbox" checked={differences}
            onChange={e => setDiffOnly(e.target.checked)} />Само разликите</label>}
          {count < compareLimit && <button className="btn2" onClick={openPicker}><Icon name="plus" />Добави продукт</button>}
        </div>
        {count > 2 && <div className="comparison-hint">
          <span>Плъзни за още модели</span>
          <button onClick={() => slide(-1)} aria-label="Предишен модел"><Icon name="previous" /></button>
          <button onClick={() => slide(1)} aria-label="Следващ модел"><Icon name="next" /></button>
        </div>}
        <div ref={summary} className={'comparison-summary' + (pinned ? ' pinned' : '')} aria-hidden="true">
          <div><b>Характеристики</b>{products.map(p => <span key={p.id}>{p.name}</span>)}</div>
        </div>
        <div className="comparison-scroll" tabIndex={0} role="region" aria-label="Сравнителна таблица"
          ref={scroller} onScroll={e => { if (summary.current) summary.current.scrollLeft = e.currentTarget.scrollLeft }}>
          <table>
            <thead><tr>
              <th className="comparison-intro" scope="col">
                <Icon name="compare" />
                <strong>{count === 1 ? 'Добави втори продукт' : 'Сравни моделите'}</strong>
                <p>{count === 1 ? 'Избери още един модел от същата категория, за да видиш разликите.'
                  : 'Редовете с различни стойности са отбелязани в синьо.'}</p>
              </th>
              {products.map(p => <ProductColumn key={p.id} product={p} />)}
            </tr></thead>
            {groups.map(group => <tbody key={group.title}>
              <tr className="comparison-section"><th colSpan={count + 1} scope="rowgroup"><span>{group.title}</span></th></tr>
              {group.rows.map(row => <tr key={row.name} className={row.different ? 'is-different' : ''}>
                <th scope="row"><span>{row.name}</span></th>
                {row.values.map((value, i) => <td key={products[i].id}>{value}</td>)}
              </tr>)}
            </tbody>)}
          </table>
          {!groups.length && <p className="comparison-none">Няма разлики в характеристиките.</p>}
        </div>
      </>}
  </main>
}
