import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { money } from '../lib/format'
import { ORDER_STATUS_LABELS, PAYMENT_LABELS, type PaymentMethod } from '../lib/orders'
import { supabase } from '../lib/supabase'

type Order = {
  id: number
  order_number: string
  status: keyof typeof ORDER_STATUS_LABELS
  created_at: string
  total: number
  shipping_methods: { name: string } | null
}

type OrderDetail = Order & {
  customer_name?: string
  phone?: string
  email?: string
  subtotal: number
  discount: number
  shipping_cost: number
  promo_code: string | null
  payment_method: PaymentMethod
  city: string | null
  postal_code: string | null
  address_line: string | null
  order_items: {
    id: number
    product_name: string
    quantity: number
    unit_price: number
    line_total: number
  }[]
}

const ORDER_COLUMNS = 'id, order_number, status, created_at, total, shipping_methods(name)'
const orderDate = new Intl.DateTimeFormat('bg-BG', { dateStyle: 'medium', timeStyle: 'short' })

type Status = Order['status']
const nextStatuses: Record<Status, Status[]> = {
  new: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered', 'cancelled'],
  delivered: ['completed'],
  completed: [],
  cancelled: [],
}

function StatusEditor({ order, onSaved }: { order: Order; onSaved: (status: Status) => void }) {
  const [selected, setSelected] = useState<Status>(order.status)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const options = nextStatuses[order.status]
  if (!options.length) return null

  async function save() {
    if (busy || !options.includes(selected)) return
    if (selected === 'cancelled' && !window.confirm('Отказване на поръчката и връщане на артикулите в наличност?')) return
    setBusy(true)
    setMessage('')
    try {
      const { data, error } = await supabase.from('orders').update({ status: selected })
        .eq('id', order.id).eq('status', order.status).select('status').maybeSingle()
      if (error || !data) setMessage('Промяната не е потвърдена. Презареди страницата за актуалния статус.')
      else onSaved(data.status as Status)
    } catch {
      setMessage('Връзката прекъсна. Презареди страницата за актуалния статус.')
    } finally {
      setBusy(false)
    }
  }

  return <section className="box">
    <label className="order-field">Статус на поръчката
      <select className="fi" value={selected} disabled={busy} onChange={(e) => setSelected(e.target.value as Status)}>
        {[order.status, ...options].map((status) =>
          <option value={status} key={status}>{ORDER_STATUS_LABELS[status]}</option>)}
      </select>
    </label>
    <button className="btn" disabled={busy || selected === order.status} onClick={save}>
      {busy ? 'Записване…' : 'Запази статуса'}
    </button>
    {message && <p className="err" role="alert">{message}</p>}
  </section>
}

export default function Orders({ staff = false }: { staff?: boolean }) {
  const { user } = useAuth()
  return user && <OrderList key={`${user.id}/${staff}`} userId={user.id} staff={staff} />
}

function OrderList({ userId, staff }: { userId: string; staff: boolean }) {
  const title = staff ? 'Управление на поръчки' : 'Моите поръчки'
  const base = staff ? '/admin/orders' : '/orders'
  const [page, setPage] = useState(0)
  const pageSize = 25
  const [loaded, setResult] = useState<{ page: number; orders: Order[]; error: boolean; hasMore: boolean }>()
  const result = loaded?.page === page ? loaded : undefined

  useEffect(() => {
    const request = new AbortController()
    const query = supabase.from('orders').select(ORDER_COLUMNS)
    if (!staff) query.eq('user_id', userId)
    query.order('created_at', { ascending: false }).order('id', { ascending: false })
      .range(page * pageSize, (page + 1) * pageSize)
      .abortSignal(request.signal).returns<Order[]>()
      .then(({ data, error }) => {
        if (!request.signal.aborted) setResult({ page, orders: data?.slice(0, pageSize) ?? [], error: Boolean(error), hasMore: (data?.length ?? 0) > pageSize })
      })
    return () => request.abort()
  }, [userId, staff, page])

  return (
    <main className="wrap">
      <div className="crumb"><Link to="/profile">Моят профил</Link> / {title}</div>
      <h1>{title}</h1>
      {!result && <p className="empty" role="status">Зареждане…</p>}
      {result?.error && <p className="err" role="alert">Поръчките не можаха да се заредят.</p>}
      {result && !result.error && result.orders.length === 0 && (
        <div className="box empty">
          <p>{staff ? 'Няма поръчки за обработка.' : 'Още нямаш поръчки.'}</p>
          <Link className="btn" to="/catalog">Към каталога</Link>
        </div>
      )}
      {result?.orders.map((order) => (
        <article className="box order-list-row" key={order.id}>
          <div>
            <Link className="more" to={`${base}/${order.id}`}>Поръчка {order.order_number}</Link>
            <p className="order-note">{orderDate.format(new Date(order.created_at))} · {order.shipping_methods?.name}</p>
          </div>
          <span>{ORDER_STATUS_LABELS[order.status]}</span>
          <strong>{money(order.total)}</strong>
        </article>
      ))}
      {(page > 0 || result?.hasMore) && <nav className="order-list-row" aria-label="Страници с поръчки">
        <button className="btn2" disabled={!result || page === 0} onClick={() => setPage(page - 1)}>Назад</button>
        <span>Страница {page + 1}</span>
        <button className="btn2" disabled={!result?.hasMore} onClick={() => setPage(page + 1)}>Напред</button>
      </nav>}
    </main>
  )
}

