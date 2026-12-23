import { searchMatches, SEARCH_COLUMNS, type SearchFields } from '../lib/search'
import { categoryFields, filterCatalog, type IndexRow } from '../lib/catalogFilters'
import Skeleton from '../components/Skeleton'
import './Catalog.css'
import Icon from '../components/Icon'
import { useEffect, useRef, useMemo, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import ProductCard, { PRODUCT_CARD_SELECT, type ProductCardData } from '../components/ProductCard'

type Category = { id: number; parent_id: number | null; name: string; slug: string }
type Brand = { id: number; name: string }

const PAGE = 12

const SORTS: Record<string, { label: string; col: string; asc: boolean }> = {
  popular: { label: 'Популярност', col: 'sold_count', asc: false },
  price_asc: { label: 'Цена – възходящо', col: 'price', asc: true },
  price_desc: { label: 'Цена – низходящо', col: 'price', asc: false },
  rating: { label: 'Рейтинг', col: 'avg_rating', asc: false },
  new: { label: 'Новост', col: 'created_at', asc: false },
  name: { label: 'Име', col: 'name', asc: true },
}

type Filters = {
  q: string
  category: string
  promo: boolean
  brands: number[]
  min: string
  max: string
  stock: boolean
  rating: number
  sort: string
  page: number
}

function parseFilters(p: URLSearchParams): Filters {
  return {
    q: p.get('q') ?? '',
    category: p.get('category') ?? '',
    promo: p.get('promo') === '1',
    brands: p.getAll('brand').map(Number).filter(Number.isFinite),
    min: p.get('min') ?? '',
    max: p.get('max') ?? '',
    stock: p.get('stock') === '1',
    rating: Number(p.get('rating') ?? 0) || 0,
    sort: p.get('sort') ?? 'popular',
    page: Math.max(1, Number(p.get('page') ?? 1) || 1),
  }
}


export default function Catalog() {
  const [attempt, setAttempt] = useState(0)
  return <CatalogView key={attempt} retry={() => setAttempt(n => n + 1)} />
}

function CategoryFilter({ cats, value, choose }: {
  cats: Category[]
  value: string
  choose: (slug: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const trigger = useRef<HTMLButtonElement>(null)
  const term = search.trim().toLowerCase()
  const options = cats.filter(c => c.parent_id === null).flatMap(parent => {
    const children = cats.filter(c => c.parent_id === parent.id)
    if (parent.name.toLowerCase().includes(term)) return [parent, ...children]
    return children.filter(c => c.name.toLowerCase().includes(term))
  })

  function close() {
    setOpen(false)
    setSearch('')
    trigger.current?.focus({ preventScroll: true })
  }

  return <div className="category-filter"
    onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) { setOpen(false); setSearch('') } }}
    onKeyDown={e => {
      if (open && e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        close()
      }
    }}>
    <button className="category-trigger" ref={trigger} aria-expanded={open} aria-controls="category-options"
      aria-labelledby="category-title category-current" onClick={() => open ? close() : setOpen(true)}>
      <span id="category-current">{cats.find(c => c.slug === value)?.name ?? 'Всички категории'}</span>
      <Icon name="next" />
    </button>
    <div id="category-options" hidden={!open}>
      {open && <>
        <input className="fi" type="search" placeholder="Търси категория" aria-label="Търси категория"
          value={search} onChange={e => setSearch(e.target.value)} />
        <div className="category-list" role="group" aria-labelledby="category-title">
          {[...(!term ? [{ slug: '', name: 'Всички категории', parent_id: null }] : []), ...options].map(c =>
            <button key={c.slug} aria-pressed={value === c.slug} className={c.parent_id !== null && !term ? 'subcategory' : ''}
              onClick={() => { close(); choose(c.slug) }}>
              {c.name}{value === c.slug && <Icon name="check" />}
            </button>
          )}
          {term && !options.length && <p role="status">Няма такава категория.</p>}
        </div>
      </>}
    </div>
  </div>
}

