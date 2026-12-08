import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Profile.css'

const roles = { customer: 'Клиент', manager: 'Мениджър', admin: 'Администратор' }

const icons = {
  orders: 'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10 M7.5 4.5l9 5',
  favorites: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z',
  products: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  list: 'M5 3h14v18H5z M8 8h8 M8 12h8 M8 16h5',
  next: 'm9 6 6 6-6 6',
  logout: 'M10 3H4v18h6 M9 12h12 M16 7l5 5-5 5',
}

function Icon({ name }: { name: keyof typeof icons }) {
  return <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={icons[name]} /></svg>
}

function AccountLink({ to, icon, title, detail }: {
  to: string
  icon: keyof typeof icons
  title: string
  detail: string
}) {
  return (
    <Link className="account-link" to={to}>
      <span className="account-icon"><Icon name={icon} /></span>
      <span><strong>{title}</strong><small>{detail}</small></span>
      <Icon name="next" />
    </Link>
  )
}

export default function Profile() {
  const { user, profile, signOut, isStaff } = useAuth()
  const name = profile?.full_name?.trim()
  const initials = name?.split(/\s+/).slice(0, 2).map(part => part[0]).join('') || user?.email?.[0]

  return (
    <main className="wrap account-page">
      <h1>Моят профил</h1>
      <div className="account-grid">
        <section className="account-card">
          <div className="account-identity">
            <span className="account-avatar" aria-hidden="true">{initials?.toLocaleUpperCase('bg')}</span>
            <div><h2>{name || 'Моят акаунт'}</h2>{profile && <span>{roles[profile.role]}</span>}</div>
          </div>
          <div className="account-details">
            <h3>Данни за контакт</h3>
            <dl>
              <dt>Имейл</dt><dd>{user?.email || 'Няма посочен имейл'}</dd>
              <dt>Телефон</dt><dd>{profile?.phone || 'Няма посочен телефон'}</dd>
            </dl>
            <button type="button" className="account-exit" onClick={signOut}><Icon name="logout" />Изход от профила</button>
          </div>
        </section>
        <div className="account-sections">
          <section className="account-panel">
            <h2>Моите покупки</h2>
            <AccountLink to="/orders" icon="orders" title="Моите поръчки" detail="Виж историята и статуса на поръчките си." />
            <AccountLink to="/favorites" icon="favorites" title="Любими продукти" detail="Разгледай продуктите, които си запазил." />
          </section>
          {isStaff && !profile?.is_blocked && (
            <section className="account-panel">
              <h2>Управление на магазина</h2>
              <AccountLink to="/admin/products" icon="products" title="Управление на продукти" detail="Преглед и редактиране на каталога." />
              <AccountLink to="/admin/orders" icon="list" title="Управление на поръчки" detail="Преглед и обработка на поръчките." />
            </section>
          )}
        </div>
      </div>
    </main>
  )
}
