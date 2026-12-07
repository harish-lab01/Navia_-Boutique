import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { ProtectedRoute, AdminRoute, GuestRoute } from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import Shop from './pages/shop/Shop';
import ProductDetail from './pages/shop/ProductDetail';
import Cart from './pages/shop/Cart';
import Checkout from './pages/shop/Checkout';
import OrderConfirmation from './pages/shop/OrderConfirmation';
import Orders from './pages/shop/Orders';
import OrderDetail from './pages/shop/OrderDetail';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProducts from './pages/admin/AdminProducts';
import AdminProductForm from './pages/admin/AdminProductForm';
import AdminOrders from './pages/admin/AdminOrders';
import AdminOrderDetail from './pages/admin/AdminOrderDetail';
import AdminUsers from './pages/admin/AdminUsers';

function AppLayout({ children, hideFooter = false }) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
      {!hideFooter && <Footer />}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                fontFamily: 'Inter, sans-serif',
                fontSize: '14px',
                borderRadius: '0px',
                border: '1px solid #E8E2DA',
                boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
              },
              success: { iconTheme: { primary: '#C9A96E', secondary: '#fff' } },
            }}
          />

          <Routes>
            {/* Public routes */}
            <Route path="/" element={<AppLayout><Home /></AppLayout>} />
            <Route path="/shop" element={<AppLayout><Shop /></AppLayout>} />
            <Route path="/product/:id" element={<AppLayout><ProductDetail /></AppLayout>} />

            {/* Auth routes (guests only) */}
            <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
            <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
            <Route path="/forgot-password" element={<GuestRoute><ForgotPassword /></GuestRoute>} />
            <Route path="/reset-password" element={<GuestRoute><ResetPassword /></GuestRoute>} />

            {/* Protected customer routes */}
            <Route path="/cart" element={<ProtectedRoute><AppLayout><Cart /></AppLayout></ProtectedRoute>} />
            <Route path="/checkout" element={<ProtectedRoute><AppLayout hideFooter><Checkout /></AppLayout></ProtectedRoute>} />
            <Route path="/order-confirmation/:id" element={<ProtectedRoute><AppLayout hideFooter><OrderConfirmation /></AppLayout></ProtectedRoute>} />
            <Route path="/orders" element={<ProtectedRoute><AppLayout><Orders /></AppLayout></ProtectedRoute>} />
            <Route path="/orders/:id" element={<ProtectedRoute><AppLayout><OrderDetail /></AppLayout></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><AppLayout><Dashboard /></AppLayout></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><AppLayout><Profile /></AppLayout></ProtectedRoute>} />

            {/* Admin routes */}
            <Route path="/admin" element={<AdminRoute><AppLayout hideFooter><AdminDashboard /></AppLayout></AdminRoute>} />
            <Route path="/admin/products" element={<AdminRoute><AppLayout hideFooter><AdminProducts /></AppLayout></AdminRoute>} />
            <Route path="/admin/products/new" element={<AdminRoute><AppLayout hideFooter><AdminProductForm /></AppLayout></AdminRoute>} />
            <Route path="/admin/products/edit/:id" element={<AdminRoute><AppLayout hideFooter><AdminProductForm /></AppLayout></AdminRoute>} />
            <Route path="/admin/orders" element={<AdminRoute><AppLayout hideFooter><AdminOrders /></AppLayout></AdminRoute>} />
            <Route path="/admin/orders/:id" element={<AdminRoute><AppLayout hideFooter><AdminOrderDetail /></AppLayout></AdminRoute>} />
            <Route path="/admin/users" element={<AdminRoute><AppLayout hideFooter><AdminUsers /></AppLayout></AdminRoute>} />

            {/* 404 */}
            <Route path="*" element={
              <AppLayout>
                <div className="pt-16 min-h-screen flex items-center justify-center">
                  <div className="text-center">
                    <p className="font-serif text-6xl text-[#E8E2DA] mb-6">404</p>
                    <h1 className="font-serif text-2xl text-[#1A1A1A] mb-3">Page Not Found</h1>
                    <p className="text-[#9A9A9A] mb-6">The page you're looking for doesn't exist.</p>
                    <a href="/" className="btn-gold px-8 py-3 inline-block text-sm tracking-widest uppercase">Go Home</a>
                  </div>
                </div>
              </AppLayout>
            } />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
