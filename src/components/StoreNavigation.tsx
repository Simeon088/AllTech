import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import Icon from './Icon'

export type Category = { id: number; parent_id: number | null; name: string; slug: string }
type Panel = 'categories' | 'more'

export default function StoreNavigation({ categories }: { categories: Category[] }) {
  const { pathname, search } = useLocation()
  const params = new URLSearchParams(search)
  const promo = pathname === '/catalog' && params.get('promo') === '1'
  const newest = pathname === '/catalog' && !promo && params.get('sort') === 'new'
  const [panel, setPanel] = useState<Panel | null>(null)
  const nav = useRef<HTMLElement>(null)
  // Keep only the last comparison in memory, including when its last product is removed.
  const [comparison, setComparison] = useState('')
  const ids = params.get('ids') ?? ''
  if (pathname === '/compare' && comparison !== ids) setComparison(ids)
  const compareUrl = comparison ? '/compare?ids=' + encodeURIComponent(comparison) : '/compare'

  useEffect(() => {
    if (!panel) return
    const id = panel === 'categories' ? 'catpanel' : 'nav-services'
    const close = () => setPanel(null)
    function dismiss(event: Event) {
      if (event.target instanceof Element && !event.target.closest('#' + id + ',[aria-controls="' + id + '"]')) close()
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      nav.current?.querySelector<HTMLButtonElement>('button[aria-expanded="true"]')?.focus()
      close()
    }
    window.addEventListener('popstate', close)
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    document.addEventListener('keydown', escape)
    return () => {
      window.removeEventListener('popstate', close)
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
      document.removeEventListener('keydown', escape)
    }
  }, [panel])

  function followLink(event: MouseEvent) {
    if (!(event.target instanceof Element) || !event.target.closest('a')) return
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return
    setPanel(null)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const shortcuts = <>
    <Link className="nav-item" to="/catalog?sort=new" aria-current={newest ? 'page' : undefined}>
      <Icon name="sparkles" />Нови продукти
    </Link>
    <NavLink className="nav-item" to={compareUrl}><Icon name="compare" />Сравнение</NavLink>
  </>

  return <nav className="nav" aria-label="Основна навигация" ref={nav}>
    <div className="wrap nv" onClick={followLink}>
      <button className="nav-item cats" aria-label="Всички категории" aria-expanded={panel === 'categories'}
        aria-controls="catpanel" onClick={() => setPanel(panel === 'categories' ? null : 'categories')}>
        <Icon name="menu" /><span><span className="nav-full">Всички </span>категории</span>
      </button>
      <div className={'cp2' + (panel === 'categories' ? ' on' : '')} id="catpanel">
        <div className="cpg">
          <Link className="all-products" to="/catalog"><Icon name="products" />Всички продукти</Link>
          {categories.filter(c => c.parent_id === null).map(parent => (
            <div key={parent.id}>
              <h4>{parent.name}</h4>
              <Link to={'/catalog?category=' + parent.slug}>Всички в „{parent.name}“</Link>
              {categories.filter(c => c.parent_id === parent.id).map(c => (
                <Link key={c.id} to={'/catalog?category=' + c.slug}>{c.name}</Link>
              ))}
            </div>
          ))}
        </div>
      </div>
      <Link className="nav-item promo-link" to="/catalog?promo=1" aria-current={promo ? 'page' : undefined}>
        <Icon name="tag" />Промоции
      </Link>
      <NavLink className="nav-item builder-link" to="/configurator">
        <Icon name="cpu" /><span><span className="nav-full">PC </span>конфигуратор</span>
      </NavLink>
      <div className="nav-shortcuts">{shortcuts}</div>
      <button className="nav-item nav-more" aria-expanded={panel === 'more'} aria-controls="nav-services"
        onClick={() => setPanel(panel === 'more' ? null : 'more')}>
        Още<Icon name="down" />
      </button>
      <div className="nav-services" id="nav-services">
        <div className="nav-shortcuts">{shortcuts}</div>
        <NavLink className="nav-item" to="/orders"><Icon name="orders" />Моите поръчки</NavLink>
        <NavLink className="nav-item" to="/delivery"><Icon name="truck" />Доставка</NavLink>
        <NavLink className="nav-item" to="/contacts"><Icon name="headset" />Контакти</NavLink>
      </div>
    </div>
    <div id="cart-notice-slot" role="status" aria-atomic="true" />
  </nav>
}
