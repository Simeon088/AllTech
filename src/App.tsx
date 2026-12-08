import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Login, { GoogleReturn } from './pages/Login'
import Register from './pages/Register'
import PasswordRecovery from './pages/PasswordRecovery'
import Profile from './pages/Profile'
import Catalog from './pages/Catalog'
import ProductPage from './pages/ProductPage'
import Cart from './pages/Cart'
import { Favorites, Compare } from './pages/Collections'
import { AdminProducts, ProductEditor } from './pages/AdminProducts'
import Checkout from './pages/Checkout'
import Orders, { OrderDetails } from './pages/Orders'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/auth/return" element={<GoogleReturn />} />
        <Route path="/forgot-password" element={<PasswordRecovery key="request" />} />
        <Route path="/reset-password" element={<PasswordRecovery key="reset" reset />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/catalog" element={<Catalog />} />
        <Route path="/product/:slug" element={<ProductPage />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/compare" element={<Compare />} />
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

