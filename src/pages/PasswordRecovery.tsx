import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

export default function PasswordRecovery({ reset = false }: { reset?: boolean }) {
  const { user, loading } = useAuth()
  const [message, setMessage] = useState('')
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    if (!form.checkValidity()) return setMessage(reset ? 'Въведи парола с поне 8 символа.' : 'Въведи валиден имейл адрес.')
    if (reset && values.get('password') !== values.get('repeat')) return setMessage('Двете пароли не съвпадат.')
    setBusy(true)
    try {
      const { error } = reset
        ? await supabase.auth.updateUser({ password: String(values.get('password')) })
        : await supabase.auth.resetPasswordForEmail(String(values.get('email')).trim(), { redirectTo: window.location.origin + '/reset-password' })
      if (error) throw error
      setDone(true)
      setMessage(reset ? 'Новата парола е запазена.' : 'Ако има профил с този имейл, ще получиш връзка за нова парола.')
    } catch { setMessage('Заявката не успя. Опитай отново след малко.') }
    finally { setBusy(false) }
  }
  return <main className="account-shell"><section className="account-card">
    <h1>{reset ? 'Нова парола' : 'Забравена парола'}</h1>
    <p className="account-intro">{reset ? 'Избери парола с поне 8 символа.' : 'Въведи имейла, с който си регистриран в AllTech.'}</p>
    {reset && loading ? <p>Зареждане…</p> : reset && !user ? <Link className="more" to="/forgot-password">Поискай нова връзка за възстановяване</Link> :
      !done && <form onSubmit={submit} noValidate>
        {reset ? <><label>Нова парола<input name="password" type="password" autoComplete="new-password" required minLength={8}/></label>
          <label>Повтори паролата<input name="repeat" type="password" autoComplete="new-password" required/></label></>
          : <label>Имейл<input name="email" type="email" autoComplete="email" required/></label>}
        <button className="btn" disabled={busy}>{busy ? 'Изчакай…' : reset ? 'Запази паролата' : 'Изпрати връзка'}</button>
      </form>}
    {message && <p role="status">{message}</p>}
    <p className="account-switch"><Link to={reset && done ? '/profile' : '/login'}>{reset && done ? 'Моят профил' : 'Към входа'}</Link></p>
  </section></main>
}
