import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, ArrowLeft } from 'lucide-react';
import './PaymentSuccess.css';

export default function PaymentSuccess() {
  const location = useLocation();
  const navigate = useNavigate();
  const product = location.state?.product;

  const handleBack = () => navigate('/');

  return (
    <motion.div
      className="payment-success-page"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.5 }}
    >
      <div className="success-card">
        <CheckCircle size={96} className="success-icon" />
        <h1 className="success-title">Payment Successful!</h1>
        {product && (
          <div className="product-summary">
            <p><strong>Product:</strong> {product.name}</p>
            <p><strong>Price:</strong> ₹{product.discountedPrice || product.price}</p>
          </div>
        )}
        <p className="success-message">
          Your order has been placed and will be processed shortly. Thank you for shopping with Vantage!
        </p>
        <button className="back-btn" onClick={handleBack}>
          <ArrowLeft size={20} /> Back to Store
        </button>
      </div>
    </motion.div>
  );
}
