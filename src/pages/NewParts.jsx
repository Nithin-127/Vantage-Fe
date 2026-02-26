import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, User, ShoppingCart, ChevronDown, Grid, List, Instagram, Phone, MapPin, Facebook, Linkedin, Mail } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';
import './Home.css';
import productImg from '../assets/product-placeholder.jpeg';

function NewParts() {
  const navigate = useNavigate();
  const { addToCart, getCartCount } = useCart();
  const [user, setUser] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [products, setProducts] = useState([]);

  // Filter States
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [maxPrice, setMaxPrice] = useState(200000);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearchQuery, setActiveSearchQuery] = useState('');

  useEffect(() => {
    const storedUser = localStorage.getItem('vantageUser');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    const fetchProducts = async () => {
      try {
        const res = await fetch('http://localhost:3000/api/products');
        const data = await res.json();
        setProducts(data);
      } catch (err) {
        console.error("Failed to load products: ", err);
      }
    };
    
    fetchProducts();
  }, []);

  const handleLoginOrProfile = () => {
    navigate('/login');
  };

  const handleCartClick = () => {
    if (!user) {
      toast.error("Please login to view your shopping cart.");
      navigate('/login');
    } else {
      navigate('/cart');
    }
  };

  const handleAddToCart = (product) => {
    if (!user) {
      toast.error("Please login to add items to your cart.");
      navigate('/login');
    } else {
      addToCart(product);
      toast.success(`${product.name} added to cart!`);
    }
  };

  const handleBuyNow = (product) => {
    if (!user) {
      toast.error("Please login first as a buyer to purchase items.");
      navigate('/login');
      return;
    }
    
    if (user.role === 'seller' || user.role === 'brand') {
      toast.error("Brands and Sellers cannot make purchases. Please login to a Buyer account.");
      navigate('/login');
      localStorage.removeItem('vantageUser');
      setUser(null);
      return;
    }

    navigate('/payment', { state: { product } });
  };

  const handleLogout = () => {
    localStorage.removeItem('vantageUser');
    setUser(null);
    setShowDropdown(false);
  };

  const toggleCategory = (category) => {
    setSelectedCategories(prev => 
      prev.includes(category) ? prev.filter(c => c !== category) : [...prev, category]
    );
  };

  const toggleBrand = (brand) => {
    setSelectedBrands(prev => 
      prev.includes(brand) ? prev.filter(b => b !== brand) : [...prev, brand]
    );
  };

  const activeProducts = products.filter(product => {
    // Price filter
    const isBrand = true;
    const hasDiscount = isBrand && product.discountedPrice && product.discountedPrice < product.price;
    const priceToCompare = hasDiscount ? product.discountedPrice : (product.price || product.currentPrice || 0);
    if (priceToCompare > maxPrice) return false;

    // Search filter
    if (activeSearchQuery.trim().length > 0) {
      const q = activeSearchQuery.toLowerCase();
      const matchName = product.name?.toLowerCase().includes(q);
      const matchType = product.type?.toLowerCase().includes(q);
      const matchBrandSearch = product.brand?.toLowerCase().includes(q);
      if (!matchName && !matchType && !matchBrandSearch) return false;
    }
    
    // Category filter
    if (selectedCategories.length > 0 && !selectedCategories.includes(product.type)) return false;
    
    // Brand filter (case insensitive)
    if (selectedBrands.length > 0) {
      const matchBrand = selectedBrands.some(b => product.brand?.toLowerCase().includes(b.toLowerCase()));
      if (!matchBrand) return false;
    }

    return true;
  });

  const handleSearchTrigger = () => {
    setActiveSearchQuery(searchQuery);
    document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const renderProductCard = (product) => {
    const isBrand = true; // explicitly for New Parts
    const hasDiscount = product.discountedPrice && product.discountedPrice < product.price;

    return (
      <div key={product._id || product.id} className="product-card">
        <div className="product-image-container">
          {product.images && product.images.length > 0 ? (
            <img src={`http://localhost:3000${product.images[0]}`} alt={product.name} className="product-image" />
          ) : (
            <img src={productImg} alt={product.name} className="product-image" />
          )}
          <div className="product-badges">
            <span className={`badge badge-new`}>
              {product.condition || 'New'}
            </span>
            {hasDiscount && (
              <span className="badge badge-discount">Vantage Deal</span>
            )}
          </div>
        </div>
        <div className="product-info">
          <p className="product-brand">{product.brand} {product.type ? ` | ${product.type}` : ''}</p>
          <h3 className="product-name">{product.name}</h3>
          
          <div className="product-rating" style={{ marginBottom: '8px', minHeight: '18px' }}>
            {product.releaseDate && (
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Release: {product.releaseDate}</span>
            )}
          </div>

          <div className="product-price">
            {hasDiscount ? (
              <>
                <span className="current-price">&#8377;{(product.discountedPrice || 0).toLocaleString()}</span>
                <span className="original-price" style={{textDecoration: 'line-through'}}>&#8377;{(product.price || 0).toLocaleString()}</span>
              </>
            ) : (
              <span className="current-price">&#8377;{(product.price || product.currentPrice || 0).toLocaleString()}</span>
            )}
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '12px' }}>
            <button className="btn-add-cart" style={{ padding: '10px 0', background: '#e2e8f0', color: '#0f172a' }} onClick={() => navigate(`/product/${product._id || product.id}`, { state: { product } })}>
              View Details
            </button>
            <button className="btn-add-cart" style={{ padding: '10px 0', background: '#3b82f6' }} onClick={() => handleBuyNow(product)}>
              Buy Now
            </button>
            <button className="btn-add-cart" style={{ gridColumn: 'span 2', padding: '10px 0', background: '#1e293b', border: '1px solid #3b82f6', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }} onClick={() => handleAddToCart(product)}>
              <ShoppingCart size={16} /> Add to Cart
            </button>
          </div>
        </div>
      </div>
    );
  };

  const newProducts = activeProducts.filter(p => p.category === 'Brand New' || p.condition === 'New');

  return (
    <div className="container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Navbar */}
      <motion.nav 
        className="navbar"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="nav-left" style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
          <div className="logo-box">V</div>
          <div className="logo-text">
            <span className="brand-name">VANTAGE</span>
            <span className="brand-sub">New &amp; Preowned</span>
          </div>
        </div>
        
        <div className="nav-center">
          <div className="search-bar">
            <Search 
              className="search-icon" 
              size={16} 
              style={{ cursor: 'pointer' }} 
              onClick={handleSearchTrigger} 
            />
            <input 
              type="text" 
              placeholder="Search for new CPU, GPU, and more..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSearchTrigger();
                }
              }}
            />
          </div>
        </div>
        
        <div className="nav-right">
          {user && (user.role === 'seller' || user.role === 'brand') ? (
            <>
              <a onClick={() => navigate('/')} className="nav-link" style={{cursor: 'pointer'}}>Home</a>
              <button 
                className="nav-link" 
                style={{background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: 'inherit'}}
                onClick={() => navigate('/add-product')}
              >
                Add Products
              </button>
              <div className="profile-menu-container">
                <div className="profile-trigger" onClick={() => setShowDropdown(!showDropdown)}>
                  <img 
                    src={user.image ? `http://localhost:3000${user.image}` : `https://ui-avatars.com/api/?name=${user.name}&background=0b0f19&color=fff`} 
                    alt="Profile" 
                    className="avatar-img" 
                  />
                </div>
                {showDropdown && (
                  <div className="profile-dropdown">
                    <div className="dropdown-header">
                      <p className="dropdown-name">{user.name}</p>
                      <span className={`dropdown-role badge-${user.role}`}>{user.role}</span>
                    </div>
                    <button className="dropdown-item" onClick={() => navigate('/profile')}>My Profile</button>
                    <button className="dropdown-item" onClick={handleLogout}>Log Out</button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <a onClick={() => navigate('/')} className="nav-link" style={{cursor: 'pointer'}}>Home</a>
              <a onClick={() => navigate('/preowned-parts')} className="nav-link" style={{cursor: 'pointer'}}>Preowned</a>
              <a onClick={() => navigate('/#reviews')} className="nav-link" style={{cursor: 'pointer'}}>Reviews</a>
              <div className="nav-icons" onClick={handleLoginOrProfile}>
                <User size={18} className="icon-link" />
              </div>
              <div className="nav-icons" onClick={handleCartClick} style={{ position: 'relative', cursor: 'pointer' }}>
                <ShoppingCart size={18} className="icon-link" />
                {getCartCount() > 0 && (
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
                    {getCartCount()}
                  </span>
                )}
              </div>
            </>
          )}
        </div>
      </motion.nav>

      {/* Main Content Area */}
      <motion.section 
        className="products-section"
        id="products-section"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        style={{ flex: 1, paddingTop: '100px' }} // Account for fixed navbar
      >
        {/* Sidebar Filters */}
        <aside className="filters-sidebar">
          {/* Category Filter */}
          <div className="filter-group">
            <h4 className="filter-title">Category</h4>
            <div className="filter-options">
              <label className="filter-label">
                <input type="checkbox" checked={selectedCategories.length === 0} onChange={() => setSelectedCategories([])} /> 
                <span className="custom-checkbox"></span> All
              </label>
              {[
                { label: 'CPUs', value: 'Processor (CPU)' },
                { label: 'GPUs', value: 'Graphics Card (GPU)' },
                { label: 'Motherboards', value: 'Motherboard' },
                { label: 'RAM', value: 'Memory (RAM)' },
                { label: 'Storage', value: 'Storage (HDD/SSD)' },
                { label: 'Cooling', value: 'Cooling' },
                { label: 'Monitors', value: 'Monitor' }
              ].map(cat => (
                <label className="filter-label" key={cat.value}>
                  <input type="checkbox" checked={selectedCategories.includes(cat.value)} onChange={() => toggleCategory(cat.value)} /> 
                  <span className="custom-checkbox"></span> {cat.label}
                </label>
              ))}
            </div>
          </div>
          
          {/* Price Range Filter */}
          <div className="filter-group">
            <h4 className="filter-title">Max Price: &#8377;{maxPrice.toLocaleString()}</h4>
            <div className="price-slider-container">
              <input 
                type="range" 
                min="0" 
                max="200000" 
                step="100" 
                value={maxPrice} 
                onChange={(e) => setMaxPrice(Number(e.target.value))} 
                style={{ width: '100%' }}
              />
              <div className="price-range-labels">
                <span>&#8377;0</span>
                <span>&#8377;2,00,000</span>
              </div>
            </div>
          </div>
          
          {/* Brand Filter */}
          <div className="filter-group">
            <h4 className="filter-title">Brand</h4>
            <div className="filter-options">
              {['Apple', 'Intel', 'AMD', 'NVIDIA', 'ASUS', 'MSI', 'Corsair', 'G.Skill', 'Samsung'].map(brand => (
                <label className="filter-label" key={brand}>
                  <input type="checkbox" checked={selectedBrands.includes(brand)} onChange={() => toggleBrand(brand)} /> 
                  <span className="custom-checkbox"></span> {brand}
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Product Grid Area */}
        <div className="products-main" style={{ marginTop: '0' }}>
          {/* Brand New Section Header */}
          <div className="products-header">
            <div>
              <h2 className="products-title">Brand New Components</h2>
              <p className="products-count">{newProducts.length} products found</p>
            </div>
          </div>
          
          {/* Brand New Grid */}
          <div className="product-grid">
            {newProducts.length > 0 ? (
              newProducts.map(renderProductCard)
            ) : (
              <p>No new products available yet. Check back soon!</p>
            )}
          </div>
        </div>
      </motion.section>

      {/* Footer Section */}
      <motion.footer 
        className="footer"
        style={{ marginTop: 'auto' }}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <div className="footer-content">
          <div className="footer-section brand-section">
            <div className="footer-logo">
              <div className="logo-box">V</div>
              <span className="brand-name footer-brand">VANTAGE</span>
            </div>
            <p className="footer-desc">Your trusted destination for new and preowned computer components. Build your dream PC today.</p>
          </div>
          
          <div className="footer-section">
            <h4 className="footer-title">Contact Us</h4>
            <div className="footer-contact">
              <div className="contact-item">
                <MapPin size={18} className="contact-icon" />
                <span>123 Tech Avenue, Silicon Valley, CA 94025</span>
              </div>
              <div className="contact-item">
                <Phone size={18} className="contact-icon" />
                <span>+1 (800) 555-0199</span>
              </div>
            </div>
          </div>
          
          <div className="footer-section">
            <h4 className="footer-title">Follow Us</h4>
            <div className="social-links">
              <a href="#" className="social-link">
                <Facebook size={24} />
              </a>
              <a href="#" className="social-link">
                <Instagram size={24} />
              </a>
              <a href="#" className="social-link">
                <Linkedin size={24} />
              </a>
              <a href="#" className="social-link">
                <Mail size={24} />
              </a>
            </div>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} Vantage. All rights reserved.</p>
        </div>
      </motion.footer>
    </div>
  );
}

export default NewParts;
