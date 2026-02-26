import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Trash2, Plus, Minus, ArrowLeft, ShoppingBag, CreditCard } from 'lucide-react';
import { useCart } from '../context/CartContext';
import './Cart.css';
import productImgPlaceholder from '../assets/product-placeholder.jpeg';

const Cart = () => {
  const navigate = useNavigate();
  const { cartItems, removeFromCart, updateQuantity, getCartTotal, clearCart } = useCart();

  const handleCheckout = () => {
    if (cartItems.length === 0) return;
    // For simplicity, we navigate to payment with the first item or handle multiple
    // But usually, payment might take the whole cart. 
    // The current payment page seems to take a single product.
    // I will pass the cart items or just the total.
    navigate('/payment', { state: { cart: cartItems, total: getCartTotal() } });
  };

  return (
    <div className="cart-container">
      <motion.nav 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="cart-nav"
      >
        <button onClick={() => navigate('/')} className="back-btn">
          <ArrowLeft size={20} /> Back to Home
        </button>
        <h1 className="cart-title">Your Shopping Cart</h1>
      </motion.nav>

      <div className="cart-content">
        {cartItems.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="empty-cart"
          >
            <ShoppingBag size={80} className="empty-icon" />
            <h2>Your cart is empty</h2>
            <p>Looks like you haven't added anything yet.</p>
            <button onClick={() => navigate('/')} className="btn-primary">
              Start Shopping
            </button>
          </motion.div>
        ) : (
          <div className="cart-grid">
            <div className="cart-items-list">
              {cartItems.map((item, idx) => {
                const isBrand = item.category === 'Brand New' || item.condition === 'New';
                const hasDiscount = isBrand && item.discountedPrice && item.discountedPrice < item.price;
                const price = hasDiscount ? item.discountedPrice : (item.price || item.currentPrice || 0);

                return (
                  <motion.div 
                    key={item._id || item.id || idx}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="cart-item"
                  >
                    <div className="item-image">
                      <img 
                        src={item.images && item.images.length > 0 ? `http://localhost:3000${item.images[0]}` : productImgPlaceholder} 
                        alt={item.name} 
                      />
                    </div>
                    <div className="item-details">
                      <div className="item-header">
                        <div>
                          <p className="item-brand">{item.brand}</p>
                          <h3 className="item-name">{item.name}</h3>
                        </div>
                        <button onClick={() => removeFromCart(item._id || item.id)} className="remove-btn">
                          <Trash2 size={18} />
                        </button>
                      </div>
                      
                      <div className="item-footer">
                        <div className="quantity-controls">
                          <button onClick={() => updateQuantity(item._id || item.id, (item.quantity || 1) - 1)}>
                            <Minus size={16} />
                          </button>
                          <span>{item.quantity || 1}</span>
                          <button onClick={() => updateQuantity(item._id || item.id, (item.quantity || 1) + 1)}>
                            <Plus size={16} />
                          </button>
                        </div>
                        <div className="item-price">
                          &#8377;{(price * (item.quantity || 1)).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
              
              <button onClick={clearCart} className="clear-cart-btn">
                Clear All Items
              </button>
            </div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="cart-summary"
            >
              <h3>Order Summary</h3>
              <div className="summary-row">
                <span>Subtotal</span>
                <span>&#8377;{getCartTotal().toLocaleString()}</span>
              </div>
              <div className="summary-row">
                <span>Shipping</span>
                <span className="free-shipping">FREE</span>
              </div>
              <div className="summary-row total">
                <span>Total</span>
                <span>&#8377;{getCartTotal().toLocaleString()}</span>
              </div>
              
              <button onClick={handleCheckout} className="checkout-btn">
                <CreditCard size={20} /> Proceed to Checkout
              </button>
              
              <div className="secure-checkout">
                <span>Secure Checkout powered by Stripe</span>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
