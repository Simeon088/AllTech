import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon'
import { useCart } from '../context/CartContext'
import { money } from '../lib/format'
import { exampleBuild, inspectBuild, resolveBuild, slots, type Build, type Part, type Selection, type Slot } from '../lib/pcBuilder'
import { supabase } from '../lib/supabase'
import './Configurator.css'

const storageKey = 'alltech:pc-build:v1'

function readBuild(): Selection {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}')
    return Object.fromEntries(slots.filter(s => Number.isSafeInteger(saved?.[s.key])).map(s => [s.key, saved[s.key]]))
  } catch { return {} }
}

async function loadParts(signal: AbortSignal) {
  const parts: Part[] = []
  do {
    const { data, error } = await supabase.from('products')
      .select('id,name,slug,price,stock,categories!inner(slug),product_specs(name,value,sort_order),product_images(url,is_main)')
      .eq('is_active', true).eq('categories.is_active', true).in('categories.slug', slots.map(s => s.category))
      .order('price').order('id').range(parts.length, parts.length + 199)
      .abortSignal(signal).returns<Part[]>()
    if (error) return null
    parts.push(...data)
    if (data.length < 200) break
  } while (!signal.aborted)
  return parts
}

function Picture({ part, slot }: { part?: Part; slot: Slot }) {
  const image = part?.product_images.find(i => i.is_main) ?? part?.product_images[0]
  return <span className="pc-picture">{image ? <img src={image.url} alt=""/> : <Icon name={slot}/>}</span>
}

function specs(p: Part) {
  return [...p.product_specs].sort((a,b) => a.sort_order - b.sort_order).slice(0, 3)
    .map(s => ['Ядра', 'Нишки'].includes(s.name) ? s.value + ' ' + s.name.toLowerCase() : s.value).join(' · ')
}

function Picker({ slot, options, build, close, choose }: {
  slot: Slot
  options: Part[]
  build: Build
  close: () => void
  choose: (part: Part) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])
  const label = slots.find(s => s.key === slot)!.label
  const candidates = options.map(part => ({
    part,
    issues: inspectBuild({ ...build, [slot]: part }).conflicts.filter(c => c.slots.includes(slot)),
  })).sort((a, b) => Number(!!a.issues.length) - Number(!!b.issues.length))

  return <dialog ref={dialog} className="pc-picker" aria-labelledby="picker-heading"
    onCancel={close} onClick={e => { if (e.target === e.currentTarget) close() }}>
    <div>
      <header>
        <h2 id="picker-heading">{label}</h2>
        <button onClick={close} aria-label="Затвори"><Icon name="close"/></button>
      </header>
      {candidates.map(({ part, issues }) => {
        const selected = build[slot]?.id === part.id
        return <article key={part.id} className="pc-option">
          <Picture slot={slot} part={part} />
          <div>
            <Link to={'/product/' + part.slug}>{part.name}</Link>
            <small>{specs(part)}</small>
            {issues.map(c => <small key={c.message} className="pc-warning">{c.message}</small>)}
          </div>
          <div className="pc-action">
            <strong>{money(part.price)}</strong>
            <button className={issues.length || selected ? 'btn2' : 'btn'} disabled={selected || !part.stock}
              aria-label={'Избери ' + part.name} onClick={() => choose(part)}>
              {selected ? 'Избрано' : !part.stock ? 'Изчерпан' : 'Избери'}
            </button>
          </div>
        </article>
      })}
      {!options.length && <p className="empty">Няма добавени продукти в тази категория.</p>}
      {candidates.some(c => c.issues.length > 0) && <p className="pc-note">Можеш да избереш част с предупреждение и след това да смениш несъвместимите компоненти.</p>}
    </div>
  </dialog>
}

