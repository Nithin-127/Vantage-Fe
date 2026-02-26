import React, { useState, useEffect } from 'react';
import { useLocation, useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ShoppingCart, Star, Shield, Zap, Truck, AlertCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';
import './Home.css';
import productImgPlaceholder from '../assets/product-placeholder.jpeg';

const ProductDetails = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(location.state?.product || null);
  const [loading, setLoading] = useState(!product);
  const [mainImage, setMainImage] = useState(null);

  // Generate some fake reviews for visual completeness
  const fakeReviews = [
    { id: 1, user: "Alex Gaming", rating: 5, date: "2 days ago", comment: "Absolutely phenomenal product! Runs cool even under heavy workload." },
    { id: 2, user: "TechEnthusiast99", rating: 4, date: "1 week ago", comment: "Great value for the price. The packaging was a bit dented, but the hardware is pristine." },
    { id: 3, user: "Sarah Builds", rating: 5, date: "1 month ago", comment: "Exactly what I needed for my new rig. Installation was a breeze and performance is as expected." }
  ];

  useEffect(() => {
    // If not injected via router state, fetch from backend via ID
    if (!product && id) {
      const fetchProduct = async () => {
        try {
          // We can fetch all products and manually find it since we don't know the exact single fetch endpoint
          const res = await fetch('http://localhost:3000/api/products');
          const data = await res.json();
          const found = data.find(p => p._id === id || p.id === id);
          if (found) {
            setProduct(found);
            if (found.images && found.images.length > 0) {
              setMainImage(`http://localhost:3000${found.images[0]}`);
            }
          }
        } catch (error) {
          console.error("Failed to fetch product", error);
        } finally {
          setLoading(false);
        }
      };
      fetchProduct();
    } else if (product && product.images && product.images.length > 0) {
      setMainImage(`http://localhost:3000${product.images[0]}`);
    }
  }, [id, product]);

  const handleBuyNow = () => {
    const storedUser = localStorage.getItem('vantageUser');
    const user = storedUser ? JSON.parse(storedUser) : null;
    
    if (!user) {
      toast.error("Please login first as a buyer to purchase items.");
      navigate('/login');
      return;
    }
    
    if (user.role === 'seller' || user.role === 'brand') {
      toast.error("Brands and Sellers cannot make purchases. Please login to a Buyer account.");
      navigate('/login');
      localStorage.removeItem('vantageUser');
      return;
    }

    navigate('/payment', { state: { product } });
  };

  if (loading) {
    return (
      <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', color: 'white' }}>
        <h2>Loading Product Details...</h2>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100vh', color: 'white' }}>
        <AlertCircle size={48} style={{ marginBottom: '16px', color: '#ef4444' }} />
        <h2>Product not found!</h2>
        <button onClick={() => navigate('/')} className="btn-primary" style={{ marginTop: '20px' }}>Return to Home</button>
      </div>
    );
  }

  const isBrand = product.category === 'Brand New' || product.condition === 'New';
  const hasDiscount = isBrand && product.discountedPrice && product.discountedPrice < product.price;
  const currentPrice = hasDiscount ? product.discountedPrice : (product.price || product.currentPrice || 0);

  return (
    <div className="container" style={{ minHeight: '100vh', padding: '2rem 5%', display: 'flex', flexDirection: 'column', background: '#0b0f19', color: '#e2e8f0' }}>
      
      {/* Navigation Bar Header logic can be kept simple for this details page, just a back button */}
      <motion.nav 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        style={{ padding: '1rem 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}
      >
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.1rem' }}>
          <ArrowLeft size={20} /> Back
        </button>
        <div onClick={() => {
          const storedUser = localStorage.getItem('vantageUser');
          if (!storedUser) {
            toast.error("Please login to view your shopping cart.");
            navigate('/login');
          } else {
            navigate('/cart');
          }
        }} style={{ position: 'relative', cursor: 'pointer', color: '#e2e8f0' }}>
          <ShoppingCart size={24} />
          {useCart().getCartCount() > 0 && (
            <span style={{
              position: 'absolute',
              top: '-8px',
              right: '-8px',
              background: '#ef4444',
              color: 'white',
              fontSize: '10px',
              width: '18px',
              height: '18px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 'bold',
              border: '2px solid #0b0f19'
            }}>
              {useCart().getCartCount()}
            </span>
          )}
        </div>
      </motion.nav>

      {/* Product Details Main Section */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) minmax(300px, 1.2fr)', gap: '4rem', alignItems: 'start' }}
      >
        
        {/* Gallery Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ width: '100%', aspectRatio: '1/1', background: '#1e293b', borderRadius: '12px', overflow: 'hidden', padding: '1rem', display: 'flex', justifyContent: 'center', alignItems: 'center', border: '1px solid rgba(255,255,255,0.05)' }}>
             <img src={mainImage || productImgPlaceholder} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </div>
          
          {/* Thumbnails */}
          {product.images && product.images.length > 1 && (
            <div style={{ display: 'flex', gap: '1rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
              {product.images.map((img, idx) => (
                <div 
                  key={idx} 
                  onClick={() => setMainImage(`http://localhost:3000${img}`)}
                  style={{ 
                    cursor: 'pointer', 
                    width: '80px', 
                    height: '80px', 
                    borderRadius: '8px', 
                    background: '#1e293b', 
                    border: mainImage === `http://localhost:3000${img}` ? '2px solid #3b82f6' : '1px solid rgba(255,255,255,0.05)',
                    overflow: 'hidden',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '8px'
                  }}
                >
                  <img src={`http://localhost:3000${img}`} alt="thumbnail" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Info Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <span className={`badge ${isBrand ? 'badge-new' : 'badge-preowned'}`} style={{ fontSize: '0.9rem', padding: '4px 10px' }}>
                {product.condition || (isBrand ? 'New' : 'Pre-owned')}
              </span>
              <span style={{ color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '0.85rem', fontWeight: 600 }}>
                {product.brand} {product.type ? ` • ${product.type}` : ''}
              </span>
            </div>
            
            <h1 style={{ fontSize: '2.5rem', fontWeight: 700, margin: '10px 0', lineHeight: 1.2 }}>{product.name}</h1>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', color: '#fbbf24', gap: '2px' }}>
                <Star size={18} fill="currentColor" />
                <Star size={18} fill="currentColor" />
                <Star size={18} fill="currentColor" />
                <Star size={18} fill="currentColor" />
                <Star size={18} fill="currentColor" style={{ opacity: 0.5 }} />
                <span style={{ color: '#94a3b8', marginLeft: '6px' }}>(4.2)</span>
              </div>
              
              {product.releaseDate && (
                <span style={{ color: '#64748b', fontSize: '0.9rem' }}>Released: {product.releaseDate}</span>
              )}
            </div>
          </div>

          <div style={{ background: 'rgba(59, 130, 246, 0.05)', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(59, 130, 246, 0.1)' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px' }}>
              <h2 style={{ fontSize: '2.5rem', color: '#fff', margin: 0 }}>&#8377;{currentPrice.toLocaleString()}</h2>
              {hasDiscount && (
                <span style={{ fontSize: '1.2rem', color: '#94a3b8', textDecoration: 'line-through' }}>&#8377;{product.price.toLocaleString()}</span>
              )}
            </div>
            <p style={{ color: '#22c55e', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.95rem' }}>
               <Truck size={16} /> Free Secure Shipping & Delivery
            </p>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
            <button 
              className="btn-primary" 
              style={{ flex: 1, padding: '1rem', fontSize: '1.1rem', display: 'flex', justifyContent: 'center', gap: '10px', alignItems: 'center' }}
              onClick={handleBuyNow}
            >
              Buy Now
            </button>
            <button 
              className="btn-primary" 
              style={{ flex: 1, padding: '1rem', fontSize: '1.1rem', display: 'flex', justifyContent: 'center', gap: '10px', alignItems: 'center', background: '#1e293b', border: '1px solid #3b82f6' }}
              onClick={() => {
                const storedUser = localStorage.getItem('vantageUser');
                if (!storedUser) {
                  toast.error("Please login to add items to your cart.");
                  navigate('/login');
                } else {
                  addToCart(product);
                  toast.success(`${product.name} added to cart!`);
                }
              }}
            >
              <ShoppingCart size={20} /> Add to Cart
            </button>
          </div>

          {/* Quick Features */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
             <div style={{ display: 'flex', gap: '10px', alignItems: 'center', background: '#1e293b', padding: '1rem', borderRadius: '8px' }}>
               <Shield size={24} color="#3b82f6" />
               <div>
                  <h4 style={{ margin: 0, fontSize: '0.95rem' }}>Buyer Protection</h4>
                  <p style={{ margin: 0, fontSize: '0.8rem', color: '#94a3b8' }}>Secure payments</p>
               </div>
             </div>
             <div style={{ display: 'flex', gap: '10px', alignItems: 'center', background: '#1e293b', padding: '1rem', borderRadius: '8px' }}>
               <Zap size={24} color="#eab308" />
               <div>
                  <h4 style={{ margin: 0, fontSize: '0.95rem' }}>Quality Checked</h4>
                  <p style={{ margin: 0, fontSize: '0.8rem', color: '#94a3b8' }}>Verified condition</p>
               </div>
             </div>
          </div>

          <div style={{ marginTop: '1rem' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '10px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '10px' }}>Description</h3>
            <p style={{ color: '#cbd5e1', lineHeight: 1.6 }}>{product.description}</p>
          </div>

          <div style={{ marginTop: '2rem' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '10px' }}>Customer Reviews</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
               {fakeReviews.map(review => (
                 <div key={review.id} style={{ background: '#1e293b', padding: '1rem', borderRadius: '8px' }}>
                   <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                     <span style={{ fontWeight: 600 }}>{review.user}</span>
                     <span style={{ color: '#64748b', fontSize: '0.85rem' }}>{review.date}</span>
                   </div>
                   <div style={{ display: 'flex', color: '#fbbf24', gap: '2px', marginBottom: '8px' }}>
                     {[...Array(5)].map((_, i) => (
                       <Star key={i} size={14} fill="currentColor" style={{ opacity: i < review.rating ? 1 : 0.3 }} />
                     ))}
                   </div>
                   <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.95rem' }}>{review.comment}</p>
                 </div>
               ))}
            </div>
          </div>

        </div>
      </motion.div>
    </div>
  );
};

export default ProductDetails;
