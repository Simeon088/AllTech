import { Link } from 'react-router-dom'
import { Placeholder } from '../components/ProductCard'
import { useCart } from '../context/CartContext'
import { money } from '../lib/format'
import { useCartProducts } from '../lib/useCartProducts'

export default function Cart() {
  const { promoCode, setPromoCode, clear, remove, setQty } = useCart()
  const { rows, subtotal, loading, error, canOrder } = useCartProducts()

  return (
    <main className="wrap">
      <div className="crumb"><Link to="/">Начало</Link> / Количка</div>
      <h1>Количка</h1>
      {rows.length === 0 ? (
        <div className="box empty">
          <p>Количката е празна.</p>
          <Link className="btn" to="/catalog">Разгледай каталога</Link>
        </div>
      ) : loading || error ? (
        <p className={error ? 'err' : 'empty'} role={error ? 'alert' : 'status'}>
          {error ? 'Количката не можа да се зареди. Опитай да презаредиш страницата.' : 'Зареждане…'}
        </p>
      ) : (
        <div className="cl">
          <section className="box" aria-label="Продукти в количката">
            {rows.map(({ id, product, quantity }) => {
              const image = product?.product_images.find((img) => img.is_main) ?? product?.product_images[0]
              const name = product?.name ?? 'Недостъпен продукт'
              return (
                <article className="crow" key={id}>
                  <div className="img cart-picture" aria-hidden="true">
                    {image ? <img src={image.url} alt="" /> : <Placeholder />}
                  </div>
                  <div>
                    <strong>{product ? <Link to={`/product/${product.slug}`}>{name}</Link> : name}</strong>
                    {product && <div>{money(product.price)} на брой · <b>{money(product.price * quantity)}</b></div>}
                    {product && quantity > product.stock && (
                      <p className="err">{product.stock ? `Налични са ${product.stock} бр.` : 'Изчерпан'}</p>
                    )}
                  </div>
                  <div className="qty">
                    <button disabled={quantity <= 1} aria-label={`Намали количеството за ${name}`}
                        onClick={() => setQty(id, quantity - 1)}>−</button>
                    <b>{quantity}</b>
                    <button disabled={!product || quantity >= Math.min(product.stock, 99)}
                        aria-label={`Увеличи количеството за ${name}`}
                        onClick={() => setQty(id, quantity + 1)}>+</button>
                  </div>
                  <button className="x" aria-label={`Премахни ${name}`} onClick={() => remove(id)}>×</button>
                </article>
              )
            })}
            <button className="btn2" style={{ marginTop: 16 }} onClick={clear}>Изчисти количката</button>
          </section>
          <aside className="sm">
            <h2>Обобщение</h2>
            <div className="r"><span>Сума за продуктите</span><strong>{money(subtotal)}</strong></div>
            <label className="order-field">
              Промо код
              <input className="fi" value={promoCode} maxLength={60}
                     onChange={(e) => setPromoCode(e.target.value.toUpperCase())} />
            </label>
            <p className="order-note">Доставката се избира при финализиране. Промо кодът се проверява при потвърждение.</p>
            {canOrder ? (
              <Link className="btn w" to="/checkout">Продължи към поръчка</Link>
            ) : (
              <p className="err" role="status">Коригирай количествата или премахни недостъпните продукти.</p>
            )}
          </aside>
        </div>
      )}
    </main>
  )
}
