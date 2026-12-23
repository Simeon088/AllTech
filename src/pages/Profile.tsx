import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Icon, { type IconName } from '../components/Icon'
import './Profile.css'

const roles = { customer: 'Клиент', manager: 'Мениджър', admin: 'Администратор' }

function AccountLink({ to, icon, title, detail }: {
  to: string
  icon: IconName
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
