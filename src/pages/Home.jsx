import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, User, ShoppingCart, Star, Cpu, Monitor, CircuitBoard, MemoryStick, HardDrive, Fan, ChevronDown, Grid, List, Instagram, Phone, MapPin, Facebook, Linkedin, Mail } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';
import './Home.css';
import heroImg from '../assets/hero.jpeg';
import productImg from '../assets/product-placeholder.jpeg';
import productImg2 from '../assets/product-placeholder-2.jpeg';
import productImg3 from '../assets/product-placeholder-3.jpeg';
import productImg4 from '../assets/product-placeholder-4.jpeg';
import productImg5 from '../assets/product-placeholder-5.jpeg';
import nithinAvatar from '../assets/nithin-avatar.jpeg';
import parthivAvatar from '../assets/parthiv-avatar.jpeg';
import pranavAvatar from '../assets/pranav-avatar.jpeg';
import sidarthAvatar from '../assets/sidarth-avatar.jpeg';
import abhijithAvatar from '../assets/abhijith-avatar.jpeg';
import arjunAvatar from '../assets/arjun-avatar.jpeg';
import devaAvatar from '../assets/deva-avatar.jpeg';
import rishyAvatar from '../assets/rishy-avatar.jpeg';
import aswinAvatar from '../assets/aswin-avatar.jpeg';

const DUMMY_PRODUCTS = [
  {
    brand: 'Samsung',
    name: 'Samsung 980 PRO 1TB NVMe SSD',
    condition: 'New',
    discount: '25% OFF',
    reviews: 445,
    currentPrice: '7,499',
    originalPrice: '9,999',
    outOfStock: false,
  },
  {
    brand: 'Samsung',
    name: 'Seagate Barracuda 2TB HDD 7200RPM',
    condition: 'Preowned',
    discount: '35% OFF',
    reviews: 432,
    currentPrice: '3,899',
    originalPrice: '5,999',
    outOfStock: true,
  },
  {
    brand: 'G.Skill',
    name: 'G.Skill Ripjaws V 16GB DDR4-3200 RAM',
    condition: 'Preowned',
    discount: '33% OFF',
    reviews: 345,
    currentPrice: '4,699',
    originalPrice: '6,999',
    outOfStock: false,
  },
  {
    brand: 'AMD',
    name: 'AMD Ryzen 5 5600X Desktop Processor',
    condition: 'Preowned',
    discount: '34% OFF',
    reviews: 312,
    currentPrice: '15,199',
    originalPrice: '22,999',
    outOfStock: false,
  }
];

// Replicate products to exactly reach 6 rows of 4 items (24 items total)
const ALL_PRODUCTS = [
  ...DUMMY_PRODUCTS,
  ...DUMMY_PRODUCTS,
  ...DUMMY_PRODUCTS,
  ...DUMMY_PRODUCTS,
  ...DUMMY_PRODUCTS,
  ...DUMMY_PRODUCTS
].map((product, index) => ({ ...product, id: index }));

