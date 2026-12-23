import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useComparison } from '../context/comparison'
import { compareLimit } from '../lib/comparison'
import { money } from '../lib/format'
import { searchMatches } from '../lib/search'
import { supabase } from '../lib/supabase'
import Icon from './Icon'
import { PRODUCT_CARD_SELECT, type ProductCardData } from './ProductCard'

export function CompareImage({ product }: { product: ProductCardData }) {
  const image = product.product_images.find(i => i.is_main) ?? product.product_images[0]
  return image ? <img src={image.url} loading="lazy" alt="" /> : <Icon name="image" />
}

export function CompareTray({ collapsed, collapse }: { collapsed: boolean; collapse: (value: boolean) => void }) {
  const { products, toggle, clear, openPicker, url } = useComparison()
  if (collapsed) return <button className="btn compare-mini" onClick={() => collapse(false)}
    aria-label="Покажи избраните продукти за сравнение">
    <Icon name="compare" />Сравнение ({products.length})<Icon name="down" />
  </button>
  return <aside className="compare-tray" aria-label="Избрани продукти за сравнение">
    <div className="wrap">
      <div className="tray-heading">
        <strong aria-live="polite">Сравнение ({products.length}/{compareLimit})</strong>
        <button onClick={clear}>Изчисти</button>
      </div>
      <div className="tray-products">
        {products.map(p => <div key={p.id} className="tray-item">
          <CompareImage product={p} />
          <span title={p.name}>{p.name}</span>
          <button onClick={() => toggle(p)} aria-label={'Премахни от сравнението: ' + p.name}><Icon name="close" /></button>
        </div>)}
        {products.length < compareLimit && <button className="tray-add" aria-label="Добави продукт за сравнение"
          onClick={openPicker}><Icon name="plus" /></button>}
      </div>
      <Link to={url} className="btn tray-compare" onClick={() => window.scrollTo({ top: 0, behavior: 'instant' })}>
        Сравни ({products.length})<Icon name="next" />
      </Link>
      <button className="tray-hide" onClick={() => collapse(true)} aria-label="Скрий лентата за сравнение">
        <Icon name="down" />
      </button>
    </div>
  </aside>
}

function CompareDialog({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const node = dialog.current!
    node.showModal()
    return () => node.close()
  }, [])
  return <dialog className="compare-dialog" aria-label={title} ref={dialog} onCancel={close}
    onClick={e => { if (e.target === e.currentTarget) close() }}>
    <div>
      <header><h2>{title}</h2><button aria-label="Затвори" onClick={close}><Icon name="close" /></button></header>
      {children}
    </div>
  </dialog>
}

export function ReplaceComparison({ product, confirm, cancel }: {
  product: ProductCardData; confirm: () => void; cancel: () => void
}) {
  const { products } = useComparison()
  return <CompareDialog title="Ново сравнение?" close={cancel}>
    <p>Можеш да сравняваш продукти само от една категория.</p>
    <p>Ако добавиш <b>{product.name}</b>, ще премахнеш избраните продукти
      {products[0]?.categories && ' от „' + products[0].categories.name + '“'}.</p>
    <div className="compare-confirm">
      <button className="btn2" onClick={cancel}>Отказ</button>
      <button className="btn" onClick={confirm}>Започни ново сравнение</button>
    </div>
  </CompareDialog>
}

export function ProductPicker({ close }: { close: () => void }) {
  const { products, toggle } = useComparison()
  const [results, setResults] = useState<ProductCardData[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [query, setQuery] = useState('')
  const category = products[0]?.category_id
  useEffect(() => {
    const request = new AbortController()
    let options = supabase.from('products').select(PRODUCT_CARD_SELECT).eq('is_active', true)
    if (category) options = options.eq('category_id', category)
    options.order('name').abortSignal(request.signal).returns<ProductCardData[]>().then(({ data, error }) => {
      if (request.signal.aborted) return
      setResults(data ?? [])
      setFailed(!!error)
    })
    return () => request.abort()
  }, [category])
  const options = results?.filter(p => !products.some(item => item.id === p.id)) ?? []
  const matches = query.trim() ? searchMatches(options, query).matches : options
  const name = products[0]?.categories?.name
  return <CompareDialog title={name ? 'Добави от „' + name + '“' : 'Избери продукт'} close={close}>
    <input className="fi" type="search" autoFocus aria-label="Търси продукт за сравнение"
      placeholder="Търси по име, марка или модел" value={query} onChange={e => setQuery(e.target.value)} />
    <div className="picker-results">
      {failed ? <p role="alert">Продуктите не се заредиха. Затвори прозореца и опитай отново.</p>
        : !results ? <p role="status">Зареждане…</p> : !matches.length ?
          <p role="status">{options.length ? 'Няма съвпадения.' : 'Няма други продукти в тази категория.'}</p>
          : matches.map(p => <button key={p.id} onClick={() => toggle(p)}>
            <CompareImage product={p} /><span>{p.name}</span><b>{money(p.price)}</b><Icon name="plus" />
          </button>)}
    </div>
  </CompareDialog>
}
