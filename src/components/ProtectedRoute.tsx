import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ role }: { role?: 'staff' | 'admin' }) {
  const { user, profile, loading, isStaff, isAdmin } = useAuth()
  const location = useLocation()

  if (loading) return <p>Зареждане...</p>
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />
  if (role === 'staff' && (!isStaff || profile?.is_blocked || profile?.id !== user.id)) return <Navigate to="/" replace />
  if (role === 'admin' && !isAdmin) return <Navigate to="/" replace />

  return <Outlet />
}