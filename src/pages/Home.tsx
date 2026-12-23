import { shortSpecs } from '../lib/shortSpecs'
import Skeleton from '../components/Skeleton'
import { recent } from '../lib/recent'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import Icon from '../components/Icon'
import { money } from '../lib/format'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import ProductCard, { PRODUCT_CARD_SELECT, type ProductCardData } from '../components/ProductCard'

type Result = { data: ProductCardData[] | null; error: { message: string } | null }

const base = () => supabase.from('products').select(PRODUCT_CARD_SELECT).eq('is_active', true)

const loadPopular = () =>
  base().order('sold_count', { ascending: false }).limit(6).returns<ProductCardData[]>()
const loadPromo = () =>
  base().not('old_price', 'is', null).order('sold_count', { ascending: false }).limit(4).returns<ProductCardData[]>()
const loadNew = () =>
  base().order('created_at', { ascending: false }).limit(4).returns<ProductCardData[]>()

function Shelf({ title, items, to }: { title: string; items: ProductCardData[]; to?: string }) {
  if (!items.length) return null
  return <section className="shelf">
    <div className="sh"><h2>{title}</h2>{to && <Link className="more" to={to}>Виж всички</Link>}</div>
    <div className="product-grid">
      {items.map((p, index) => <ProductCard key={p.id} p={p} bestSeller={to === '/catalog' && index < 3 && (p.sold_count ?? 0) >= 5} />)}
    </div>
  </section>
}

function Section({ title, to, load }: { title: string; to: string; load: () => PromiseLike<Result> }) {
  const [items, setItems] = useState<ProductCardData[] | null>(null)
  const [err, setErr] = useState(false)
  useEffect(() => {
    load().then(({ data, error }) => {
      if (error) setErr(true)
      else setItems(data ?? [])
    })
  }, [load])
  if (err) return <p className="err" role="alert">{title} — грешка при зареждане.</p>
  if (!items) return <div className="shelf"><Skeleton /></div>
  return <Shelf title={title} to={to} items={items.filter(p => load !== loadPromo || (p.old_price ?? 0) > p.price)} />
}


type Item = ProductCardData & { brand_id: number; categories: { name: string; slug: string } | null }
const photo = (p: Item) => (p.product_images.find(i => i.is_main) ?? p.product_images[0])?.url
const logos = new Set(['asus','corsair','dell','hp','lenovo','logitech','msi','razer','steelseries'])

function Highlights({ products }: { products: Item[] }) {
  const [slide, setSlide] = useState(0)
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [hover, setHover] = useState(false)
  const [week] = useState(() => Math.floor((Date.now() - 4 * 86400000) / 604800000))
  const available = products.filter(p => p.stock > 0 && photo(p))
  const categories = available.filter((p, i) => p.categories && available.findIndex(x => x.categories?.slug === p.categories?.slug) === i)
  const priority = (p: Item) => {
    if ((p.old_price ?? 0) > p.price) return 4
    if (p.slug === 'lenovo-loq-17-gen-10') return 3
    if (p.categories?.slug === 'geymarski-kompyutri') return 2
    if (p.slug === 'aoc-c24g42e' || p.categories?.slug === 'klaviaturi') return 1
    return 0
  }
  const ranked = [...available].sort((a,b) => priority(b) - priority(a))
  const slides = ranked.filter((p, i) => ranked.findIndex(x => x.categories?.slug === p.categories?.slug) === i).slice(0, 4)
  const others = available.filter(p => !slides.includes(p))
  const pick = others.length ? others[week % others.length] : undefined
  const current = slides[slide]
  useEffect(() => {
    if (paused || hover || slides.length < 2) return
    const id = setInterval(() => setSlide(i => (i + 1) % slides.length), 7000)
    return () => clearInterval(id)
  }, [paused, hover, slides.length])
  if (!current) return null
  const saving = (current.old_price ?? 0) - current.price
  return <>
    <div className="spotlights">
      <section className="spotlight" onPointerEnter={e => setHover(e.pointerType === "mouse")} onPointerLeave={() => setHover(false)}
        onFocus={e => { if (e.target.matches(':focus-visible') && e.target.tagName === 'A') setPaused(true) }} aria-label="Избрани продукти">
        <Link key={current.id} className="slide" to={'/product/' + current.slug}>
          <div>
            <b>{current.categories?.name}</b>
            <h1>{current.name}</h1>
            <p className="hero-specs">{shortSpecs(current.product_specs).join(' · ')}</p>
            <strong>{money(current.price)}</strong>
            {saving > 0 && <small>{current.sku.startsWith('AT-RRP-') ? `${money(saving)} под ПЦД` : `Спестяваш ${money(saving)}`}</small>}
            <span className="btn">Виж продукта</span>
          </div>
          <img alt="" src={photo(current)} />
        </Link>
        {slides.length > 1 && <div className="slide-controls">
          <button aria-label="Предишен продукт" onClick={() => setSlide((slide + slides.length - 1) % slides.length)}><Icon name="previous"/></button>
          <span>{slide + 1} / {slides.length}</span>
          <button aria-label="Следващ продукт" onClick={() => setSlide((slide + 1) % slides.length)}><Icon name="next"/></button>
          <button aria-label={paused ? 'Пусни слайдовете' : 'Пауза'} onClick={() => setPaused(!paused)}><Icon name={paused ? 'play' : 'pause'}/></button>
        </div>}
      </section>
      {pick && <Link className="weekly" to={'/product/' + pick.slug}>
        <b>Продукт на седмицата</b><img alt="" src={photo(pick)} />
        <span>{pick.name}</span><strong>{money(pick.price)}</strong>
      </Link>}
    </div>
    <nav className="category-strip" aria-label="Категории с налични продукти">
      {categories.map(p => <Link key={p.id} to={'/catalog?category=' + p.categories?.slug}>
        <img alt="" src={photo(p)} />{p.categories?.name}
      </Link>)}
    </nav>
  </>
}

