import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { money } from '../lib/format'
import { addSearch, searchMatches, SEARCH_COLUMNS, type SearchFields } from '../lib/search'
import Icon from './Icon'
import './SearchBar.css'

type Category = { slug: string; name: string }
type Product = SearchFields & {
  id: number
  slug: string
  price: number
  product_images: { url: string }[]
}

function readHistory(key: string): string[] {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? '[]')
    return Array.isArray(data) ? data.filter(v => typeof v === 'string').slice(0, 5) : []
  } catch { return [] }
}

function catalogUrl(value: string) {
  return '/catalog?q=' + encodeURIComponent(value)
}

export default function SearchBar({ categories, uid, initial }: {
  categories: Category[]
  uid?: string
  initial: string
}) {
  const navigate = useNavigate()
  const input = useRef<HTMLInputElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const key = 'alltech:search:' + (uid ?? 'guest')
  const [history, setHistory] = useState(() => readHistory(key))
  const [value, setValue] = useState(initial)
  const [open, setOpen] = useState(false)
  const [products, setProducts] = useState<Product[] | null>(null)
  const [failed, setFailed] = useState(false)
  const term = value.trim()
  const searching = open && term.length >= 2
  const visible = searching || (open && !term && history.length > 0)

  useEffect(() => {
    if (!searching || products || failed) return
    const controller = new AbortController()
    const { signal } = controller
    async function load() {
      const rows: Product[] = []
      while (!signal.aborted) {
        const { data, error } = await supabase.from('products')
          .select('id,slug,price,product_images(url),' + SEARCH_COLUMNS)
          .order('is_main', { referencedTable: 'product_images', ascending: false })
          .order('sort_order', { referencedTable: 'product_images' })
          .limit(1, { referencedTable: 'product_images' })
          .eq('is_active', true).order('sold_count', { ascending: false }).order('id')
          .range(rows.length, rows.length + 249).abortSignal(signal).returns<Product[]>()
        if (signal.aborted) return
        if (error) {
          setFailed(true)
          return
        }
        rows.push(...data)
        if (data.length < 250) break
      }
      if (!signal.aborted) setProducts(rows)
    }
    const timer = window.setTimeout(load, 150)
    return () => { window.clearTimeout(timer); controller.abort() }
  }, [searching, products, failed])

  const { matches, approximate } = useMemo(() => searchMatches(products ?? [], term), [products, term])
  const suggestions = searchMatches(categories, term).matches.slice(0, 3)

  function save(next: string[]) {
    setHistory(next)
    try {
      if (next.length) localStorage.setItem(key, JSON.stringify(next))
      else localStorage.removeItem(key)
    } catch { /* Search also works without storage. */ }
  }

  function finish(query: string) {
    save(addSearch(history, query))
    setOpen(false)
  }

  function onKey(e: KeyboardEvent<HTMLFormElement>) {
    if (e.nativeEvent.isComposing) return
    if (e.key === 'Escape' && visible) {
      e.preventDefault()
      input.current?.focus()
      setOpen(false)
    }
    if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return
    e.preventDefault()
    if (!visible) { setOpen(true); return }
    const links = Array.from(menu.current?.querySelectorAll('a') ?? [])
    const index = links.findIndex(link => link === e.target)
    const next = e.key === 'ArrowDown' ? index + 1 : index < 0 ? links.length - 1 : index - 1
    const target = links[next] ?? input.current
    target?.focus({ preventScroll: true })
    target?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }

  return <form className="sb" role="search" onKeyDown={onKey}
    onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}
    onSubmit={e => {
      e.preventDefault()
      finish(term)
      navigate(term ? catalogUrl(term) : '/catalog')
    }}>
    <input type="search" ref={input} value={value} autoComplete="off" maxLength={120}
      placeholder="Търси продукт, марка или модел" aria-label="Търсене"
      aria-controls={visible ? 'search-panel' : undefined}
      onFocus={() => { setOpen(true); setFailed(false) }} onClick={() => setOpen(true)}
      onChange={e => { setValue(e.target.value); setOpen(true); setFailed(false) }} />
    <button type="submit" aria-label="Търси"><Icon name="search" /></button>
    {visible && <div className="sug on" id="search-panel" ref={menu}>
      {!term ? <>
        <div className="search-heading">Последни търсения
          <button type="button" onClick={() => { save([]); input.current?.focus() }}>Изчисти</button>
        </div>
        {history.map(item => <div className="search-history" key={item}>
          <Link to={catalogUrl(item)} onClick={() => finish(item)}><Icon name="history" />{item}</Link>
          <button type="button" aria-label={'Премахни ' + item}
            onClick={() => { save(history.filter(x => x !== item)); input.current?.focus() }}><Icon name="close"/></button>
        </div>)}
      </> : <>
        {suggestions.length > 0 && <>
          <div className="search-heading">Категории</div>
          {suggestions.map(c => <Link className="search-category" key={c.slug} to={'/catalog?category=' + c.slug} onClick={() => finish(c.name)}>
            <Icon name="products" />{c.name}
          </Link>)}
        </>}
        {!products ? <p role="status">{failed ? 'Предложенията не се заредиха. Натисни Enter за търсене в каталога.' : 'Търсене…'}</p>
          : matches.length ? <>
            <div className="search-heading" role="status">{approximate ? 'Близки съвпадения' : 'Продукти'} ({matches.length})</div>
            {matches.slice(0, 5).map(p => {
              const photo = p.product_images[0]
              return <Link key={p.id} className="search-product" to={'/product/' + p.slug} onClick={() => finish(term)}>
                {photo ? <img src={photo.url} alt="" /> : <Icon name="image" />}
                <span>{p.name}<small>{p.categories?.name}</small></span>
                <b>{money(p.price)}</b>
              </Link>
            })}
            <Link className="search-more" to={catalogUrl(term)} onClick={() => finish(term)}>Виж всички резултати ({matches.length})</Link>
          </> : !suggestions.length && <p role="status">Няма съвпадения. Опитай с друга дума или модел.</p>}
      </>}
    </div>}
  </form>
}
