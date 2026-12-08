import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { money } from '../lib/format'
import { PAYMENT_LABELS, type PaymentMethod } from '../lib/orders'
import { supabase } from '../lib/supabase'
import { useCartProducts } from '../lib/useCartProducts'

type ShippingMethod = { code: string; name: string; price: number; free_over: number | null }

export default function Checkout() {
  const { user, profile } = useAuth()
  const { items, promoCode, setPromoCode, removeOrderedItems } = useCart()
  const { rows, subtotal, loading, error: cartError, canOrder } = useCartProducts()
  const navigate = useNavigate()
  const [methods, setMethods] = useState<ShippingMethod[] | null>(null)
  const [shippingCode, setShippingCode] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submitting = useRef(false)

  useEffect(() => {
    const request = new AbortController()
    supabase.from('shipping_methods').select('code, name, price, free_over')
      .eq('is_active', true).order('code')
      .abortSignal(request.signal).returns<ShippingMethod[]>()
      .then(({ data, error }) => {
        if (request.signal.aborted) return
        setMethods(data ?? [])
        if (error) setError('Методите за доставка не можаха да се заредят.')
      })
    return () => request.abort()
  }, [])

  const shipping = methods?.find((method) => method.code === shippingCode) ?? methods?.[0]
  const needsAddress = Boolean(shipping && shipping.code !== 'pickup')
  const shippingCost = shipping &&
    (shipping.free_over !== null && subtotal >= shipping.free_over ? 0 : shipping.price)
  const hasPromo = promoCode.trim().length > 0

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current || !shipping || !canOrder) return

    const form = new FormData(event.currentTarget)
    const field = (name: string) => String(form.get(name) ?? '').trim()
    const contact = {
      p_customer_name: field('name'),
      p_phone: field('phone'),
      p_email: field('email'),
      p_city: needsAddress ? field('city') : null,
      p_postal_code: needsAddress ? field('postalCode') : null,
      p_address_line: needsAddress ? field('address') : null,
    }

    if (!contact.p_customer_name || !contact.p_phone || !contact.p_email ||
        (needsAddress && (!contact.p_city || !contact.p_postal_code || !contact.p_address_line))) {
      setError('Попълни всички данни за избрания начин на доставка.')
      return
    }

    submitting.current = true
    setBusy(true)
    setError('')
    const unconfirmed = 'Не получихме потвърждение. Провери „Моите поръчки“, преди да опиташ отново.'
    try {
      const { data, error: orderError } = await supabase.rpc('create_order', {
        ...contact,
        p_items: rows.map(({ id, quantity }) => ({ product_id: id, quantity })),
        p_shipping_method: shipping.code,
        p_payment_method: paymentMethod,
        p_promo_code: promoCode.trim() || null,
      })
      if (orderError || !Number.isSafeInteger(data?.id) || data.id <= 0) {
        setError(orderError?.code === 'P0001' ? orderError.message : unconfirmed)
        return
      }

      removeOrderedItems(items)
      navigate(`/orders/${data.id}/confirmation`, { replace: true })
    } catch {
      setError(unconfirmed)
    } finally {
      submitting.current = false
      setBusy(false)
    }
  }

  return (
    <main className="wrap">
      <div className="crumb"><Link to="/">Начало</Link> / <Link to="/cart">Количка</Link> / Поръчка</div>
      <h1>Финализиране на поръчката</h1>
      {rows.length === 0 || cartError || (!loading && !canOrder) ? (
        <div className="box empty">
          <p>{rows.length === 0 ? 'Количката е празна.' : 'Провери продуктите и количествата в количката.'}</p>
          <Link className="btn" to="/cart">Към количката</Link>
        </div>
      ) : loading ? (
        <p className="empty" role="status">Зареждане…</p>
      ) : (
        <form className="cl" onSubmit={submit}>
          <section className="box">
            <fieldset disabled={busy}>
              <legend>Данни за контакт</legend>
              <div className="fg2">
                <label className="order-field">Име и фамилия
                  <input className="fi" name="name" autoComplete="name" required maxLength={120}
                         defaultValue={profile?.full_name ?? user?.user_metadata.full_name ?? ''} />
                </label>
                <label className="order-field">Телефон
                  <input className="fi" name="phone" type="tel" autoComplete="tel" required maxLength={40}
                         defaultValue={profile?.phone ?? ''} />
                </label>
                <label className="order-field w2">Имейл
                  <input className="fi" name="email" type="email" autoComplete="email" required
                         defaultValue={user?.email} maxLength={254} />
                </label>
              </div>
            </fieldset>
            <fieldset disabled={busy}>
              <legend>Доставка</legend>
              {!methods && <p role="status">Зареждане на методите за доставка…</p>}
              {methods?.length === 0 && <p>Няма достъпни методи за доставка.</p>}
              <div className="opts">
                {methods?.map((method) => (
                  <label className={`po${method.code === shipping?.code ? ' on' : ''}`} key={method.code}>
                    <input type="radio" name="shipping" value={method.code}
                           checked={method.code === shipping?.code} onChange={() => setShippingCode(method.code)} />
                    {method.name}
                    <span>{method.price ? money(method.price) : 'Безплатно'}</span>
                  </label>
                ))}
              </div>
              {shipping?.free_over != null && (
                <p className="order-note">Безплатна доставка при сума от {money(shipping.free_over)} след отстъпки.</p>
              )}
              <div className="fg2" hidden={!needsAddress}>
                <label className="order-field">Град
                  <input className="fi" name="city" autoComplete="address-level2" required={needsAddress} maxLength={100} />
                </label>
                <label className="order-field">Пощенски код
                  <input className="fi" name="postalCode" autoComplete="postal-code" required={needsAddress} maxLength={16} />
                </label>
                <label className="order-field w2">{shipping?.code === 'office' ? 'Куриерски офис' : 'Адрес'}
                  <input className="fi" name="address" autoComplete="street-address" required={needsAddress} maxLength={250} />
                </label>
              </div>
            </fieldset>
            <fieldset disabled={busy}>
              <legend>Начин на плащане</legend>
              <div className="opts">
                {Object.entries(PAYMENT_LABELS).map(([method, label]) => (
                  <label className={`po${method === paymentMethod ? ' on' : ''}`} key={method}>
                    <input type="radio" name="payment" value={method} checked={method === paymentMethod}
                           onChange={() => setPaymentMethod(method as PaymentMethod)} />
                    {label}
                  </label>
                ))}
              </div>
              <p className="order-note">Демонстрационна поръчка. Сайтът не извършва плащания.</p>
            </fieldset>
          </section>
          <aside className="sm">
            <h2>Обобщение</h2>
            <div className="r"><span>Продукти</span><strong>{money(subtotal)}</strong></div>
            <div className="r"><span>Доставка{hasPromo ? ' преди отстъпка' : ''}</span>
              <strong>{shippingCost === undefined ? '—' : money(shippingCost)}</strong>
            </div>
            <label className="order-field">Промо код
              <input className="fi" value={promoCode} maxLength={60} disabled={busy}
                     onChange={(e) => setPromoCode(e.target.value.toUpperCase())} />
            </label>
            {hasPromo && <p className="order-note">Отстъпката и крайната доставка ще се изчислят при потвърждение.</p>}
            <div className="r t"><span>{hasPromo ? 'Преди отстъпка' : 'Очаквана сума'}</span>
              <strong>{money(subtotal + (shippingCost ?? 0))}</strong>
            </div>
            {error && <p className="err" role="alert">{error} <Link to="/orders">Моите поръчки</Link></p>}
            <button type="submit" className="btn w" disabled={busy || !shipping || !canOrder}>
              {busy ? 'Изпращане…' : 'Потвърди поръчката'}
            </button>
          </aside>
        </form>
      )}
    </main>
  )
}
