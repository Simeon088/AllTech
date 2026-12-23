import SearchBar from './SearchBar'
import { useCartProducts } from '../lib/useCartProducts'
import Icon from './Icon'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useFavorites } from '../context/FavoritesContext'
import { money } from '../lib/format'

type Category = { id: number; parent_id: number | null; name: string; slug: string }

export default function Layout() {
  const location = useLocation()
  const initial = location.pathname === '/catalog' ? new URLSearchParams(location.search).get('q') ?? '' : ''
  const { user } = useAuth()
  const { count: cartCount } = useCart()
  const [preview, setPreview] = useState(false)
  const { count: favCount } = useFavorites()

  const [cats, setCats] = useState<Category[]>([])
  const [panelOpen, setPanelOpen] = useState(false)
  const navRef = useRef<HTMLElement>(null)

  // категории за менюто
  useEffect(() => {
    supabase
      .from('categories')
      .select('id, parent_id, name, slug')
      .eq('is_active', true)
      .order('sort_order')
      .then(({ data }) => setCats((data ?? []) as Category[]))
  }, [])

  // затваряне на менюто при клик извън него или Escape
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setPanelOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPanelOpen(false)
    }
    document.addEventListener('click', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('click', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  const groups = useMemo(
    () =>
      cats
        .filter((c) => c.parent_id === null)
        .map((p) => ({ parent: p, children: cats.filter((c) => c.parent_id === p.id) })),
    [cats]
  )

  return (
    <div className="site-layout">
      <header className="masthead"><div className="wrap hd">
        <Link className="logo" to="/" aria-label="AllTech – начало">
          <img src="/alltech-logo.svg" alt="" width={254} height={90} />
        </Link>

        <SearchBar key={[user?.id, location.pathname, initial].join(':')} categories={cats} uid={user?.id} initial={initial} />

        <a className="phone" aria-label="Телефон 0899 226 342" href="tel:0899226342">
          <Icon name="phone" />
          <span>0899 226 342</span>
        </a>

        <Link className="ib opt" to="/favorites" aria-label="Любими">
          <Icon name="favorites" />
          {user && <em className="bd" style={{ fontStyle: 'normal' }}>{favCount}</em>}
        </Link>

        <Link className="ib" to={user ? '/profile' : '/login'} aria-label="Профил">
          <Icon name="user" />
        </Link>

        <div className="cart-hover"
          onMouseEnter={() => setPreview(true)} onMouseLeave={() => setPreview(false)}
          onFocus={() => setPreview(true)} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setPreview(false) }}
          onKeyDown={e => { if (e.key === 'Escape') setPreview(false) }} onClick={() => setPreview(false)}>
        <Link className="ib" to="/cart" aria-label="Количка">
          <Icon name="cart" />
          <em key={cartCount} className="bd r" style={{ fontStyle: 'normal' }}>{cartCount}</em>
        </Link>
        {preview && <CartPreview />}
        </div>
      </div></header>

      <nav className="nav" aria-label="Основна навигация" ref={navRef}>
        <div className="wrap nv">
          <button className="cats" aria-expanded={panelOpen} aria-controls="catpanel"
                  onClick={() => setPanelOpen((o) => !o)}>
            <Icon name="menu" /> <span><span className="nav-full">Всички </span>категории</span>
          </button>
          <Link className="catalog-link" to="/catalog" onClick={() => setPanelOpen(false)}>Каталог</Link>
          <Link className="promo-link" to="/catalog?promo=1" onClick={() => setPanelOpen(false)}>Промоции</Link>
          <Link className="builder-link" to="/configurator" onClick={() => setPanelOpen(false)}
            aria-current={location.pathname === '/configurator' ? 'page' : undefined}>
            <Icon name="cpu" /><span><span className="nav-full">PC </span>конфигуратор</span>
          </Link>
        </div>

        <div className={`cp2${panelOpen ? ' on' : ''}`} id="catpanel" onClick={() => setPanelOpen(false)}>
          <div className="cpg">
            <Link className="all-products" to="/catalog">Всички продукти</Link>
            {groups.map(({ parent, children }) => (
              <div key={parent.id}>
                <h4>{parent.name}</h4>
                <Link className="s" to={`/catalog?category=${parent.slug}`}>Всички в „{parent.name}“</Link>
                {children.map((c) => (
                  <Link key={c.id} className="s" to={`/catalog?category=${c.slug}`}>{c.name}</Link>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div id="cart-notice-slot" role="status" aria-atomic="true" />
      </nav>

      <div className="site-content"><Outlet /></div>

      <footer>
        <div className="wrap">
          <div className="fg">
            <div>
              <Link className="logo" to="/" aria-label="AllTech – начало">
                <img src="/alltech-logo.svg" alt="" width={254} height={90} />
              </Link>
              <p style={{ fontSize: 14, maxWidth: '34ch', color: 'var(--muted)' }}>
                Компютри, компоненти и периферия на едно място.
              </p>
            </div>
            <div><h5>Магазин</h5><Link to="/catalog">Каталог</Link><Link to="/catalog?promo=1">Промоции</Link><Link to="/favorites">Любими</Link></div>
            <div><h5>Помощ</h5><Link to="/delivery">Доставка и плащане</Link><Link to="/contacts">Контакти</Link><Link to="/faq">Често задавани въпроси</Link></div>
            <div><h5>Компания</h5><Link to="/about">За нас</Link><Link to="/terms">Условия за ползване</Link><Link to="/privacy">Политика за поверителност</Link></div>
          </div>
          <div className="cp">© 2026 AllTech. Дипломен проект.</div>
        </div>
      </footer>
    </div>
  )
}

function CartPreview() {
  const { rows, subtotal, loading, error } = useCartProducts()
  return <aside className="cart-preview" aria-label="Преглед на количката">
    <strong>Моята количка</strong>
    {loading ? <p>Зареждане…</p> : error ? <p>Грешка при зареждане.</p> : !rows.length ? <p>Количката е празна.</p> : <>
      {rows.slice(0, 3).map(({ id, quantity, product: p }) => {
        if (!p) return <p key={id}>Недостъпен продукт</p>
        const image = p.product_images.find(i => i.is_main) ?? p.product_images[0]
        return <Link key={id} to={'/product/' + p.slug}>
          {image && <img src={image.url} alt="" />}
          <span>{p.name}<br/>{quantity} × {money(p.price)}</span>
        </Link>
      })}
      {rows.length > 3 && <small>Още {rows.length - 3} продукта</small>}
      <strong>Общо {money(subtotal)}</strong>
      <Link to="/cart" className="btn">Към количката</Link>
    </>}
  </aside>
}
