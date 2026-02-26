import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Login from './Login';
import AdminDashboard from './pages/AdminDashboard';
import SellerAuth from './pages/SellerAuth';
import BrandAuth from './pages/BrandAuth';
import Profile from './pages/Profile';
import AddProduct from './pages/AddProduct';
import Payment from './pages/Payment';
import NewParts from './pages/NewParts';
import PreownedParts from './pages/PreownedParts';
import ProductDetails from './pages/ProductDetails';
import PaymentSuccess from './pages/PaymentSuccess';
import PaymentFailure from './pages/PaymentFailure';
import Cart from './pages/Cart';
import './pages/Responsive.css';
import { CartProvider } from './context/CartContext';

import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <CartProvider>
      <Toaster position="top-center" reverseOrder={false} />
      <BrowserRouter>
        <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/seller-login" element={<SellerAuth />} />
        <Route path="/brand-login" element={<BrandAuth />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/add-product" element={<AddProduct />} />
        <Route path="/payment" element={<Payment />} />
        <Route path="/new-parts" element={<NewParts />} />
        <Route path="/preowned-parts" element={<PreownedParts />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/payment-success" element={<PaymentSuccess />} />
        <Route path="/payment-failure" element={<PaymentFailure />} />
      </Routes>
    </BrowserRouter>
  </CartProvider>
  );
}

export default App;
