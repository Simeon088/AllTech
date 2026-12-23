import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import PasswordRecovery from './pages/PasswordRecovery'
import Profile from './pages/Profile'
import Catalog from './pages/Catalog'
import ProductPage from './pages/ProductPage'
import Cart from './pages/Cart'
import { Favorites } from './pages/Collections'
import ComparisonProvider from './context/ComparisonProvider'
import { AdminProducts, ProductEditor } from './pages/AdminProducts'
import Checkout from './pages/Checkout'
import Orders, { OrderDetails } from './pages/Orders'
import StoreInfo from './pages/StoreInfo'
import { lazy, Suspense } from 'react'

const Configurator = lazy(() => import('./pages/Configurator'))
const Compare = lazy(() => import('./pages/Compare'))

export default function App() {
  return (
    <Routes>
      <Route element={<ComparisonProvider><Layout /></ComparisonProvider>}>
        <Route path="/" element={<Home />} />
        <Route path="/auth/return" element={<Navigate to="/login" replace />} />
        <Route path="/forgot-password" element={<PasswordRecovery key="request" />} />
        <Route path="/reset-password" element={<PasswordRecovery key="reset" reset />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/register/firebase" element={<Navigate to="/register" replace />} />
        <Route path="/catalog" element={<Catalog />} />
        <Route path="/configurator" element={<Suspense fallback={<main className="wrap" role="status">Зареждане…</main>}><Configurator /></Suspense>} />
        <Route path="/product/:slug" element={<ProductPage />} />
        <Route path="/cart" element={<Cart />} />
        {(['delivery', 'contacts', 'faq', 'about', 'terms', 'privacy'] as const).map(page =>
          <Route key={page} path={page} element={<StoreInfo page={page} />} />
        )}
        <Route path="*" element={<StoreInfo />} />
        <Route path="/compare" element={<Suspense fallback={<main className="wrap" role="status">Зареждане…</main>}><Compare /></Suspense>} />
        <Route element={<ProtectedRoute role="staff" />}>
          <Route path="/admin/products" element={<AdminProducts />} />
          <Route path="/admin/products/:id" element={<ProductEditor />} />
          <Route path="/admin/orders" element={<Orders staff />} />
          <Route path="/admin/orders/:id" element={<OrderDetails staff />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/orders/:id" element={<OrderDetails />} />
          <Route path="/orders/:id/confirmation" element={<OrderDetails confirmation />} />
        </Route>
      </Route>
    </Routes>
  )
}

