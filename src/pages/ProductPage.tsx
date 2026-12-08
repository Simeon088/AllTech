import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useFavorites } from '../context/FavoritesContext'
import { useToast } from '../context/ToastContext'
import { money, stars } from '../lib/format'
import ProductCard, {
  Placeholder,
  PRODUCT_CARD_SELECT,
  type ProductCardData,
} from '../components/ProductCard'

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
  const { user } = useAuth()
  const { add } = useCart()
  const { has, toggle } = useFavorites()
  const uid = user?.id

  const [product, setProduct] = useState<Product | null>(null)
  const [state, setState] = useState<'loading' | 'ok' | 'missing'>('loading')
  const [qty, setQty] = useState(1)
  const [imgIdx, setImgIdx] = useState(0)
  const [reviews, setReviews] = useState<Review[]>([])
  const [stats, setStats] = useState<Stat[]>([])
  const [similar, setSimilar] = useState<ProductCardData[]>([])
  const [canReview, setCanReview] = useState(false)
  const [version, setVersion] = useState(0) // презарежда данните след отзив

  useEffect(() => {
    window.scrollTo(0, 0)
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
      .then(({ data }) => {
        if (off) return
        if (!data) {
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

  const pid = product?.id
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
      .then(({ data }) => {
        if (!off) setSimilar(data ?? [])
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

  if (state === 'loading') return <main className="wrap"><p className="empty">Зареждане...</p></main>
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
    ['Гаранция', `${p.warranty_months} месеца`],
    ...[...p.product_specs]
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((s): [string, string] => [s.name, s.value]),
  ]

  return (
    <main className="wrap">
      <div className="crumb">
        <Link to="/">Начало</Link> / <Link to="/catalog">Каталог</Link>
        {p.categories && (
          <> / <Link to={`/catalog?category=${p.categories.slug}`}>{p.categories.name}</Link></>
        )}{' '}
        / {p.name}
      </div>

      <div className="pdp">
        <div className="gal">
          <div className="img pbig">
            {images[imgIdx] ? (
              <img src={images[imgIdx].url} alt={p.name}
                   style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
            ) : (
              <Placeholder />
            )}
          </div>
          <button className={`fav${has(p.id) ? ' on' : ''}`} aria-label="Добави в любими"
                  onClick={() => toggle(p.id)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 21s-8-5.5-8-11a4.5 4.5 0 018-2.5A4.5 4.5 0 0120 10c0 5.5-8 11-8 11z" />
            </svg>
          </button>
          {images.length > 1 && (
            <div className="thumbs">
              {images.map((im, n) => (
                <button type="button" key={im.url} className={`img${n === imgIdx ? ' on' : ''}`}
                        onClick={() => setImgIdx(n)} aria-label={`Снимка ${n + 1}`}>
                  <img src={im.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="bn">{p.brands?.name}</div>
          <h1>{p.name}</h1>
          <div className="st">
            {stars(p.avg_rating)}
            <small>{p.reviews_count > 0 ? `${p.avg_rating} (${p.reviews_count} оценки)` : 'Още няма оценки'}</small>
          </div>

          <div className="pr" style={{ margin: '14px 0' }}>
            <b className="pp">{money(p.price)}</b>
            {p.old_price && (
              <>
                <s>{money(p.old_price)}</s>
                <span className="disc" style={{ position: 'static' }}>-{discount}%</span>
              </>
            )}
          </div>

          {p.stock > 0 ? (
            <span className="ok">
              В наличност{p.stock <= 5 && ` (остават ${p.stock} бр.)`}
            </span>
          ) : (
            <span className="ok" style={{ background: 'rgba(220,53,69,.12)', color: 'var(--red)' }}>
              Изчерпан
            </span>
          )}

          <div className="buy">
            <div className="qty">
              <button aria-label="Намали" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
              <b>{qty}</b>
              <button aria-label="Увеличи" onClick={() => setQty((q) => Math.min(maxQty, q + 1))}>+</button>
            </div>
            <button className="padd" disabled={p.stock < 1} onClick={() => add(p.id, qty)}>
              Добави в количката
            </button>
            <button className="btn2" style={{ minHeight: 42 }} disabled={p.stock < 1}
                    onClick={() => { add(p.id, qty); navigate('/cart') }}>
              Купи сега
            </button>
          </div>

          {p.description && <p style={{ margin: '14px 0', color: 'var(--muted)' }}>{p.description}</p>}

          <table className="sp">
            <tbody>
              {rows.map(([k, v]) => (
                <tr key={k}><td>{k}</td><td>{v}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <section className="box" style={{ marginTop: 22 }}>
        <h3>Оценки и отзиви</h3>
        <div className="rv" style={{ marginTop: 16 }}>
          <div>
            <div className="big4">{p.reviews_count > 0 ? p.avg_rating : '–'}</div>
            <div className="st">{stars(p.avg_rating)}</div>
            <small style={{ color: 'var(--muted)' }}>{p.reviews_count} оценки</small>
            {[5, 4, 3, 2, 1].map((n) => (
              <div className="rb" key={n}>
                <span>{n}★</span>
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
                  {stars(r.rating)} <b style={{ color: 'var(--ink)', letterSpacing: 0 }}>{r.title}</b>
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
                  Оценка могат да оставят само клиенти с потвърдена покупка.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {similar.length > 0 && (
        <section style={{ marginTop: 22 }}>
          <h3>Подобни продукти</h3>
          <div className="grid" style={{ marginTop: 14 }}>
            {similar.map((s) => <ProductCard key={s.id} p={s} />)}
          </div>
        </section>
      )}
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
          <button type="button" key={n} aria-label={`${n} звезди`} onClick={() => setRating(n)}
                  style={{ color: n <= rating ? '#f5a623' : 'var(--line)' }}>★</button>
        ))}
      </div>
      <input className="fi" placeholder="Заглавие" maxLength={80}
             value={title} onChange={(e) => setTitle(e.target.value)} required />
      <textarea className="fi" rows={4} placeholder="Коментар" maxLength={1000}
                value={body} onChange={(e) => setBody(e.target.value)} />
      {error && <p className="err">{error}</p>}
      <div style={{ display: 'flex', gap: 10 }}>
        <button className="btn2" style={{ minHeight: 42 }} disabled={busy}>
          {busy ? 'Запис...' : existing ? 'Обнови' : 'Публикувай'}
        </button>
        {existing && (
          <button type="button" className="btn2" style={{ minHeight: 42 }} onClick={remove}>Изтрий</button>
        )}
      </div>
    </form>
  )
}
