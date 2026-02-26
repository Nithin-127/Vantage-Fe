import React, { useState, useEffect } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import { useLocation, useNavigate } from "react-router-dom";
import CheckoutForm from "./CheckoutForm";
import "./Payment.css";

// Make sure to call loadStripe outside of a component’s render to avoid
// recreating the Stripe object on every render.
// This is your test publishable API key.
const stripePromise = loadStripe("pk_test_51SnkvIRzGyc5WGuhAvtg7IbviX7FKP8lFkRNYGYFelx8SIjNq4qwSEargYHwRetkPQJYPZrx7fnO64zMF5G99JL800PLtOLoPN");

export default function Payment() {
  const [clientSecret, setClientSecret] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
  const product = location.state?.product;

  useEffect(() => {
    if (!product) {
      navigate("/");
      return;
    }

    const priceToCalculate = product.discountedPrice || product.price || 0;

    // Create PaymentIntent as soon as the page loads
    fetch("http://localhost:3000/api/payments/create-payment-intent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: [{ id: product._id }], price: priceToCalculate }),
    })
      .then((res) => res.json())
      .then((data) => setClientSecret(data.clientSecret));
  }, [product, navigate]);

  const appearance = {
    theme: 'stripe',
  };
  const options = {
    clientSecret,
    appearance,
  };

  return (
    <div className="payment-page-container">
      <h2>Vantage Secure Checkout</h2>
      {product && (
        <div className="order-summary-box">
          <p><strong>Item:</strong> {product.name}</p>
          <p><strong>Total Price:</strong> &#8377;{product.discountedPrice || product.price}</p>
        </div>
      )}

      {clientSecret && (
        <Elements options={options} stripe={stripePromise}>
          <CheckoutForm />
        </Elements>
      )}
    </div>
  );
}