export default function Configurator() {
  const { addBundle, items } = useCart()
  const [selection, setSelection] = useState(readBuild)
  const [parts, setParts] = useState<Part[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [picker, setPicker] = useState<Slot | null>(null)
  const [undo, setUndo] = useState<Selection | null>(null)
  const [busy, setBusy] = useState(false)
  const [added, setAdded] = useState(false)
  const [message, setMessage] = useState('')
  const checking = useRef<AbortController | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    loadParts(controller.signal).then(data => {
      if (controller.signal.aborted) return
      setFailed(!data)
      setParts(data)
    })
    return () => {
      controller.abort()
      checking.current?.abort()
    }
  }, [attempt])

  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(selection)) } catch { /* Optional storage */ }
  }, [selection])

  const starter = useMemo(() => parts && exampleBuild(parts), [parts])
  if (failed) return <main className="wrap"><p role="alert">Компонентите не се заредиха.</p>
    <button className="btn2" onClick={() => { setFailed(false); setAttempt(n => n + 1) }}>Опитай отново</button></main>
  if (!parts) return <main className="wrap"><div className="loading-hero" role="status" aria-label="Зареждане на компоненти" /></main>

  const build = resolveBuild(parts, selection)
  const { ready, total, watts, recommended, missing, conflicts, integrated } = inspectBuild(build)
  const count = Object.keys(build).length
  const required = slots.length - Number(integrated)
  const stale = slots.some(s => selection[s.key] && !build[s.key])
  const full = Object.values(build).find(p => (items[p.id] ?? 0) >= Math.min(99, p.stock) && p.stock > 0)

  function change(next: Selection) {
    setSelection(next)
    setUndo(null)
    setMessage('')
    setAdded(false)
    setPicker(null)
  }

  async function addAll() {
    if (!ready || busy || full || stale || checking.current) return
    const controller = new AbortController()
    checking.current = controller
    setBusy(true)
    setMessage('')
    try {
      const updated = await loadParts(controller.signal)
      if (controller.signal.aborted) return
      if (!updated) {
        setMessage('Не успяхме да проверим наличността. Опитай отново.')
        return
      }
      setParts(updated)
      const fresh = resolveBuild(updated, selection)
      if (!inspectBuild(fresh).ready || Object.keys(fresh).length !== count) {
        setMessage('Някои компоненти са променени. Прегледай избора си преди добавяне.')
        return
      }
      if (slots.some(s => build[s.key]?.price !== fresh[s.key]?.price)) {
        setMessage('Цената е променена. Провери новата сума и потвърди отново.')
        return
      }
      if (addBundle(Object.values(fresh))) setAdded(true)
      else setMessage('Няма достатъчна наличност за целия комплект. Провери количката.')
    } finally {
      checking.current = null
      if (!controller.signal.aborted) setBusy(false)
    }
  }

  return <main className="wrap pc-builder">
    <div className="crumb"><Link to="/">Начало</Link> / PC конфигуратор</div>
    <div className="pc-title">
      <div><h1>PC конфигуратор</h1><p>Избери частите за своя компютър и провери как работят заедно.</p></div>
      {count || stale ? <button className="btn2" disabled={busy} onClick={() => { change({}); setUndo(selection) }}>
        Започни отначало
      </button> : undo ? <button className="btn2" onClick={() => change(undo)}>Възстанови избора</button>
        : starter && <button className="btn2" onClick={() => change(starter)}><Icon name="products"/> Зареди примерна конфигурация</button>}
    </div>

    <div className="pc-columns">
      <section className="pc-list" aria-label="Компоненти">
        {slots.map(({ key, label, category }) => {
          const part = build[key]
          const options = parts.filter(p => p.categories.slug === category && p.stock > 0)
          const warning = conflicts.some(c => c.slots.includes(key))
          const optional = key === 'gpu' && integrated
          return <article key={key} className={'pc-row' + (warning ? ' has-issue' : '')}>
            <Picture part={part} slot={key}/>
            <div className="pc-name">
              <h2>{label}</h2>
              {part ? <Link to={'/product/' + part.slug}>{part.name}</Link>
                : selection[key] ? <small className="pc-warning">Вече не се предлага</small>
                : optional ? <small>По избор · Процесорът има вградена графика</small>
                : <small>{options.length ? 'От ' + money(options[0].price) : 'Няма налични модели'}</small>}
            </div>
            {part && <strong>{money(part.price)}</strong>}
            <div className="pc-buttons">
              <button className="btn2" disabled={busy || (!part && !options.length)}
                aria-label={(part ? 'Смени ' : 'Избери ') + label} onClick={() => setPicker(key)}>
                {!part && <Icon name="plus"/>}{part ? 'Смени' : 'Избери'}
              </button>
              {selection[key] && <button aria-label={'Премахни ' + label} disabled={busy} onClick={() => change({ ...selection, [key]: undefined })}>
                <Icon name="close"/>
              </button>}
            </div>
          </article>
        })}
      </section>

      <aside className="box pc-summary" id="build-summary" aria-label="Твоята конфигурация">
        <h2>Твоята конфигурация</h2>
        <div className="pc-pair"><span>Избрани компоненти</span><strong>{count} / {required}</strong></div>
        <progress value={count} max={required} aria-label="Избрани компоненти" />
        <div className="pc-status" aria-live="polite">
          {conflicts.length || stale ? <div className="pc-warning">
            <strong><Icon name="warning"/> Провери избора си</strong>
            {stale && <p>Премахни или замени липсващите продукти.</p>}
            {conflicts.map(c => <p key={c.message}>{c.message}</p>)}
          </div> : ready ? <strong className="pc-ok"><Icon name="check"/> Основните проверки са успешни</strong>
            : <span>{!count ? 'Започни с процесора или зареди примерна конфигурация.' :
              'Остава да избереш ' + slots.filter(s => missing.includes(s.key)).map(s => s.label.toLowerCase()).join(', ') + '.'}</span>}
        </div>
        <div className="pc-pair"><span>Прогнозна консумация</span><strong>{watts ? watts + ' W' : '—'}</strong></div>
        <div className="pc-pair"><span>Препоръчано захранване</span><strong>{recommended ? recommended + ' W' : '—'}</strong></div>
        <details>
          <summary>Какво проверяваме?</summary>
          <p>Сокет, тип и слотове за RAM, SSD формат, вградена графика, размери, мощност и конектор на видеокартата.</p>
          <p>Към бюджета на процесора и видеокартата добавяме 75 W за останалите части и 25% резерв. Закръгляме нагоре до 50 W и спазваме минимума на видеокартата.</p>
          <p>Оценката е ориентировъчна. Провери версията на BIOS, поддържаните процесори, профилите на паметта и монтажните отстояния при производителя.</p>
        </details>
        <div className="pc-pair pc-total"><span>Общо</span><strong>{money(total)}</strong></div>
        {message && <p role="alert">{message}</p>}
        {added ? <Link className="btn w" to="/cart"><Icon name="cart"/>Към количката</Link> : <>
          {full && <p role="status">Недостатъчна наличност с количеството в количката за {full.name}.</p>}
          <button className="btn w" onClick={addAll} disabled={!ready || stale || !!full || busy}>
            <Icon name="cart"/>{busy ? 'Проверка…' : 'Добави в количката'}
          </button>
        </>}
        <small>Цената е само за компонентите. Не включва сглобяване и доставка.</small>
      </aside>
    </div>
    <a className="pc-mobile-total" href="#build-summary">
      {conflicts.length || stale ? <span><Icon name="warning"/>Провери избора</span> : <span>Преглед ({count}/{required})</span>}
      <strong>{money(total)}</strong><Icon name="next"/>
    </a>
    {picker && <Picker slot={picker} options={parts.filter(p => p.categories.slug === slots.find(s => s.key === picker)?.category)}
      build={build} close={() => setPicker(null)} choose={p => change({ ...selection, [picker]: p.id })} />}
  </main>
}