function CatalogView({ retry }: { retry: () => void }) {
  const drawer = useRef<HTMLDialogElement>(null)
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 760px)').matches)
  useEffect(() => {
    const media = window.matchMedia('(max-width: 760px)')
    const updateLayout = () => setMobile(media.matches)
    media.addEventListener('change', updateLayout)
    return () => media.removeEventListener('change', updateLayout)
  }, [])
  const [params, setParams] = useSearchParams()
  const f = useMemo(() => parseFilters(params), [params])

  const [cats, setCats] = useState<Category[] | null>(null)
  const [categoryError, setCategoryError] = useState(false)
  const [brands, setBrands] = useState<Brand[]>([])
  const [index, setIndex] = useState<{ key: string; rows: IndexRow[]; failed: boolean; approximate?: boolean }>()
  const [result, setResult] = useState<{ key: string; items: ProductCardData[]; failed: boolean }>()

  useEffect(() => {
    supabase.from('categories').select('id, parent_id, name, slug')
      .eq('is_active', true).order('sort_order')
      .then(({ data, error }) => {
        setCategoryError(Boolean(error))
        if (!error) setCats(data ?? [])
      })
    supabase.from('brands').select('id, name').order('name')
      .then(({ data }) => setBrands((data ?? []) as Brand[]))
  }, [])

  const currentCat = cats?.find((c) => c.slug === f.category)

  // ID на категорията + подкатегориите ѝ
  const catIds = useMemo(() => {
    if (!f.category) return null
    if (!cats) return null
    const c = cats.find((x) => x.slug === f.category)
    if (!c) return []
    return [c.id, ...cats.filter((x) => x.parent_id === c.id).map((x) => x.id)]
  }, [cats, f.category])

  const indexKey = JSON.stringify([f.category, catIds, f.q, f.sort])
  useEffect(() => {
    if (f.category && !catIds) return
    const controller = new AbortController()
    const { signal } = controller
    // Keep the index small. Only fetch images and full cards for the visible page.
    async function loadIndex() {
      const rows: (IndexRow & Partial<SearchFields>)[] = []
      const term = f.q.trim()
      const columns = 'id,brand_id,price,old_price,stock,avg_rating' + (term ? ',' + SEARCH_COLUMNS : '')
      const withSpecs = categoryFields(f.category).length > 0
      const sort = SORTS[f.sort] ?? SORTS.popular
      while (!signal.aborted && catIds?.length !== 0) {
        let query = supabase.from('products')
          .select(withSpecs ? columns + ',product_specs(name,value)' : columns)
          .eq('is_active', true)
        if (catIds) query = query.in('category_id', catIds)
        const { data, error } = await query.order(sort.col, { ascending: sort.asc })
          .order('id').range(rows.length, rows.length + 249).abortSignal(signal).returns<typeof rows>()
        if (signal.aborted) return
        if (error) {
          setIndex({ key: indexKey, rows: [], failed: true })
          return
        }
        rows.push(...data)
        if (data.length < 250) break
      }
      if (signal.aborted) return
      const found = term
        ? searchMatches(rows.filter((row): row is IndexRow & SearchFields => !!row.name), term)
        : { matches: rows, approximate: false }
      setIndex({ key: indexKey, rows: found.matches, failed: false, approximate: found.approximate })
    }
    void loadIndex()
    return () => controller.abort()
  }, [catIds, f.category, f.q, f.sort, indexKey])

  const current = index?.key === indexKey ? index : null
  const facets = useMemo(() => filterCatalog(current?.rows ?? [], params), [current, params])
  const pageKey = facets.ids.slice((f.page - 1) * PAGE, f.page * PAGE).join(',')
  useEffect(() => {
    if (!pageKey) return
    const controller = new AbortController()
    const ids = pageKey.split(',').map(Number)
    supabase.from('products').select(PRODUCT_CARD_SELECT).eq('is_active', true).in('id', ids)
      .abortSignal(controller.signal).returns<ProductCardData[]>()
      .then(({ data, error }) => {
        if (controller.signal.aborted) return
        const byId = new Map(data?.map(p => [p.id, p]))
        const items = ids.flatMap(id => byId.get(id) ?? [])
        setResult({ key: pageKey, items, failed: Boolean(error) })
      })
    return () => controller.abort()
  }, [pageKey])

  // промяна на филтри; връща на страница 1, освен ако не сменяме страницата
  function update(changes: Record<string, string | string[] | null>) {
    const next = new URLSearchParams(params)
    if ('category' in changes) {
      for (const key of [...next.keys()]) if (key.startsWith('spec.')) next.delete(key)
    }
    for (const [k, v] of Object.entries(changes)) {
      next.delete(k)
      if (Array.isArray(v)) v.forEach((x) => next.append(k, x))
      else if (v !== null && v !== '') next.set(k, v)
    }
    if (!('page' in changes)) next.delete('page')
    setParams(next)
  }

  function toggle(key: string, value: string) {
    const values = new Set(params.getAll(key))
    if (values.has(value)) values.delete(value)
    else values.add(value)
    update({ [key]: [...values] })
  }

  function applyPrice(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    update({ min: String(fd.get('min') ?? ''), max: String(fd.get('max') ?? '') })
  }

  function clearFilters() {
    setParams(f.q ? new URLSearchParams({ q: f.q }) : new URLSearchParams())
  }

  const cards = result?.key === pageKey ? result : null
  const items = !current ? null : !pageKey ? [] : cards?.items ?? null
  const total = facets.ids.length
  const err = current?.failed || cards?.failed || (categoryError && f.category)
  const activeSpecs = facets.groups.flatMap(group => [...group.selected].map(value => ({
    key: group.key, title: group.title, value,
  })))
  const pages = Math.max(1, Math.ceil(total / PAGE))
  const empty = !err && items?.length === 0
  const onlyPromo = !activeSpecs.length && f.promo && !f.q && !f.category && !f.brands.length && !f.min && !f.max && !f.stock && !f.rating
  const title = f.q
    ? `Резултати за „${f.q}“`
    : f.promo
      ? 'Промоции'
      : currentCat?.name ?? (f.sort === 'new' ? 'Нови продукти' : 'Всички продукти')

  const filters = (
    <aside className="flt">
      <h5 id="category-title">Категория</h5>
      {categoryError && <p role="alert">Категориите не се заредиха. <button onClick={retry}>Опитай отново</button></p>}
      {!categoryError && <CategoryFilter cats={cats ?? []} value={f.category} choose={category => update({ category })} />}

      <h5>Производител</h5>
      <div className="brand-options">
        {brands.filter(b => facets.brands.has(String(b.id)) || f.brands.includes(b.id)).map(b => {
          const checked = f.brands.includes(b.id)
          const count = facets.count('brand', String(b.id))
          return <label key={b.id}>
            <input type="checkbox" checked={checked} disabled={!checked && !count} onChange={() => toggle('brand', String(b.id))} />
            {b.name}<span className="option-count">{count}</span>
          </label>
        })}
        {current && !facets.brands.size && !f.brands.length && <span className="muted">Няма марки</span>}
      </div>

      <h5>Цена (€)</h5>
      <form onSubmit={applyPrice} key={`${f.min}-${f.max}`}
            style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        <input className="fi" aria-label="Минимална цена" name="min" type="number" min="0" step="0.01" placeholder="от" defaultValue={f.min} />
        <input className="fi" aria-label="Максимална цена" name="max" type="number" min="0" step="0.01" placeholder="до" defaultValue={f.max} />
        <button className="btn2">ОК</button>
      </form>

      {facets.groups.map(group => (
        <details className="spec-filter" key={group.key} open>
          <summary>{group.title}<Icon name="next" /></summary>
          <div className="brand-options" role="group" aria-label={group.title}>
            {group.options.map(value => {
              const checked = group.selected.has(value)
              const count = facets.count(group.key, value)
              return <label key={value}>
                <input type="checkbox" checked={checked} disabled={!checked && !count} onChange={() => toggle(group.key, value)} />
                <span>{value}</span><span className="option-count">{count}</span>
              </label>
            })}
          </div>
        </details>
      ))}

      <h5>Рейтинг</h5>
      <select aria-label="Рейтинг" value={f.rating} onChange={(e) => update({ rating: e.target.value === '0' ? null : e.target.value })}>
        <option value="0">Всички ({facets.count('rating', '0')})</option>
        <option value="4">4+ звезди ({facets.count('rating', '4')})</option>
        <option value="3">3+ звезди ({facets.count('rating', '3')})</option>
      </select>

      <h5>Други</h5>
      <label>
        <input type="checkbox" checked={f.stock} onChange={(e) => update({ stock: e.target.checked ? '1' : null })} />
        Само налични <span className="option-count">{facets.count('stock')}</span>
      </label>
      <label>
        <input type="checkbox" checked={f.promo} onChange={(e) => update({ promo: e.target.checked ? '1' : null })} />
        Само промоции <span className="option-count">{facets.count('promo')}</span>
      </label>

      <button className="btn2" style={{ marginTop: 14, width: '100%' }} onClick={clearFilters}>
        Изчисти филтрите
      </button>
    </aside>
  )

  return (
    <main className="wrap">
      <div className="crumb">
        <Link to="/">Начало</Link> / <Link to="/catalog">Каталог</Link>
        {currentCat && <> / {currentCat.name}</>}
      </div>
      <h2 style={{ margin: '0 0 6px' }}>{title}</h2>

      {current?.approximate && <p className="muted" role="status">Няма точно съвпадение. Показваме близки резултати.</p>}

      <div className="layout">
        {mobile ? <dialog className="filter-drawer" ref={drawer} aria-label="Филтри">
          <div className="bar"><strong>Филтри</strong>
            <button aria-label="Затвори" onClick={() => drawer.current?.close()}><Icon name="close" /></button>
          </div>
          {filters}
          <button className="btn w show-matches" onClick={() => drawer.current?.close()}>Виж резултатите ({total})</button>
        </dialog> : filters}

        <section>
          {(!empty || mobile) && <div className="bar">
            {mobile && <button className="btn2" onClick={() => drawer.current?.showModal()}><Icon name="filter" />Филтри</button>}
            {!empty && <>
            <span>{items && !err && `Намерени: ${total} ${total === 1 ? 'продукт' : 'продукта'}`}</span>
            <select value={f.sort} onChange={(e) => update({ sort: e.target.value })} aria-label="Сортиране">
              {Object.entries(SORTS).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
            </>}
          </div>}

          {activeSpecs.length > 0 && <div className="spec-selection">
            {activeSpecs.map(({ key, title, value }) =>
              <button key={key + value} onClick={() => toggle(key, value)} aria-label={`Премахни ${title}: ${value}`}>
                {title} · {value}<Icon name="close" />
              </button>)}
          </div>}
          {(current?.failed || cards?.failed) && <p className="err" role="alert">Продуктите не се заредиха. <button onClick={retry}>Опитай отново</button></p>}
          {items === null && !err && <Skeleton />}
          {empty && <div className="box catalog-empty" role="status">
            <Icon name={onlyPromo ? 'products' : 'search'} />
            <h3>{total ? 'Тази страница е празна' : onlyPromo ? 'В момента няма активни промоции' : 'Няма продукти по тези критерии'}</h3>
            {total ? <button className="btn" onClick={() => update({ page: null })}>Към първата страница</button>
              : onlyPromo || f.q ? <Link className="btn" to="/catalog">Разгледай всички продукти</Link>
              : <button className="btn" onClick={() => setParams(f.promo ? { promo: '1' } : {})}>Изчисти филтрите</button>}
          </div>}

          <div className="product-grid">{items?.map((p) => <ProductCard key={p.id} p={p} />)}</div>

          {pages > 1 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', alignItems: 'center', margin: '22px 0' }}>
              <button className="btn2" disabled={f.page <= 1}
                      onClick={() => update({ page: String(f.page - 1) })}>Назад</button>
              <span>Страница {f.page} от {pages}</span>
              <button className="btn2" disabled={f.page >= pages}
                      onClick={() => update({ page: String(f.page + 1) })}>Напред</button>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
