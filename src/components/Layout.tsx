import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, Outlet, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useFavorites } from '../context/FavoritesContext'
import { money } from '../lib/format'

type Category = { id: number; parent_id: number | null; name: string; slug: string }
type Suggestion = { id: number; slug: string; name: string; price: number }

const NAV_LINKS: [string, string][] = [
  ['Компютри', 'kompyutri'],
  ['Лаптопи', 'laptopi'],
  ['Монитори', 'monitori'],
  ['Видео карти', 'video-karti'],
  ['Клавиатури', 'klaviaturi'],
  ['Мишки', 'mishki'],
  ['Слушалки', 'slushalki'],
]

export default function Layout() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { count: cartCount } = useCart()
  const { count: favCount } = useFavorites()

  const [q, setQ] = useState('')
  const [sugs, setSugs] = useState<Suggestion[]>([])
  const [showSug, setShowSug] = useState(false)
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

  // предложения при писане
  useEffect(() => {
    const term = q.trim()
    if (term.length < 2) return
    const t = window.setTimeout(() => {
      supabase
        .from('products')
        .select('id, slug, name, price')
        .eq('is_active', true)
        .ilike('name', `%${term}%`)
        .limit(5)
        .then(({ data }) => setSugs((data ?? []) as Suggestion[]))
    }, 250)
    return () => window.clearTimeout(t)
  }, [q])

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

  const visibleSugs = q.trim().length >= 2 ? sugs : []

  function onSearch(e: FormEvent) {
    e.preventDefault()
    setShowSug(false)
    navigate(`/catalog?q=${encodeURIComponent(q.trim())}`)
  }

  return (
    <div className="site-layout">
      <div className="wrap hd">
        <Link className="logo" to="/" aria-label="AllTech – начало">
          <img src="/alltech-logo.svg" alt="" width={254} height={90} />
        </Link>

        <form className="sb" onSubmit={onSearch} role="search">
          <input
            type="search"
            placeholder="Търсете продукти, аксесоари и още..."
            autoComplete="off"
            aria-label="Търсене"
            value={q}
            onChange={(e) => { setQ(e.target.value); setShowSug(true) }}
            onFocus={() => setShowSug(true)}
            onBlur={() => setTimeout(() => setShowSug(false), 150)}
          />
          <button aria-label="Търси">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                 strokeWidth="2.4" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" />
            </svg>
          </button>
          <div className={`sug${showSug && visibleSugs.length ? ' on' : ''}`}>
            {visibleSugs.map((s) => (
              <Link key={s.id} to={`/product/${s.slug}`}>
                <span>{s.name}</span><b>{money(s.price)}</b>
              </Link>
            ))}
          </div>
        </form>

        <div className="phone">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0a66d8" strokeWidth="2">
            <path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" />
          </svg>
          0899226342
        </div>

        <Link className="ib opt" to="/favorites" aria-label="Любими">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 21s-8-5.5-8-11a4.5 4.5 0 018-2.5A4.5 4.5 0 0120 10c0 5.5-8 11-8 11z" />
          </svg>
          {user && <em className="bd" style={{ fontStyle: 'normal' }}>{favCount}</em>}
        </Link>

        <Link className="ib" to={user ? '/profile' : '/login'} aria-label="Профил">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="8" r="4" /><path d="M4 21c1-5 15-5 16 0" />
          </svg>
        </Link>

        <Link className="ib" to="/cart" aria-label="Количка">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 4h3l2.5 12h10l2-8H7" /><circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" />
          </svg>
          <em className="bd r" style={{ fontStyle: 'normal' }}>{cartCount}</em>
        </Link>
      </div>

      <header className="nav" ref={navRef}>
        <div className="wrap nv">
          <button className="cats" aria-expanded={panelOpen} aria-controls="catpanel"
                  onClick={() => setPanelOpen((o) => !o)}>
            Всички категории
            <svg viewBox="0 0 16 16" fill="currentColor"><path d="M3 6l5 5 5-5z" /></svg>
          </button>
          <Link className="pill" to="/catalog?promo=1">
            <svg viewBox="0 0 24 24" fill="#fff">
              <path d="M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-4 3-6 1 1 1 2 2 2 1-2 1-5 1-8z" />
            </svg>
            Промоции
          </Link>
          {NAV_LINKS.map(([label, slug]) => (
            <Link key={slug} to={`/catalog?category=${slug}`}>{label}</Link>
          ))}
        </div>

        <div className={`cp2${panelOpen ? ' on' : ''}`} id="catpanel" onClick={() => setPanelOpen(false)}>
          <div className="cpg">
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
      </header>

      <div className="site-content"><Outlet /></div>

      <footer>
        <div className="wrap">
          <div className="fg">
            <div>
              <Link className="logo" to="/" aria-label="AllTech – начало">
                <img src="/alltech-logo.svg" alt="" width={254} height={90} />
              </Link>
              <p style={{ fontSize: 14, maxWidth: '34ch', opacity: 0.85 }}>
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
