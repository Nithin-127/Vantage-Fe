import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { XCircle, ArrowLeft } from 'lucide-react';
import './PaymentFailure.css';

export default function PaymentFailure() {
  const location = useLocation();
  const navigate = useNavigate();
  const message = location.state?.message || 'Something went wrong during payment.';

  const handleBack = () => navigate('/');

  return (
    <motion.div
      className="payment-failure-page"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.5 }}
    >
      <div className="failure-card">
        <XCircle size={96} className="failure-icon" />
        <h1 className="failure-title">Payment Failed</h1>
        <p className="failure-message">{message}</p>
        <button className="back-btn" onClick={handleBack}>
          <ArrowLeft size={20} /> Back to Store
        </button>
      </div>
    </motion.div>
  );
}
