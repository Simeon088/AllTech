import { remember } from '../lib/recent'
import CompareToggle from '../components/CompareToggle'
import Rating from '../components/Rating'
import Icon from '../components/Icon'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import './ProductPage.css'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useFavorites } from '../context/FavoritesContext'
import { useToast } from '../context/ToastContext'
import { money, warrantyLabel } from '../lib/format'
import ProductCard, {
  Placeholder,
  PRODUCT_CARD_SELECT,
  type ProductCardData,
} from '../components/ProductCard'

const SPEC_PREVIEW_ROWS = 6

type Product = {
  id: number
  sku: string
  name: string
  slug: string
  model: string | null
  description: string | null
  price: number
  old_price: number | null
  stock: number
  warranty_months: number
  avg_rating: number
  reviews_count: number
  category_id: number
  brands: { name: string } | null
  categories: { name: string; slug: string } | null
  product_images: { url: string; is_main: boolean; sort_order: number }[]
  product_specs: { name: string; value: string; sort_order: number }[]
}

type Review = {
  id: number
  user_id: string
  reviewer_name: string | null
  rating: number
  title: string | null
  body: string | null
  created_at: string
}

type Stat = { rating: number; cnt: number }

const SELECT =
  'id, sku, name, slug, model, description, price, old_price, stock, warranty_months, avg_rating, reviews_count, category_id, brands(name), categories(name, slug), product_images(url, is_main, sort_order), product_specs(name, value, sort_order)'

// key={slug} нулира всичко (количество, снимка), когато отидеш на друг продукт
export default function ProductPage() {
  const { slug } = useParams()
  return <ProductView key={slug} slug={slug ?? ''} />
}