function Brands({ products }: { products: Item[] }) {
  const brands = new Map(products.filter(p => p.brands).map(p => [p.brand_id, p.brands!.name]))
  if (!brands.size) return null
  return <nav className="brand-strip" aria-label="Марки">
    {[...brands].map(([id, name]) => <Link key={id} to={'/catalog?brand=' + id}>
      {logos.has(name.toLowerCase()) ? <img src={'/brands/' + name.toLowerCase() + '.svg'} alt={name} /> : name}
    </Link>)}
  </nav>
}

function Personal({ products, uid }: { products: Item[]; uid?: string }) {
  const { items } = useCart()
  const [history] = useState(() => recent(uid))
  const [pairs, setPairs] = useState<number[]>([])
  useEffect(() => {
    if (!uid) return
    const controller = new AbortController()
    supabase.from('orders').select('order_items(product_id)').eq('user_id', uid)
      .in('status', ['delivered', 'completed']).limit(100).abortSignal(controller.signal)
      .then(({ data }) => {
        if (!data || controller.signal.aborted) return
        const counts = new Map<string, number>()
        for (const order of data) {
          const ids = [...new Set(order.order_items.map(i => i.product_id))].sort()
          ids.forEach((a, i) => ids.slice(i + 1).forEach(b => {
            const key = a + ',' + b
            counts.set(key, (counts.get(key) ?? 0) + 1)
          }))
        }
        const best = [...counts].sort((a,b) => b[1] - a[1])[0]
        if (best && best[1] >= 2) setPairs(best[0].split(',').map(Number))
      })
    return () => controller.abort()
  }, [uid])
  const viewed = history.flatMap(id => products.filter(p => p.id === id))
  const interests = new Set(products.filter(p => items[p.id] || history.includes(p.id)).map(p => p.categories?.slug).filter(Boolean))
  const suggested = products.filter(p => p.stock && !items[p.id] && !history.includes(p.id) && interests.has(p.categories?.slug))
  const together = products.filter(p => pairs.includes(p.id))
  return <>
    <Shelf title="Препоръчани за теб" items={suggested.slice(0, 4)} />
    {together.length === 2 && <Shelf title="Често купувани заедно в твоите поръчки" items={together} />}
    <Shelf title="Последно разгледани" items={viewed.slice(0, 4)} />
  </>
}

export default function Home() {
  const { user, loading } = useAuth()
  const [products, setProducts] = useState<Item[] | null>(null)
  useEffect(() => {
    const controller = new AbortController()
    supabase.from('products').select(PRODUCT_CARD_SELECT + ', brand_id')
      .eq('is_active', true).order('id').limit(60).abortSignal(controller.signal).returns<Item[]>()
      .then(({ data }) => { if (!controller.signal.aborted) setProducts(data ?? []) })
    return () => controller.abort()
  }, [])
  return <main className="wrap storefront">
    {products ? <Highlights products={products} /> : <div className="loading-hero" aria-label="Зареждане на предложения" />}
    <Section title="Най-популярни продукти" to="/catalog" load={loadPopular} />
    {products && <Brands products={products} />}
    <Section title="Промоционални предложения" to="/catalog?promo=1" load={loadPromo} />
    {products && !loading && <Personal key={user?.id ?? 'guest'} uid={user?.id} products={products} />}
    <Section title="Нови продукти" to="/catalog?sort=new" load={loadNew} />
  </main>
}
