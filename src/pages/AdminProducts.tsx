import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { money } from '../lib/format'
import { ProductExtras } from './ProductExtras'

type Summary = { id: number; sku: string; name: string; price: number; stock: number; is_active: boolean }
type Details = Summary & { slug: string; model: string | null; description: string | null; brand_id: number | null; category_id: number; old_price: number | null; warranty_months: number }
type Option = { id: number; name: string }

export function AdminProducts() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [result, setResult] = useState<{ search: string; page: number; rows: Summary[]; failed: boolean }>()
  useEffect(() => {
    const request = new AbortController()
    const query = supabase.from('products').select('id,sku,name,price,stock,is_active')
    const term = search.trim().replace(/[^\p{L}\p{N}\s._-]/gu, ' ').replaceAll('_', '\\_')
    if (term) query.or('name.ilike."%' + term + '%",sku.ilike."%' + term + '%"')
    query.order('name').order('id').range(page * 25, page * 25 + 25).abortSignal(request.signal)
      .then(({ data, error }) => {
        if (!request.signal.aborted) setResult({search, page, rows: data ?? [], failed: !!error})
      })
    return () => request.abort()
  }, [page, search])
  const current = result?.page === page && result.search === search ? result : undefined
  return <main className="wrap"><h1>Управление на продукти</h1>
    <div className="bar"><label>Търси по име или SKU<input className="fi" value={search} onChange={e => {setSearch(e.target.value); setPage(0)}} /></label>
    <Link className="btn" to="/admin/products/new">Добави продукт</Link></div>
    {!current ? <p>Зареждане…</p> : current.failed ? <p role="alert">Каталогът не можа да се зареди.</p> : <>
      {!current.rows.length && <p>Няма намерени продукти.</p>}
      {current.rows.slice(0,25).map(p => <article className="box order-list-row" key={p.id}><Link className="more" to={'/admin/products/' + p.id}>{p.name}</Link>
        <span>{p.sku}</span><b>{money(p.price)}</b><span>{p.stock} бр.</span><span>{p.is_active ? 'Публикуван' : 'Скрит'}</span></article>)}
      {(page > 0 || current.rows.length > 25) && <nav className="bar"><button disabled={!page} onClick={() => setPage(page-1)}>Назад</button>
        <span>Страница {page+1}</span><button disabled={current.rows.length <= 25} onClick={() => setPage(page+1)}>Напред</button></nav>}
    </>}
  </main>
}

export function ProductEditor() {
  const { id } = useParams()
  return <Editor key={id} id={id ?? ''}/>
}

function Editor({id}: {id: string}) {
  const navigate = useNavigate()
  const [loaded, setLoaded] = useState<{product: Details | null; brands: Option[]; categories: Option[]}>()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    const request = new AbortController()
    async function load() {
      const [brands, categories, product] = await Promise.all([
        supabase.from('brands').select('id,name').order('name').abortSignal(request.signal),
        supabase.from('categories').select('id,name').order('name').abortSignal(request.signal),
        id === 'new' ? null : supabase.from('products').select('*').eq('id',id).abortSignal(request.signal).single<Details>(),
      ])
      if (request.signal.aborted) return
      if (brands.error || categories.error || product?.error) setMessage('Продуктът или категориите не можаха да се заредят.')
      else setLoaded({product: product?.data ?? null, brands: brands.data, categories: categories.data})
    }
    void load()
    return () => request.abort()
  }, [id])
  const p = loaded?.product
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy) return
    const form = new FormData(e.currentTarget)
    const field = (name: string) => String(form.get(name) ?? '').trim()
    const sku = field('sku'), name = field('name')
    if (!sku || !name) return setMessage('Попълни име и SKU.')
    const values = {sku, name, category_id: Number(field('category_id')), brand_id: Number(field('brand_id')) || null,
      price: Number(field('price')), old_price: field('old_price') ? Number(field('old_price')) : null,
      stock: Number(field('stock')), model: field('model') || null, description: field('description') || null,
      warranty_months: Number(field('warranty_months')), is_active: form.has('is_active')}
    if (values.old_price !== null && values.old_price <= values.price) return setMessage('Старата цена трябва да е по-висока от текущата.')
    setBusy(true)
    try {
      if (p) {
        const changes = Object.fromEntries(Object.entries(values).filter(([key,value]) => p[key as keyof Details] !== value))
        if (Object.keys(changes).length) {
          const query = supabase.from('products').update(changes).eq('id', p.id)
          for (const key of Object.keys(changes)) {
            const previous = p[key as keyof Details]
            if (previous === null) query.is(key, null)
            else query.eq(key, previous)
          }
          const {data,error} = await query.select('*').maybeSingle<Details>()
          if (error) throw error
          if (!data) throw new Error('Данните са променени. Презареди продукта.')
          setLoaded({...loaded!,product:data})
        }
        setMessage('Промените са запазени.')
      } else {
        const slug = (name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'') || 'product') + '-' + crypto.randomUUID().slice(0,8)
        const {data,error} = await supabase.from('products').insert({...values,slug}).select('id').single()
        if (error) throw error
        navigate('/admin/products/' + data.id, {replace:true})
      }
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Записът не успя. Провери дали SKU е уникален.') }
    finally {setBusy(false)}
  }
  return <main className="wrap"><p><Link className="more" to="/admin/products">Към продуктите</Link></p>
    <h1>{id === 'new' ? 'Нов продукт' : p?.name ?? 'Редактиране на продукт'}</h1>
    {message && <p role="status">{message}</p>}
    {!loaded ? !message && <p>Зареждане…</p> : <form className="box" onSubmit={save}><fieldset className="editor-fields" disabled={busy}>
      <label>Име<input name="name" required defaultValue={p?.name}/></label>
      <label>SKU<input name="sku" required defaultValue={p?.sku}/></label>
      <label>Категория<select name="category_id" required defaultValue={p?.category_id ?? ''}><option value="">Избери категория</option>{loaded.categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      <label>Производител<select name="brand_id" defaultValue={p?.brand_id ?? ''}><option value="">Без производител</option>{loaded.brands.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
      <label>Модел<input name="model" defaultValue={p?.model ?? ''}/></label>
      <label>Цена (€)<input name="price" type="number" step=".01" min="0" required defaultValue={p?.price}/></label>
      <label>Стара цена (€)<input name="old_price" type="number" step=".01" min="0" defaultValue={p?.old_price ?? ''}/></label>
      <label>Наличност<input name="stock" type="number" min="0" required defaultValue={p?.stock ?? 0}/></label>
      <label>Гаранция (месеци)<input name="warranty_months" type="number" min="0" required defaultValue={p?.warranty_months ?? 24}/></label>
      <label>Описание<textarea name="description" rows={3} defaultValue={p?.description ?? ''}/></label>
      <label><span><input type="checkbox" name="is_active" defaultChecked={p?.is_active ?? false}/> Публикуван в каталога</span></label>
      <button className="btn" disabled={busy}>{busy ? 'Записване…' : 'Запази продукта'}</button>
    </fieldset></form>}
    {p && <ProductExtras id={p.id}/>}
  </main>
}