function ProductView({ slug }: { slug: string }) {
  const navigate = useNavigate()
  const { user, loading: authLoading } = useAuth()
  const { add } = useCart()
  const { has, toggle } = useFavorites()
  const uid = user?.id

  const [product, setProduct] = useState<Product | null>(null)
  const [state, setState] = useState<'loading' | 'ok' | 'missing' | 'error'>('loading')
  const [qty, setQty] = useState(1)
  const [imgIdx, setImgIdx] = useState(0)
  const [delivery, setDelivery] = useState<{ code: string; name: string; price: number }[]>([])
  useEffect(() => {
    const request = new AbortController()
    supabase.from('shipping_methods').select('code,name,price').eq('is_active', true)
      .order('price').abortSignal(request.signal).then(({ data }) => {
        if (!request.signal.aborted && data) setDelivery(data)
      })
    return () => request.abort()
  }, [])
  const [specsExpanded, setSpecsExpanded] = useState(false)
  const gallery = useRef<HTMLDialogElement>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [stats, setStats] = useState<Stat[]>([])
  const [similar, setSimilar] = useState<ProductCardData[] | null>(null)
  const [canReview, setCanReview] = useState(false)
  const [version, setVersion] = useState(0) // презарежда данните след отзив

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  // продуктът
  useEffect(() => {
    let off = false
    supabase
      .from('products')
      .select(SELECT)
      .eq('slug', slug)
      .eq('is_active', true)
      .maybeSingle()
      .then(({ data, error }) => {
        if (off) return
        if (error) {
          setState('error')
        } else if (!data) {
          setState('missing')
        } else {
          setProduct(data as unknown as Product)
          setState('ok')
        }
      })
    return () => {
      off = true
    }
  }, [slug, version])

  useEffect(() => {
    if (similar && window.location.hash === '#reviews') {
      document.getElementById('reviews')?.scrollIntoView({ behavior: 'instant' })
    }
  }, [similar])

  const pid = product?.id
  const buyPanel = useRef<HTMLElement>(null)
  const [sticky, setSticky] = useState(false)
  const [zoom, setZoom] = useState(false)
  useEffect(() => {
    if (pid && !authLoading) remember(pid, uid)
  }, [pid, uid, authLoading])
  useEffect(() => {
    const panel = buyPanel.current
    if (!panel) return
    const observer = new IntersectionObserver(([entry]) => {
      setSticky(entry.boundingClientRect.bottom <= 48)
    }, { rootMargin: '-48px 0px 0px 0px' })
    observer.observe(panel)
    return () => observer.disconnect()
  }, [pid, state])
  const catId = product?.category_id

  // отзиви и разпределение на оценките
  useEffect(() => {
    if (!pid) return
    let off = false
    supabase
      .from('reviews')
      .select('id, user_id, reviewer_name, rating, title, body, created_at')
      .eq('product_id', pid)
      .eq('is_hidden', false)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (!off) setReviews((data ?? []) as Review[])
      })
    supabase
      .from('product_rating_stats')
      .select('rating, cnt')
      .eq('product_id', pid)
      .then(({ data }) => {
        if (!off) setStats((data ?? []) as Stat[])
      })
    return () => {
      off = true
    }
  }, [pid, version])

  // подобни продукти
  useEffect(() => {
    if (!pid || !catId) return
    let off = false
    supabase
      .from('products')
      .select(PRODUCT_CARD_SELECT)
      .eq('is_active', true)
      .eq('category_id', catId)
      .neq('id', pid)
      .order('sold_count', { ascending: false })
      .limit(4)
      .returns<ProductCardData[]>()
      .then(async ({ data }) => {
        if (off) return
        const related = data ?? []
        if (related.length < 4) {
          const extra = await supabase.from('products').select(PRODUCT_CARD_SELECT)
            .eq('is_active', true).neq('category_id', catId).gt('stock', 0)
            .order('sold_count', { ascending: false }).order('id')
            .limit(4 - related.length).returns<ProductCardData[]>()
          if (!off) setSimilar([...related, ...(extra.data ?? [])])
        } else setSimilar(related)
      })
    return () => {
      off = true
    }
  }, [pid, catId])

  // има ли потребителят доставена/завършена поръчка с този продукт
  useEffect(() => {
    if (!pid || !uid) return
    let off = false
    supabase
      .from('order_items')
      .select('id, orders!inner(user_id, status)')
      .eq('product_id', pid)
      .eq('orders.user_id', uid)
      .in('orders.status', ['delivered', 'completed'])
      .limit(1)
      .then(({ data }) => {
        if (!off) setCanReview((data ?? []).length > 0)
      })
    return () => {
      off = true
    }
  }, [pid, uid])

  const images = useMemo(
    () =>
      [...(product?.product_images ?? [])].sort(
        (a, b) => Number(b.is_main) - Number(a.is_main) || a.sort_order - b.sort_order
      ),
    [product]
  )

  if (state === 'loading') return <main className="wrap"><div className="loading-hero" role="status" aria-label="Зареждане на продукта" /></main>
  if (state === 'error') return <main className="wrap">
    <p role="alert">Продуктът не можа да се зареди.</p>
    <button className="btn2" onClick={() => { setState('loading'); setVersion(v => v + 1) }}>Опитай отново</button>
  </main>
  if (state === 'missing' || !product) {
    return (
      <main className="wrap">
        <p className="empty">Продуктът не е намерен.</p>
        <p style={{ textAlign: 'center' }}><Link className="btn" to="/catalog">Към каталога</Link></p>
      </main>
    )
  }

  const p = product
  const maxQty = Math.max(1, Math.min(p.stock, 99))
  const discount = p.old_price ? Math.round(100 - (p.price / p.old_price) * 100) : 0
  const total = stats.reduce((a, s) => a + s.cnt, 0)
  const pct = (n: number) =>
    total ? Math.round(((stats.find((s) => s.rating === n)?.cnt ?? 0) / total) * 100) : 0
  const myReview = reviews.find((r) => r.user_id === uid)

  const rows: [string, string][] = [
    ['Производител', p.brands?.name ?? '-'],
    ['Модел', p.model ?? p.name],
    ['Код (SKU)', p.sku],
    ['Гаранция', warrantyLabel(p)],
    ...[...p.product_specs]
      .filter(s => s.name !== 'Гаранция' || s.value !== warrantyLabel(p))
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((s): [string, string] => [s.name, s.value]),
  ]

  return (
    <main className="wrap product-detail">
      <div className="crumb">
        <Link to="/">Начало</Link> / <Link to="/catalog">Каталог</Link>
        {p.categories && (
          <> / <Link to={`/catalog?category=${p.categories.slug}`}>{p.categories.name}</Link></>
        )}{' '}
        / {p.name}
      </div>

      <header className="detail-title">
        <div>{p.brands?.name} <span>· SKU {p.sku}</span></div>
        <div className="detail-heading"><h1>{p.name}</h1><CompareToggle product={p} /></div>
      </header>
      <div className="detail-overview">
        <div className="gal">
          <div className="img pbig">
            {images[imgIdx] ? (
              <button className="detail-enlarge" aria-label="Увеличи снимката" onClick={() => gallery.current?.showModal()}>
                <img src={images[imgIdx].url} alt={p.name} />
                <span><Icon name="zoom" /></span>
              </button>
            ) : (
              <Placeholder />
            )}
          </div>
          {images.length > 1 && (
            <div className="thumbs">
              {images.map((im, n) => (
                <button type="button" key={im.url + n} aria-pressed={n === imgIdx} className={`img${n === imgIdx ? ' on' : ''}`}
                        onClick={() => setImgIdx(n)} aria-label={`Снимка ${n + 1}`}>
                  <img src={im.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="detail-highlights">
          <a className="detail-rating" href="#reviews">
            <span aria-hidden="true"><Rating value={p.avg_rating} /></span>
            {p.reviews_count ? `${p.avg_rating} от 5 · ${p.reviews_count} оценки` : 'Все още няма оценки'}
          </a>
          <div className="detail-shipping">
            <h2>Доставка и получаване</h2>
            {delivery.length > 0 && <ul>{delivery.map(method =>
              <li key={method.code}><span>{method.name}</span><b>{money(method.price)}</b></li>)}</ul>}
            <p>Избираш начин на доставка и виждаш крайната цена при поръчка.</p>
            <Link to="/delivery">Доставка и плащане</Link>
          </div>
          {warrantyLabel(p) !== '—' && <p className="detail-warranty">Гаранция <strong>{warrantyLabel(p)}</strong></p>}
        </div>
        <aside ref={buyPanel} className="detail-offer" aria-label="Цена и покупка">
          <div className="pr">
            <b className="pp">{money(p.price)}</b>
            {discount > 0 && p.old_price && (
              <>
                <s>{p.sku.startsWith('AT-RRP-') && 'ПЦД '}{money(p.old_price)}</s>
                <span className="disc" style={{ position: 'static' }}>-{discount}%</span>
              </>
            )}
          </div>

          {discount > 0 && p.sku.startsWith('AT-RRP-') && <small className="muted">Отстъпката е спрямо препоръчителната цена на доставчика.</small>}
          {p.stock > 0 ? (
            <span className="ok">
              В наличност{p.stock <= 5 && ` (остават ${p.stock} бр.)`}
            </span>
          ) : (
            <span className="ok" style={{ background: 'var(--bg)', color: 'var(--muted)' }}>
              Изчерпан
            </span>
          )}

          <div className="buy">
            <div className="qty">
              <button disabled={qty <= 1} aria-label="Намали" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
              <b>{qty}</b>
              <button disabled={qty >= maxQty || !p.stock} aria-label="Увеличи" onClick={() => setQty((q) => Math.min(maxQty, q + 1))}>+</button>
            </div>
            <button className="padd" disabled={p.stock < 1} onClick={() => add(p.id, qty, p.name)}>
              Добави в количката
            </button>
            <button className="btn2 detail-favorite" aria-pressed={has(p.id)} onClick={() => toggle(p.id)}>
              <Icon name="favorites" /> {has(p.id) ? 'В любими' : 'Добави в любими'}
            </button>
            <button className="detail-direct-buy" disabled={p.stock < 1}
                    onClick={() => { add(p.id, qty, p.name); navigate('/cart') }}>
              Купи сега
            </button>
          </div>

        </aside>
      </div>
      {sticky && <aside className="quick-buy"><div className="wrap">
        <b>{p.name}</b><strong>{money(p.price)}</strong>
        <button className="btn" disabled={!p.stock} onClick={() => add(p.id, qty, p.name)}>
          <Icon name="cart" /> {p.stock ? 'Добави в количката' : 'Изчерпан'}{qty > 1 && ' × ' + qty}
        </button>
      </div></aside>}
      <dialog ref={gallery} onClose={() => setZoom(false)} onKeyDown={e => {
        if (images.length > 1 && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
          e.preventDefault()
          setImgIdx((imgIdx + images.length + (e.key === 'ArrowLeft' ? -1 : 1)) % images.length)
        }
      }} className="detail-dialog" aria-label={`Галерия: ${p.name}`}>
        <button autoFocus onClick={() => gallery.current?.close()}>Затвори</button>
        {images[imgIdx] && <button className="zoom-photo" aria-label={zoom ? "Намали снимката" : "Увеличи снимката"} aria-pressed={zoom} onClick={() => setZoom(!zoom)}><img src={images[imgIdx].url} alt={p.name} /></button>}
        {images.length > 1 && <div>
          <button aria-label="Предишна снимка" onClick={() => setImgIdx((imgIdx + images.length - 1) % images.length)}><Icon name="previous" /></button>
          {imgIdx + 1} / {images.length}
          <button aria-label="Следваща снимка" onClick={() => setImgIdx((imgIdx + 1) % images.length)}><Icon name="next" /></button>
        </div>}
      </dialog>
      <nav className="detail-nav" aria-label="Раздели на продукта">
        {p.description && <a href="#description">Описание</a>}
        {similar && similar.length > 0 && <a href="#recommended">Препоръчани</a>}
        <a href="#specifications">Характеристики</a>
        <a href="#reviews">Отзиви ({p.reviews_count})</a>
      </nav>
      {p.description && <section id="description" className="box detail-section">
        <h2>Описание</h2><p>{p.description}</p>
      </section>}
      {similar && similar.length > 0 && (
        <section className="detail-section" id="recommended">
          <h2>Препоръчани продукти</h2>
          <div className="product-grid" style={{ marginTop: 14 }}>
            {similar.map((s) => <ProductCard key={s.id} p={s} />)}
          </div>
        </section>
      )}
      <section id="specifications" className="box detail-section">
          <h2>Пълни характеристики</h2>
          <div id="product-specs">
            {specsExpanded ? <>
              <details open><summary>Общи данни</summary><SpecTable rows={rows.slice(0, 4)} /></details>
              <details open><summary>Технически характеристики</summary><SpecTable rows={rows.slice(4)} /></details>
            </> : <SpecTable rows={rows.slice(0, SPEC_PREVIEW_ROWS)} />}
          </div>
          {rows.length > SPEC_PREVIEW_ROWS && (
            <button type="button" className="detail-specs-toggle" aria-controls="product-specs"
                    aria-expanded={specsExpanded} onClick={() => setSpecsExpanded(open => !open)}>
              {specsExpanded ? 'Виж по-малко' : 'Виж повече'}
            </button>
          )}
      </section>

      <section className="box detail-section" id="reviews">
        <h2>Оценки и отзиви</h2>
        <div className="rv" style={{ marginTop: 16 }}>
          <div>
            <div className="big4">{p.reviews_count > 0 ? p.avg_rating : '–'}</div>
            <div className="st"><Rating value={p.avg_rating} /></div>
            <small style={{ color: 'var(--muted)' }}>{p.reviews_count} оценки</small>
            {[5, 4, 3, 2, 1].map((n) => (
              <div className="rb" key={n}>
                <span>{n} от 5</span>
                <i><u style={{ width: `${pct(n)}%` }} /></i>
                <span>{pct(n)}%</span>
              </div>
            ))}
          </div>

          <div>
            {reviews.length === 0 && <p className="empty" style={{ textAlign: 'left', padding: 0 }}>Все още няма отзиви.</p>}
            {reviews.map((r) => (
              <div className="rw" key={r.id}>
                <div className="st">
                  <Rating value={r.rating} /> <b style={{ color: 'var(--ink)', letterSpacing: 0 }}>{r.title}</b>
                </div>
                {r.body && <p style={{ margin: '4px 0' }}>{r.body}</p>}
                <small style={{ color: 'var(--muted)' }}>
                  {r.reviewer_name ?? 'Клиент'} · {new Date(r.created_at).toLocaleDateString('bg-BG')}
                </small>
              </div>
            ))}

            <div style={{ marginTop: 18 }}>
              {!uid ? (
                <p className="empty" style={{ textAlign: 'left', padding: 0 }}>
                  <Link to="/login" style={{ color: 'var(--blue)', fontWeight: 700 }}>Влез в профила си</Link>,
                  за да оставиш отзив.
                </p>
              ) : myReview || canReview ? (
                <ReviewForm key={myReview?.id ?? 'new'} productId={p.id} uid={uid}
                            existing={myReview} onDone={() => setVersion((v) => v + 1)} />
              ) : (
                <p className="empty" style={{ textAlign: 'left', padding: 0 }}>
                  Можеш да оставиш отзив след доставката на този продукт.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

    </main>
  )
}

function ReviewForm({
  productId,
  uid,
  existing,
  onDone,
}: {
  productId: number
  uid: string
  existing?: Review
  onDone: () => void
}) {
  const toast = useToast()
  const [rating, setRating] = useState(existing?.rating ?? 5)
  const [title, setTitle] = useState(existing?.title ?? '')
  const [body, setBody] = useState(existing?.body ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const payload = { rating, title: title.trim() || null, body: body.trim() || null }
    const { error } = existing
      ? await supabase.from('reviews').update(payload).eq('id', existing.id)
      : await supabase.from('reviews').insert({ ...payload, product_id: productId, user_id: uid })
    setBusy(false)
    if (error) {
      setError(error.code === '23505' ? 'Вече си оставил отзив за този продукт' : error.message)
    } else {
      toast(existing ? 'Отзивът е обновен' : 'Благодарим за отзива!')
      onDone()
    }
  }

  async function remove() {
    if (!existing || !window.confirm('Да изтрия ли отзива?')) return
    const { error } = await supabase.from('reviews').delete().eq('id', existing.id)
    if (error) {
      setError(error.message)
    } else {
      toast('Отзивът е изтрит')
      onDone()
    }
  }

  return (
    <form onSubmit={submit} style={{ display: 'grid', gap: 10 }}>
      <h5 style={{ margin: 0, fontSize: 16 }}>{existing ? 'Твоят отзив' : 'Остави отзив'}</h5>
      <div role="radiogroup" aria-label="Оценка" style={{ display: 'flex', gap: 4, fontSize: 28 }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button type="button" key={n} role="radio" aria-checked={rating === n} aria-label={n + ' звезди'} onClick={() => setRating(n)}
                  className={n <= rating ? 'rated' : ''}><Icon name="star" /></button>
        ))}
      </div>
      <input className="fi" placeholder="Заглавие" maxLength={80}
             value={title} onChange={(e) => setTitle(e.target.value)} required />
      <textarea className="fi" rows={4} placeholder="Коментар" maxLength={1000}
                value={body} onChange={(e) => setBody(e.target.value)} />
      {error && <p className="err">{error}</p>}
      <div style={{ display: 'flex', gap: 10 }}>
        <button className="btn2" disabled={busy}>
          {busy ? 'Запис...' : existing ? 'Обнови' : 'Публикувай'}
        </button>
        {existing && (
          <button type="button" className="btn2" onClick={remove}>Изтрий</button>
        )}
      </div>
    </form>
  )
}

function SpecTable({ rows }: { rows: [string, string][] }) {
  return <table className="detail-specs"><tbody>
    {rows.map(([k, v], i) => <tr key={i}><th scope="row">{k}</th><td>{v}</td></tr>)}
  </tbody></table>
}
