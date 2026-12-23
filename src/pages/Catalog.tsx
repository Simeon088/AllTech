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

const num = (s: string) => (s !== '' && Number.isFinite(Number(s)) ? Number(s) : null)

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
  const [result, setResult] = useState<{ filters: Filters; items: ProductCardData[]; total: number; failed: boolean } | null>(null)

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

  useEffect(() => {
    if (f.category && !catIds) return
    if (catIds?.length === 0) return
    let cancelled = false

    let query = supabase
      .from('products')
      .select(PRODUCT_CARD_SELECT, { count: 'exact' })
      .eq('is_active', true)

    const term = f.q.trim().replace(/[%,()]/g, ' ')
    if (term) query = query.or(`name.ilike.%${term}%,model.ilike.%${term}%,sku.ilike.%${term}%`)
    if (catIds) query = query.in('category_id', catIds)
    if (f.promo) query = query.not('old_price', 'is', null)
    if (f.brands.length) query = query.in('brand_id', f.brands)
    const min = num(f.min)
    const max = num(f.max)
    if (min !== null) query = query.gte('price', min)
    if (max !== null) query = query.lte('price', max)
    if (f.stock) query = query.gt('stock', 0)
    if (f.rating) query = query.gte('avg_rating', f.rating)

    const s = SORTS[f.sort] ?? SORTS.popular
    query
      .order(s.col, { ascending: s.asc })
      .order('id')
      .range((f.page - 1) * PAGE, f.page * PAGE - 1)
      .returns<ProductCardData[]>()
      .then(({ data, error, count }) => {
        if (cancelled) return
        setResult({ filters: f, items: data ?? [], total: count ?? 0, failed: Boolean(error) })
      })

    return () => {
      cancelled = true
    }
  }, [f, catIds])

  // промяна на филтри; връща на страница 1, освен ако не сменяме страницата
  function update(changes: Record<string, string | string[] | null>) {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(changes)) {
      next.delete(k)
      if (Array.isArray(v)) v.forEach((x) => next.append(k, x))
      else if (v !== null && v !== '') next.set(k, v)
    }
    if (!('page' in changes)) next.delete('page')
    setParams(next)
  }

  function toggleBrand(id: number) {
    const set = new Set(f.brands)
    if (set.has(id)) set.delete(id)
    else set.add(id)
    update({ brand: [...set].map(String) })
  }

  function applyPrice(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    update({ min: String(fd.get('min') ?? ''), max: String(fd.get('max') ?? '') })
  }

  function clearFilters() {
    setParams(f.q ? new URLSearchParams({ q: f.q }) : new URLSearchParams())
  }

  const current = result?.filters === f ? result : null
  const items = catIds?.length === 0 ? [] : current?.items ?? null
  const total = current?.total ?? 0
  const err = current?.failed || (categoryError && f.category)
  const pages = Math.max(1, Math.ceil(total / PAGE))
  const empty = !err && items?.length === 0
  const onlyPromo = f.promo && !f.q && !f.category && !f.brands.length && !f.min && !f.max && !f.stock && !f.rating
  const title = f.q
    ? `Резултати за „${f.q}“`
    : f.promo
      ? 'Промоции'
      : currentCat?.name ?? 'Всички продукти'

  const filters = (
    <aside className="flt">
      <h5 id="category-title">Категория</h5>
      {categoryError && <p role="alert">Категориите не се заредиха. <button onClick={retry}>Опитай отново</button></p>}
      {!categoryError && <CategoryFilter cats={cats ?? []} value={f.category} choose={category => update({ category })} />}

      <h5>Производител</h5>
      <div className="brand-options">
      {brands.map((b) => (
        <label key={b.id}>
          <input type="checkbox" checked={f.brands.includes(b.id)} onChange={() => toggleBrand(b.id)} />
          {b.name}
        </label>
      ))}
      </div>

      <h5>Цена (€)</h5>
      <form onSubmit={applyPrice} key={`${f.min}-${f.max}`}
            style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        <input className="fi" aria-label="Минимална цена" name="min" type="number" min="0" placeholder="от" defaultValue={f.min} />
        <input className="fi" aria-label="Максимална цена" name="max" type="number" min="0" placeholder="до" defaultValue={f.max} />
        <button className="btn2">ОК</button>
      </form>

      <h5>Рейтинг</h5>
      <select aria-label="Рейтинг" value={f.rating} onChange={(e) => update({ rating: e.target.value === '0' ? null : e.target.value })}>
        <option value="0">Всички</option>
        <option value="4">4 звезди и нагоре</option>
        <option value="3">3 звезди и нагоре</option>
      </select>

      <h5>Други</h5>
      <label>
        <input type="checkbox" checked={f.stock} onChange={(e) => update({ stock: e.target.checked ? '1' : null })} />
        Само налични
      </label>
      <label>
        <input type="checkbox" checked={f.promo} onChange={(e) => update({ promo: e.target.checked ? '1' : null })} />
        Само промоции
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

      <div className="layout">
        {mobile ? <dialog className="filter-drawer" ref={drawer} aria-label="Филтри">
          <div className="bar"><strong>Филтри</strong>
            <button aria-label="Затвори" onClick={() => drawer.current?.close()}><Icon name="close" /></button>
          </div>
          {filters}
          <button className="btn w" onClick={() => drawer.current?.close()}>Виж резултатите</button>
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

          {current?.failed && <p className="err" role="alert">Продуктите не се заредиха. <button onClick={retry}>Опитай отново</button></p>}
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
