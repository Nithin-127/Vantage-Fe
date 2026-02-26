import React, { useState } from "react";
import {
  PaymentElement,
  useStripe,
  useElements
} from "@stripe/react-stripe-js";
import { useNavigate, useLocation } from "react-router-dom";
import "./Payment.css";

export default function CheckoutForm() {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const location = useLocation();

  const [message, setMessage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) {
      // Stripe.js hasn't yet loaded.
      return;
    }

    setIsLoading(true);

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: 'if_required', 
    });

    if (error) {
      // Payment failed – navigate to failure page with error details
      navigate('/payment-failure', { state: { message: error.message } });
    } else if (paymentIntent && paymentIntent.status === 'succeeded') {
      // Payment succeeded – navigate to success page with product info
      navigate('/payment-success', { state: { product: location.state?.product } });
    } else {
      // Unexpected state – treat as failure
      navigate('/payment-failure', { state: { message: "An unexpected error occurred." } });
    }

    setIsLoading(false);
  };

  return (
    <form id="payment-form" onSubmit={handleSubmit} className="vantage-payment-form">
      <h3>Complete your order</h3>
      <div className="payment-element-box">
        <PaymentElement id="payment-element" options={{ layout: "tabs" }} />
      </div>
      <button disabled={isLoading || !stripe || !elements} id="submit" className="payment-submit-btn">
        <span id="button-text">
          {isLoading ? <div className="spinner" id="spinner">Processing...</div> : "Pay now"}
        </span>
      </button>
      {/* Show any error or success messages */}
      {message && <div id="payment-message" className="payment-error-alert">{message}</div>}
    </form>
  );
}
