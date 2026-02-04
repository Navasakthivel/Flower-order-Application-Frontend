import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import ProtectedRoute from './components/ProtectedRoute';
import DefaultRedirect from './components/DefaultRedirect';

// Pages
import Register from './pages/Register';
import Login from './pages/Login';
import OwnerLogin from './pages/OwnerLogin';
import Products from './pages/Products';
import Cart from './pages/Cart';
import EventAllocation from './pages/EventAllocation';
import Checkout from './pages/Checkout';
import OrderConfirmation from './pages/OrderConfirmation';
import MyOrders from './pages/MyOrders';
import ManageProducts from './pages/ManageProducts';
import OwnerOrders from './pages/OwnerOrders';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: '#fff',
                color: '#333',
                borderRadius: '12px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              },
              success: {
                iconTheme: {
                  primary: '#e11d48',
                  secondary: '#fff',
                },
              },
            }}
          />
          <Routes>
            {/* Public Routes */}
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/owner-login" element={<OwnerLogin />} />

            {/* Protected Customer Routes */}
            <Route path="/products" element={
              <ProtectedRoute>
                <Products />
              </ProtectedRoute>
            } />
            <Route path="/cart" element={
              <ProtectedRoute>
                <Cart />
              </ProtectedRoute>
            } />
            <Route path="/event-allocation" element={
              <ProtectedRoute>
                <EventAllocation />
              </ProtectedRoute>
            } />
            <Route path="/checkout" element={
              <ProtectedRoute>
                <Checkout />
              </ProtectedRoute>
            } />
            <Route path="/order-confirmation" element={
              <ProtectedRoute>
                <OrderConfirmation />
              </ProtectedRoute>
            } />
            <Route path="/my-orders" element={
              <ProtectedRoute>
                <MyOrders />
              </ProtectedRoute>
            } />

            {/* Owner Routes */}
            <Route path="/owner/dashboard" element={<DefaultRedirect />} />
            <Route path="/owner/products" element={
              <ProtectedRoute requireOwner>
                <ManageProducts />
              </ProtectedRoute>
            } />
            <Route path="/owner/orders" element={
              <ProtectedRoute requireOwner>
                <OwnerOrders />
              </ProtectedRoute>
            } />

            {/* Default Route - Smart redirect based on auth state */}
            <Route path="/" element={<DefaultRedirect />} />
            <Route path="*" element={<DefaultRedirect />} />
          </Routes>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;