export function OrderDetails({ confirmation = false, staff = false }: { confirmation?: boolean; staff?: boolean }) {
  const { user } = useAuth()
  const { id } = useParams()
  if (!id || !/^[1-9]\d*$/.test(id)) {
    return <main className="wrap"><p className="empty">Поръчката не е намерена.</p></main>
  }
  return user && <OrderView key={`${user.id}/${id}/${staff}`} staff={staff} userId={user.id} id={id} confirmation={confirmation} />
}

function OrderView({ userId, id, confirmation, staff }: { userId: string; id: string; confirmation: boolean; staff: boolean }) {
  const [result, setResult] = useState<{ order: OrderDetail | null; error: boolean }>()

  useEffect(() => {
    const request = new AbortController()
    const query = supabase.from('orders')
      .select(`${ORDER_COLUMNS}${staff ? ', customer_name, phone, email' : ''}, subtotal, discount, shipping_cost, promo_code, payment_method, city, postal_code, address_line, order_items(id, product_name, quantity, unit_price, line_total)`)
    if (!staff) query.eq('user_id', userId)
    query.eq('id', id).order('id', { referencedTable: 'order_items' })
      .abortSignal(request.signal).maybeSingle().overrideTypes<OrderDetail, { merge: false }>()
      .then(({ data, error }) => {
        if (!request.signal.aborted) setResult({ order: data, error: Boolean(error) })
      })
    return () => request.abort()
  }, [id, userId, staff])

  const order = result?.order
  return (
    <main className="wrap">
      <div className="crumb"><Link to={staff ? '/admin/orders' : '/orders'}>{staff ? 'Управление на поръчки' : 'Моите поръчки'}</Link> / Детайли</div>
      {!result && <p className="empty" role="status">Зареждане…</p>}
      {result?.error && <p className="err" role="alert">Детайлите не можаха да се заредят.</p>}
      {result && !result.error && !order && <p className="empty">Поръчката не е намерена.</p>}
      {order && (
        <>
          <h1>{confirmation ? 'Поръчката е приета' : `Поръчка ${order.order_number}`}</h1>
          <p>{confirmation && <><strong>{order.order_number}</strong> · </>}
            {orderDate.format(new Date(order.created_at))} · {ORDER_STATUS_LABELS[order.status]}
          </p>
          {staff && <StatusEditor key={order.status} order={order} onSaved={(status) =>
            setResult({ order: { ...order, status }, error: false })} />}
          <div className="cl">
            <section className="box">
              <h2>Продукти</h2>
              {order.order_items.map((item) => (
                <div className="order-list-row" key={item.id}>
                  <strong>{item.product_name}</strong>
                  <span>{item.quantity} бр. × {money(item.unit_price)}</span>
                  <strong>{money(item.line_total)}</strong>
                </div>
              ))}
              <div className="order-fulfillment">
                <h2>Доставка и плащане</h2>
                {staff && <p>{[order.customer_name, order.phone, order.email].filter(Boolean).join(' · ')}</p>}
                <p>{order.shipping_methods?.name}</p>
                <p>{[order.postal_code, order.city, order.address_line].filter(Boolean).join(', ')}</p>
                <p>{PAYMENT_LABELS[order.payment_method]}</p>
              </div>
            </section>
            <aside className="sm">
              <h2>Обобщение</h2>
              <div className="r"><span>Продукти</span><strong>{money(order.subtotal)}</strong></div>
              {order.discount > 0 && (
                <div className="r"><span>Отстъпка {order.promo_code}</span><strong>−{money(order.discount)}</strong></div>
              )}
              <div className="r"><span>Доставка</span><strong>{money(order.shipping_cost)}</strong></div>
              <div className="r t"><span>Общо</span><strong>{money(order.total)}</strong></div>
              <Link className="btn w" to={confirmation ? '/orders' : '/catalog'}>
                {confirmation ? 'Моите поръчки' : 'Към каталога'}
              </Link>
            </aside>
          </div>
        </>
      )}
    </main>
  )
}