function Home() {
  const navigate = useNavigate();
  const { addToCart, getCartCount } = useCart();
  const [user, setUser] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [products, setProducts] = useState([]);
  
  // Filter States
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [maxPrice, setMaxPrice] = useState(200000);
  const [selectedConditions, setSelectedConditions] = useState([]);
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

    // Scroll to hash if exists
    if (window.location.hash) {
      const id = window.location.hash.substring(1);
      setTimeout(() => {
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 500);
    }
  }, []);

  const handleLoginOrProfile = () => {
    if (user) {
      navigate('/profile');
    } else {
      navigate('/login');
    }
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
    
    // In our simplified database role check, if they are 'seller' or 'brand' we block purchase. 
    // They must be a 'buyer' (which is the default empty role or explicitly 'buyer').
    if (user.role === 'seller' || user.role === 'brand') {
      toast.error("Brands and Sellers cannot make purchases. Please login to a Buyer account.");
      navigate('/login');
      localStorage.removeItem('vantageUser');
      setUser(null);
      return;
    }

    // Pass the product info via state to the payment system
    navigate('/payment', { state: { product } });
  };

  const handleLogout = () => {
    localStorage.removeItem('vantageUser');
    setUser(null);
    setShowDropdown(false);
  };

  const handleDeleteAccount = () => {
    if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      localStorage.removeItem('vantageUser');
      setUser(null);
      setShowDropdown(false);
      toast.success('Account deleted successfully.');
    }
  };

  const handleCategoryClick = (category) => {
    setSelectedCategories([category]);
    document.getElementById('products-section')?.scrollIntoView({behavior: 'smooth'});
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

  const toggleCondition = (condition) => {
    setSelectedConditions(prev => 
      prev.includes(condition) ? prev.filter(c => c !== condition) : [...prev, condition]
    );
  };

  const activeProducts = products.filter(product => {
    // Price filter
    const isBrand = product.category === 'Brand New' || product.condition === 'New';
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

    // Condition filter (New vs Preowned) maps mostly to sections, but left here for global filter completeness
    if (selectedConditions.length > 0) {
       const isNew = product.category === 'Brand New' || product.condition === 'New';
       if (selectedConditions.includes('New') && !isNew) return false;
       if (selectedConditions.includes('Preowned') && isNew) return false;
    }

    return true;
  });

  const handleSearchTrigger = () => {
    setActiveSearchQuery(searchQuery);
    document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const renderProductCard = (product) => {
    const isBrand = product.category === 'Brand New' || product.condition === 'New';
    const hasDiscount = isBrand && product.discountedPrice && product.discountedPrice < product.price;

    return (
      <div key={product._id || product.id} className="product-card">
        <div className="product-image-container">
          {product.images && product.images.length > 0 ? (
            <img src={`http://localhost:3000${product.images[0]}`} alt={product.name} className="product-image" />
          ) : (
            <img src={productImg} alt={product.name} className="product-image" />
          )}
          <div className="product-badges">
            <span className={`badge ${isBrand ? 'badge-new' : 'badge-preowned'}`}>
              {product.condition || (isBrand ? 'New' : 'Pre-owned')}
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
            {isBrand && product.releaseDate && (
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

  return (
    <div className="container">
      {/* Navbar */}
      <motion.nav 
        className="navbar"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="nav-left">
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
              placeholder="Search for CPUs, GPUs, and more..." 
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
              <a href="#" className="nav-link">My Products</a>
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
              <a onClick={() => navigate('/new-parts')} className="nav-link" style={{cursor: 'pointer'}}>New Parts</a>
              <a onClick={() => navigate('/preowned-parts')} className="nav-link" style={{cursor: 'pointer'}}>Preowned</a>
              <a onClick={() => document.getElementById('reviews')?.scrollIntoView({behavior: 'smooth'})} className="nav-link" style={{cursor: 'pointer'}}>Reviews</a>
              <div className="nav-icons" onClick={handleLoginOrProfile}>
                {user && user.image ? (
                  <img
                    src={user.image.includes('http') ? user.image : `http://localhost:3000${user.image}`}
                    alt="Profile"
                    className="avatar-img"
                  />
                ) : (
                  <User size={18} className="icon-link" />
                )}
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

      {/* Main Content */}
      <motion.main 
        className="hero"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <div className="hero-left">
          <div className="tag">New &amp; Preowned Computer Parts</div>
          <h1 className="hero-title">
            Build Your Dream PC with Premium Components
          </h1>
          <p className="hero-desc">
            Discover the best deals on CPUs, GPUs, motherboards, and more. Choose
            from brand new components or save with our certified preowned parts.
          </p>
          
          <div className="hero-buttons">
            <button className="btn-primary" onClick={() => navigate('/new-parts')}>Shop New Parts</button>
            <button className="btn-secondary" onClick={() => navigate('/preowned-parts')}>Browse Preowned</button>
          </div>
          
          <div className="hero-features">
            <div className="feature">
              <span className="dot dot-green"></span>
              <span>Free Shipping Over &#8377;5,000</span>
            </div>
            <div className="feature">
              <span className="dot dot-blue"></span>
              <span>30-Day Warranty</span>
            </div>
          </div>
        </div>
        
        <div className="hero-right">
          <div className="image-container">
            <img src={heroImg} alt="Gaming Server Setup" className="hero-image" />
            
            <div className="floating-badge badge-top">
              <span className="dot dot-green"></span>
              <span>1,247 Parts Available</span>
            </div>
            
            <div className="floating-badge badge-bottom">
              <div className="rating">
                <span className="rating-score">4.9</span>
                <Star className="star-icon" size={18} fill="black" />
              </div>
              <span className="review-count">45k+ Reviews</span>
            </div>
          </div>
        </div>
      </motion.main>

      {/* Categories Section */}
      <motion.section 
        className="categories-section"
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6 }}
      >
        <div className="section-header">
          <h2 className="section-title">Shop by Category</h2>
          <p className="section-subtitle">Find the perfect components for your build</p>
        </div>
        
        <div className="categories-grid">
          {/* CPUs */}
          <div className="category-card" onClick={() => handleCategoryClick('Processor (CPU)')} style={{cursor: 'pointer'}}>
            <div className="icon-wrapper">
              <Cpu size={24} className="category-icon" />
            </div>
            <h3 className="category-name">CPUs</h3>
            <span className="item-count">156 items</span>
          </div>
          
          {/* GPUs */}
          <div className="category-card" onClick={() => handleCategoryClick('Graphics Card (GPU)')} style={{cursor: 'pointer'}}>
            <div className="icon-wrapper">
              <Monitor size={24} className="category-icon" />
            </div>
            <h3 className="category-name">GPUs</h3>
            <span className="item-count">89 items</span>
          </div>
          
          {/* Motherboards */}
          <div className="category-card shadow-card" onClick={() => handleCategoryClick('Motherboard')} style={{cursor: 'pointer'}}>
            <div className="icon-wrapper">
              <CircuitBoard size={24} className="category-icon" />
            </div>
            <h3 className="category-name">Motherboards</h3>
            <span className="item-count">203 items</span>
          </div>
          
          {/* RAM */}
          <div className="category-card" onClick={() => handleCategoryClick('Memory (RAM)')} style={{cursor: 'pointer'}}>
            <div className="icon-wrapper">
              <MemoryStick size={24} className="category-icon" />
            </div>
            <h3 className="category-name">RAM</h3>
            <span className="item-count">127 items</span>
          </div>
          
          {/* Storage */}
          <div className="category-card" onClick={() => handleCategoryClick('Storage (HDD/SSD)')} style={{cursor: 'pointer'}}>
            <div className="icon-wrapper">
              <HardDrive size={24} className="category-icon" />
            </div>
            <h3 className="category-name">Storage</h3>
            <span className="item-count">94 items</span>
          </div>
          
          {/* Cooling */}
          <div className="category-card" onClick={() => handleCategoryClick('Cooling')} style={{cursor: 'pointer'}}>
            <div className="icon-wrapper">
              <Fan size={24} className="category-icon" />
            </div>
            <h3 className="category-name">Cooling</h3>
            <span className="item-count">72 items</span>
          </div>
        </div>
      </motion.section>

      {/* Products Section */}
      <motion.section 
        className="products-section"
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.6 }}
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
          
          {/* Condition Filter */}
          <div className="filter-group">
            <h4 className="filter-title">Condition</h4>
            <div className="filter-options">
              <label className="filter-label">
                <input type="checkbox" checked={selectedConditions.includes('New')} onChange={() => toggleCondition('New')} /> 
                <span className="custom-checkbox"></span> New
              </label>
              <label className="filter-label">
                <input type="checkbox" checked={selectedConditions.includes('Preowned')} onChange={() => toggleCondition('Preowned')} /> 
                <span className="custom-checkbox"></span> Preowned
              </label>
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
        <div className="products-main" id="products-section">
          {/* Brand New Section Header */}
          <div className="products-header">
            <div>
              <h2 className="products-title">New Parts</h2>
              <p className="products-count">{activeProducts.filter(p => p.category === 'Brand New' || p.condition === 'New').length} products found</p>
            </div>
          </div>
          
          {/* Brand New Grid */}
          <div className="product-grid">
            {activeProducts.filter(p => p.category === 'Brand New' || p.condition === 'New').length > 0 ? (
              activeProducts.filter(p => p.category === 'Brand New' || p.condition === 'New').map(renderProductCard)
            ) : (
              <p>No new products available yet. Check back soon!</p>
            )}
          </div>

          {/* Pre-Owned Section Header */}
          <div className="products-header" style={{ marginTop: '4rem' }} id="preowned-section">
            <div>
              <h2 className="products-title">Preowned Parts</h2>
              <p className="products-count">{activeProducts.filter(p => p.category === 'Pre-owned' || (p.condition && p.condition !== 'New')).length} products found</p>
            </div>
          </div>
          
          {/* Pre-Owned Grid */}
          <div className="product-grid">
            {activeProducts.filter(p => p.category === 'Pre-owned' || (p.condition && p.condition !== 'New')).length > 0 ? (
              activeProducts.filter(p => p.category === 'Pre-owned' || (p.condition && p.condition !== 'New')).map(renderProductCard)
            ) : (
              <p>No pre-owned products available yet. Check back soon!</p>
            )}
          </div>
        </div>
      </motion.section>

      {/* Review Section */}
      <motion.section 
        className="review-section"
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.6 }}
        id="reviews"
      >
        <div className="section-header">
          <h2 className="section-title">What Our Customers Say</h2>
          <p className="section-subtitle">Read reviews from our satisfied builders</p>
        </div>

        <div className="marquee-container">
          <div className="review-track">
            {[
              { name: "Nithin Manoj", rating: 5, comment: "Excellent quality and fast shipping! The GPU arrived in perfect condition.", date: "2 days ago", image: nithinAvatar },
              { name: "Parthiv Santhosh", rating: 4, comment: "Great customer service. There was a minor delay with my CPU, but they resolved it quickly.", date: "1 week ago", image: parthivAvatar },
              { name: "Pranav j warrier", rating: 5, comment: "Found a great deal on a preowned motherboard. It works like new!", date: "2 weeks ago", image: pranavAvatar },
              { name: "Sidarth G Warrier", rating: 5, comment: "Vantage is my go-to for PC parts. Their prices are unbeatable.", date: "3 weeks ago", image: sidarthAvatar },
              { name: "Abhijith A", rating: 4, comment: "Very satisfied with my purchase. The RAM was easy to install and works perfectly.", date: "1 month ago", image: abhijithAvatar },
              { name: "Arjun Raj", rating: 5, comment: "Best experience buying computer parts online. Highly recommend!", date: "1 month ago", image: arjunAvatar },
              { name: "DevaKrishna", rating: 4, comment: "Good selection of parts. I found exactly what I needed for my new build.", date: "2 months ago", image: devaAvatar },
              { name: "Rishy", rating: 5, comment: "Fast and reliable. I'll definitely be shopping here again.", date: "2 months ago", image: rishyAvatar },
              { name: "Aswin", rating: 5, comment: "Top-notch products and excellent support. My new PC is running great!", date: "3 months ago", image: aswinAvatar },
              /* Duplicate for seamless marquee */
              { name: "Nithin Manoj", rating: 5, comment: "Excellent quality and fast shipping! The GPU arrived in perfect condition.", date: "2 days ago", image: nithinAvatar },
              { name: "Parthiv Santhosh", rating: 4, comment: "Great customer service. There was a minor delay with my CPU, but they resolved it quickly.", date: "1 week ago", image: parthivAvatar },
              { name: "Pranav j warrier", rating: 5, comment: "Found a great deal on a preowned motherboard. It works like new!", date: "2 weeks ago", image: pranavAvatar },
              { name: "Sidarth G Warrier", rating: 5, comment: "Vantage is my go-to for PC parts. Their prices are unbeatable.", date: "3 weeks ago", image: sidarthAvatar },
              { name: "Abhijith A", rating: 4, comment: "Very satisfied with my purchase. The RAM was easy to install and works perfectly.", date: "1 month ago", image: abhijithAvatar },
              { name: "Arjun Raj", rating: 5, comment: "Best experience buying computer parts online. Highly recommend!", date: "1 month ago", image: arjunAvatar },
              { name: "DevaKrishna", rating: 4, comment: "Good selection of parts. I found exactly what I needed for my new build.", date: "2 months ago", image: devaAvatar },
              { name: "Rishy", rating: 5, comment: "Fast and reliable. I'll definitely be shopping here again.", date: "2 months ago", image: rishyAvatar },
              { name: "Aswin", rating: 5, comment: "Top-notch products and excellent support. My new PC is running great!", date: "3 months ago", image: aswinAvatar }
            ].map((review, index) => (
              <div key={index} className="review-card">
                <div className="review-header">
                  <img src={review.image || `https://i.pravatar.cc/150?u=${review.name}`} alt={review.name} className="review-avatar" style={review.image ? { objectPosition: 'center 20%' } : {}} />
                  <div className="review-user-info">
                    <h4 className="review-user-name">{review.name}</h4>
                    <p className="review-date">{review.date}</p>
                  </div>
                  <div className="review-rating">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={14} fill={i < review.rating ? "#f59e0b" : "none"} color={i < review.rating ? "#f59e0b" : "#d1d5db"} />
                    ))}
                  </div>
                </div>
                <p className="review-comment">"{review.comment}"</p>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Footer Section */}
      <motion.footer 
        className="footer"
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

export default Home;
