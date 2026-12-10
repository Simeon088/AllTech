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

function Section({ title, to, load }: { title: string; to: string; load: () => PromiseLike<Result> }) {
  const [items, setItems] = useState<ProductCardData[] | null>(null)
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => {
    load().then(({ data, error }) => {
      if (error) setErr(error.message)
      else setItems(data ?? [])
    })
  }, [load])

  return (
    <>
      <div className="sh">
        <h3>{title}</h3>
        <Link className="more" to={to}>Виж всички</Link>
      </div>
      {err && <p className="err">Грешка: {err}</p>}
      {items && items.length === 0 && <p className="empty">Няма продукти.</p>}
      <div className="product-grid">{items?.map((p) => <ProductCard key={p.id} p={p} />)}</div>
    </>
  )
}

export default function Home() {
  const categories = [
    ['Видео карти', 'video-karti', 'gpu'], ['Процесори', 'procesori', 'cpu'],
    ['Монитори', 'monitori', 'mon'], ['SSD дискове', 'ssd-diskove', 'ssd'],
    ['Клавиатури', 'klaviaturi', 'kb'], ['Мишки', 'mishki', 'ms'],
  ]
  return (
    <main className="wrap storefront">
      <div className="shop-window">
        <nav className="shop-departments" aria-label="Категории продукти">
          <h2>Категории</h2>
          {categories.map(([label, slug, icon]) => <Link key={slug} to={'/catalog?category=' + slug}>
            <img src={'/storefront/' + icon + '.svg'} alt="" width="23" height="23"/>{label}<span aria-hidden="true">›</span>
          </Link>)}
        </nav>
        <section className="shop-hero">
          <img className="hero-hardware" src="/storefront/gaming-pc.jpg" alt="" width="390" height="316"/>
          <div className="hero-copy">
            <h1>Технологии на<br/><em>следващо ниво.</em></h1>
            <p>Открий компонентите за следващия си компютър.</p>
            <Link to="/catalog" className="btn">Разгледай каталога <span aria-hidden="true">→</span></Link>
          </div>
        </section>
        <div className="shop-features">
          <Link className="feature-audio" to="/catalog?category=slushalki">
            <img src="/storefront/headphones.jpg" alt=""/>
            <div><h2>Геймърски<br/>слушалки</h2><span>Разгледай →</span></div>
          </Link>
          <Link className="feature-storage" to="/catalog?category=ssd-diskove">
            <img src="/storefront/ssd.jpg" alt=""/>
            <div><h2>SSD дискове</h2><span>Разгледай →</span></div>
          </Link>
        </div>
      </div>
      <Section title="Най-популярни продукти" to="/catalog" load={loadPopular} />
      <Section title="Промоционални предложения" to="/catalog?promo=1" load={loadPromo} />
      <Section title="Нови продукти" to="/catalog" load={loadNew} />
    </main>
  )
}
