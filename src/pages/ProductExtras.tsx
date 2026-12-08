import { useEffect, useState, type ClipboardEvent, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'

type Spec = { id: number; name: string; value: string }
type Photo = { id: number; url: string; is_main: boolean; sort_order: number }

function checkPhotoUrl(url: string, line: number) {
  return new Promise<void>((resolve, reject) => {
    const image = new Image()
    const fail = () => {
      window.clearTimeout(timer)
      reject(new Error(`Снимката на ред ${line} не се зареди. Провери директния линк.`))
    }
    const timer = window.setTimeout(fail, 15000)
    image.onerror = fail
    image.onload = () => {
      window.clearTimeout(timer)
      resolve()
    }
    image.src = url
  })
}

export function ProductExtras({id}: {id: number}) {
  const [specs,setSpecs] = useState<Spec[]>([])
  const [photos,setPhotos] = useState<Photo[]>([])
  const [ready,setReady] = useState(false)
  const [revision,reload] = useState(0)
  const [busy,setBusy] = useState(false)
  const [message,setMessage] = useState('')
  useEffect(() => {
    const request = new AbortController()
    Promise.all([
      supabase.from('product_specs').select('id,name,value').eq('product_id',id).order('sort_order').order('id').abortSignal(request.signal),
      supabase.from('product_images').select('id,url,is_main,sort_order').eq('product_id',id).order('is_main',{ascending:false}).order('sort_order').order('id').abortSignal(request.signal),
    ]).then(([s,p]) => {
      if (request.signal.aborted) return
      if (s.error || p.error) setMessage('Снимките или характеристиките не можаха да се заредят.')
      else {setSpecs(s.data); setPhotos(p.data); setReady(true)}
    })
    return () => request.abort()
  },[id,revision])
  async function run(action: () => Promise<void>, successMessage = 'Запазено.') {
    if (busy) return
    setBusy(true)
    try {await action(); setMessage(successMessage)}
    catch (error) {setMessage(error && typeof error === 'object' && 'message' in error ? String(error.message) : 'Записът не успя.')}
    finally {reload(v=>v+1); setBusy(false)}
  }
  function saveSpec(event: FormEvent<HTMLFormElement>, spec?: Spec) {
    event.preventDefault()
    const form=event.currentTarget, data=new FormData(form)
    const name=String(data.get('name')).trim(), value=String(data.get('value')).trim()
    if (!name || !value) return setMessage('Попълни име и стойност.')
    void run(async () => {
      const result = spec ? await supabase.from('product_specs').update({name,value}).eq('id',spec.id)
        .eq('name',spec.name).eq('value',spec.value).select('id').single()
        : await supabase.from('product_specs').insert({product_id:id,name,value})
      if (result.error) throw result.error
      if (!spec) form.reset()
    })
  }
  function uploadPhoto(file: File, onSaved?: () => void) {
    if (!file.size) return setMessage('Снимката е празна.')
    const extension = {'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[file.type]
    if (!extension) return setMessage('Избери JPEG, PNG или WebP.')
    void run(async () => {
      setMessage('Качване на снимката…')
      const storage=supabase.storage.from('product-images')
      const path=id + '/' + crypto.randomUUID() + '.' + extension
      const uploaded=await storage.upload(path,file)
      if (uploaded.error) throw uploaded.error
      const {data,error}=await supabase.from('product_images').insert({product_id:id,url:storage.getPublicUrl(path).data.publicUrl,is_main:!photos.length}).select('id,url,is_main,sort_order').single()
      if (error) {
        if (error.code) await storage.remove([path])
        throw error
      }
      setPhotos(current => [...current, data])
      onSaved?.()
    }, 'Снимката е добавена към продукта.')
  }
  function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const file = new FormData(form).get('photo')
    if (file instanceof File) uploadPhoto(file, () => form.reset())
  }
  function pastePhoto(event: ClipboardEvent<HTMLTextAreaElement>) {
    event.preventDefault()
    if (busy || !ready) return
    const images = Array.from(event.clipboardData.files).filter(file => file.type.startsWith('image/'))
    if (!images.length) return setMessage('Копирай изображение или екранна снимка и опитай отново.')
    if (images.length > 1) return setMessage('Поставяй по една снимка наведнъж.')
    uploadPhoto(images[0])
  }
  function addLinks(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const lines = String(new FormData(form).get('links') ?? '').split(/\r?\n/)
    void run(async () => {
      const seen = new Set(photos.map(photo => photo.url))
      const links: { url: string; line: number }[] = []
      for (const [index, raw] of lines.entries()) {
        const value = raw.trim()
        if (!value) continue
        const url = URL.canParse(value) ? new URL(value) : null
        if (url?.protocol !== 'https:' || url.username || url.password) {
          throw new Error(`На ред ${index + 1} въведи публичен HTTPS линк към снимката.`)
        }
        if (seen.has(url.href)) continue
        seen.add(url.href)
        links.push({ url: url.href, line: index + 1 })
      }
      if (!links.length) throw new Error('Въведи поне един нов линк към снимка.')
      setMessage('Проверявам снимките…')
      await Promise.all(links.map(link => checkPhotoUrl(link.url, link.line)))
      const firstOrder = Math.max(0, ...photos.map(photo => photo.sort_order)) + 1
      const rows = links.map(({ url }, index) => ({
        product_id: id, url, sort_order: firstOrder + index, is_main: !photos.length && index === 0,
      }))
      const { data, error } = await supabase.from('product_images').insert(rows).select('id,url,is_main,sort_order')
      if (error) throw error
      setPhotos(current => [...current, ...data])
      form.reset()
    }, 'Снимките са добавени към продукта.')
  }
  function choose(photo: Photo) {
    void run(async () => {
      const previous=photos.filter(p=>p.is_main && p.id!==photo.id)
      const chosen=await supabase.from('product_images').update({is_main:true, sort_order:Math.min(0,...photos.map(p=>p.sort_order))-1})
        .eq('product_id',id).eq('id',photo.id).select('id').single()
      if (chosen.error) throw chosen.error
      if (previous.length) {
        const {error}=await supabase.from('product_images').update({is_main:false}).eq('product_id',id).in('id',previous.map(p=>p.id))
        if (error) throw error
      }
    })
  }
  function removePhoto(photo: Photo, number: number) {
    if (!window.confirm(`Да премахна ли снимка ${number} от този продукт?`)) return
    void run(async () => {
      const { error } = await supabase.from('product_images').delete()
        .eq('product_id', id).eq('id', photo.id).select('id').single()
      if (error) throw new Error('Премахването не е потвърдено. Провери списъка със снимки.')

      const remaining = photos.filter(item => item.id !== photo.id)
      setPhotos(remaining)
      if (photo.is_main && remaining.length && !remaining.some(item => item.is_main)) {
        const { error: primaryError } = await supabase.from('product_images').update({ is_main: true })
          .eq('product_id', id).eq('id', remaining[0].id).select('id').single()
        if (primaryError) throw new Error('Снимката е премахната. Избери нова основна снимка.')
      }
    }, 'Снимката е премахната от продукта.')
  }
  return <section className="box product-extras">
    {message && <p role="status">{message}</p>}
    <fieldset disabled={busy || !ready}><legend>Технически характеристики</legend>
      {[...specs,undefined].map(s=><form className="spec-form" key={s ? s.id + s.name + s.value : 'new'} onSubmit={e=>saveSpec(e,s)}>
        <input aria-label="Характеристика" placeholder="Характеристика" name="name" required defaultValue={s?.name}/>
        <input aria-label="Стойност" placeholder="Стойност" name="value" required defaultValue={s?.value}/>
        <button className="btn2">{s ? 'Запази' : 'Добави'}</button>
      </form>)}
    </fieldset>
    <fieldset disabled={busy || !ready}><legend>Снимки</legend>
      <div className="photo-options">{photos.map((p,i)=><div key={p.id}><img src={p.url} alt={'Снимка '+(i+1)}/>
        <button className="btn2" disabled={i===0 && photos.filter(p=>p.is_main).length===1 && p.is_main} onClick={()=>choose(p)}>
          {i===0 && p.is_main ? 'Основна снимка' : 'Направи основна'}</button>
        <button type="button" className="photo-remove" aria-label={'Премахни снимка '+(i+1)} onClick={()=>removePhoto(p,i+1)}>
          Премахни снимката</button></div>)}</div>
      <div className="photo-links">
        <label htmlFor="photo-paste">Постави снимка</label>
        <textarea id="photo-paste" rows={2} placeholder="Щракни тук и натисни Ctrl+V, за да качиш снимката." onPaste={pastePhoto} value="" onChange={() => {}} />
      </div>
      <form className="photo-links" onSubmit={addLinks}>
        <label htmlFor="photo-links">Добавяне чрез линк</label>
        <small id="photo-links-help">Постави директните адреси на снимките, по един на ред.</small>
        <textarea id="photo-links" name="links" aria-describedby="photo-links-help" rows={3} placeholder="https://…" required />
        <button className="btn2">Добави от линкове</button>
      </form>
      <form className="spec-form" onSubmit={upload}><input type="file" name="photo" aria-label="Избери снимка" accept="image/jpeg,image/png,image/webp" required/><button className="btn2">Качи снимка</button></form>
    </fieldset>
  </section>
}
