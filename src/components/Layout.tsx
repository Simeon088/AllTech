import SearchBar from './SearchBar'
import StoreNavigation, { type Category } from './StoreNavigation'
import { useCartProducts } from '../lib/useCartProducts'
import Icon from './Icon'
import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useFavorites } from '../context/FavoritesContext'
import { money } from '../lib/format'

export default function Layout() {
  const location = useLocation()
  const initial = location.pathname === '/catalog' ? new URLSearchParams(location.search).get('q') ?? '' : ''
  const { user } = useAuth()
  const { count: cartCount } = useCart()
  const [preview, setPreview] = useState(false)
  const { count: favCount } = useFavorites()

  const [cats, setCats] = useState<Category[]>([])

  // категории за менюто
  useEffect(() => {
    supabase
      .from('categories')
      .select('id, parent_id, name, slug')
      .eq('is_active', true)
      .order('sort_order')
      .then(({ data }) => setCats((data ?? []) as Category[]))
  }, [])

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

      <StoreNavigation categories={cats} />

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
