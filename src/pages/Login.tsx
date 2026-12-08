import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

const destinationKey = 'alltech.google.return'

function safeDestination(candidate: unknown) {
  if (typeof candidate !== 'string' || !candidate.startsWith('/')) return '/'
  const url = new URL(candidate, window.location.origin)
  return url.origin === window.location.origin ? url.pathname + url.search + url.hash : '/'
}

export function GoogleReturn() {
  const { user, loading } = useAuth()
  const [from] = useState(() => safeDestination(sessionStorage.getItem(destinationKey)))
  if (loading) return <main className="account-shell" role="status">Завършване на входа…</main>
  return user ? <Navigate to={from} replace /> :
    <Navigate to="/login" replace state={{ from, googleError: true }} />
}

export default function Login({ register = false }: { register?: boolean }) {
  const { signIn, signUp, user } = useAuth()
  const { state } = useLocation()
  const from = safeDestination(state?.from)
  const [show, setShow] = useState(false)
  const [error, setError] = useState(state?.googleError ? 'Входът с Google не беше завършен. Можеш да опиташ отново.' : '')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  if (user) return <Navigate to={from} replace />

  async function google() {
    setError('')
    setNotice('')
    setBusy(true)
    try {
      const response = await fetch(import.meta.env.VITE_SUPABASE_URL + '/auth/v1/settings', {
        headers: { apikey: import.meta.env.VITE_SUPABASE_ANON_KEY },
      })
      if (!response.ok) throw new Error()
      const settings = await response.json()
      if (!settings.external?.google) {
        setError('Входът с Google още не е активиран. Можеш да продължиш с имейл.')
        return
      }
      sessionStorage.setItem(destinationKey, from)
      const result = await supabase.auth.signInWithOAuth({
        provider: 'google', options: { redirectTo: window.location.origin + '/auth/return' },
      })
      if (result.error) throw result.error
    } catch { setError('Входът с Google не успя. Опитай отново.') }
    finally { setBusy(false) }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    const email = String(values.get('email')).trim()
    const password = String(values.get('password'))
    const name = String(values.get('name') ?? '').trim()
    setError('')
    setNotice('')
    if (register && !name) return setError('Въведи име и фамилия.')
    if (!email || !(form.elements.namedItem('email') as HTMLInputElement).validity.valid) return setError('Въведи валиден имейл адрес.')
    if (!password) return setError('Въведи паролата си.')
    if (register && password.length < 8) return setError('Паролата трябва да е поне 8 символа.')
    if (register && password !== values.get('repeat')) return setError('Двете пароли не съвпадат.')
    setBusy(true)
    try {
      const failure = register ? await signUp(email, password, name) : await signIn(email, password)
      if (failure) setError(failure)
      else if (register) setNotice('Провери пощата си за потвърждение на регистрацията.')
    } catch { setError('Връзката прекъсна. Опитай отново.') }
    finally { setBusy(false) }
  }

  return <main className="account-shell"><section className="account-card">
    <img className="account-logo" src="/alltech-logo.svg" alt="AllTech" />
    <h1>{register ? 'Създай профил' : 'Вход в профила'}</h1>
    <p className="account-intro">{from === '/checkout' ? 'Влез, за да завършиш поръчката си.' : 'Твоите поръчки и любими продукти на едно място.'}</p>
    <button className="google-login" type="button" disabled={busy} onClick={google}>
      <svg viewBox="0 0 48 48" width="21" height="21" aria-hidden="true"><path fill="#4285f4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.5 9.5 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15z"/><path fill="#34a853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1c-1.8 1.2-4.1 1.9-6.9 1.9-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20.4 20.4 0 0 0 24 44z"/><path fill="#fbbc05" d="M12.6 27.5a12 12 0 0 1 0-7V15H5.8a20 20 0 0 0 0 17.8z"/><path fill="#ea4335" d="M24 12.1c3 0 5.6 1 7.7 3l5.8-5.8A19.4 19.4 0 0 0 24 4 20.4 20.4 0 0 0 5.8 15l6.8 5.5C14.2 15.7 18.7 12.1 24 12.1z"/></svg>
      Продължи с Google
    </button>
    <div className="account-divider">или с имейл</div>
    <form onSubmit={submit} noValidate>
      {register && <label>Име и фамилия<input name="name" autoComplete="name" required /></label>}
      <label>Имейл<input name="email" type="email" autoComplete="email" placeholder="name@example.com" required /></label>
      <label>Парола<span className="password-field"><input name="password" type={show ? 'text' : 'password'} autoComplete={register ? 'new-password' : 'current-password'} placeholder={register ? 'Поне 8 символа' : undefined} required />
        <button type="button" aria-label="Показване на паролата" aria-pressed={show} onClick={() => setShow(!show)}>{show ? 'Скрий' : 'Покажи'}</button>
      </span></label>
      {register && <label>Повтори паролата<input name="repeat" type={show ? 'text' : 'password'} autoComplete="new-password" required /></label>}
      {error && <p className="account-error" role="alert">{error}</p>}
      {!register && <Link className="more" to="/forgot-password">Забравена парола?</Link>}
      {notice && <p role="status">{notice}</p>}
      <button className="btn" disabled={busy}>{busy ? 'Изчакай…' : register ? 'Създай профил' : 'Вход'}</button>
    </form>
    <p className="account-switch">{register ? 'Вече имаш профил?' : 'Нямаш профил?'} <Link to={register ? '/login' : '/register'} state={{from}}>{register ? 'Вход' : 'Регистрация'}</Link></p>
  </section></main>
}
