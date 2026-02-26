import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Package, Tag, DollarSign, Image as ImageIcon, Box } from 'lucide-react';
import toast from 'react-hot-toast';
import './AddProduct.css';

const AddProduct = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    type: 'Processor (CPU)',
    description: '',
    price: '',
    discountedPrice: '',
    releaseDate: '',
    usageDuration: '6 months - 1 year', // default for sellers
  });
  
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

  useEffect(() => {
    const storedUser = localStorage.getItem('vantageUser');
    if (!storedUser) {
      toast.error('Please login first to add products.');
      navigate('/login');
      return;
    }

    const parsedUser = JSON.parse(storedUser);
    if (parsedUser.role !== 'seller' && parsedUser.role !== 'brand') {
      toast.error('Only verified Sellers and Brands can add products.');
      navigate('/');
      return;
    }
    
    // Check if token exists before loading
    if (!parsedUser.token) {
        // Just for demo fallback - in real life handle this
    }
    
    setUser(parsedUser);
  }, [navigate]);

  const componentTypes = [
    'Processor (CPU)', 'Graphics Card (GPU)', 'Motherboard', 'Memory (RAM)', 
    'Storage (HDD/SSD)', 'Power Supply (PSU)', 'PC Case', 'Cooling', 
    'Monitor', 'Keyboard', 'Mouse', 'Headphones', 'Accessories'
  ];

  const usageDurations = [
    '< 6 months',
    '6 months - 1 year',
    '1 - 2 years',
    '2 - 4 years',
    '4+ years',
    '> 5 years'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    
    // Create previews
    const newPreviews = files.map(file => URL.createObjectURL(file));
    setImagePreviews(prev => [...prev, ...newPreviews]);
    
    // Store files
    setImages(prev => [...prev, ...files]);
  };

  const removeImage = (index) => {
    const newImages = [...images];
    newImages.splice(index, 1);
    setImages(newImages);

    const newPreviews = [...imagePreviews];
    newPreviews.splice(index, 1);
    setImagePreviews(newPreviews);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user || (!user.token && process.env.NODE_ENV !== 'development')) {
        toast.error("Authentication Token Missing, try relogging.");
        // fallback to dummy token if you want during local debugging
    }

    const payload = new FormData();
    payload.append('name', formData.name);
    payload.append('brand', formData.brand);
    payload.append('type', formData.type);
    payload.append('description', formData.description);
    payload.append('price', formData.price);
    
    if (user.role === 'seller') {
      payload.append('usageDuration', formData.usageDuration);
    } else if (user.role === 'brand') {
      if (formData.discountedPrice) payload.append('discountedPrice', formData.discountedPrice);
      if (formData.releaseDate) payload.append('releaseDate', formData.releaseDate);
    }
    
    images.forEach(img => {
      payload.append('images', img);
    });

    try {
      const res = await fetch('http://localhost:3000/api/products', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${user.token || 'dummy'}`
        },
        body: payload
      });

      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          localStorage.removeItem('vantageUser');
          navigate('/login');
          throw new Error('Session expired or invalid token. Please log in again.');
        }
        throw new Error(data.message || 'Failed to add product');
      }
      
      toast.success('Product Added Successfully!');
      navigate('/');
    } catch (error) {
      toast.error(error.message);
    }
  };

  if (!user) return null;

  return (
    <div className="add-product-container">
      <motion.div 
        className="add-product-card"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
      >
        <button className="back-btn" onClick={() => navigate('/')}>
          <ArrowLeft size={20} />
          <span>Back to Home</span>
        </button>

        <div className="add-product-header">
          <div className={`role-badge-${user.role} large-badge`}>
            {user.role === 'brand' ? 'Brand New Listing' : 'Pre-owned Listing'}
          </div>
          <h2>Add a New Product</h2>
          <p>
            {user.role === 'brand' 
              ? 'List your brand new condition official products directly to buyers.' 
              : 'List your pre-owned components. Condition is automatically determined by usage.'}
          </p>
        </div>

        <form className="add-product-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="input-group full-width">
              <label>Product Title / Name</label>
              <div className="input-wrapper">
                <Package size={18} className="input-icon" />
                <input 
                  type="text" 
                  name="name" 
                  placeholder="e.g. NVIDIA GeForce RTX 4090" 
                  required 
                  value={formData.name} 
                  onChange={handleChange} 
                />
              </div>
            </div>

            <div className="input-group">
              <label>Manufacturer Brand</label>
              <div className="input-wrapper">
                <Tag size={18} className="input-icon" />
                <input 
                  type="text" 
                  name="brand" 
                  placeholder="e.g. ASUS, Corsair" 
                  required 
                  value={formData.brand} 
                  onChange={handleChange} 
                />
              </div>
            </div>

            <div className="input-group">
              <label>Component Type</label>
              <div className="input-wrapper">
                <Box size={18} className="input-icon" />
                <select name="type" value={formData.type} onChange={handleChange} required>
                  {componentTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="input-group">
              <label>{user.role === 'brand' ? 'Original Price (₹)' : 'Listing Price (₹)'}</label>
              <div className="input-wrapper">
                <DollarSign size={18} className="input-icon" />
                <input 
                  type="number" 
                  name="price" 
                  placeholder="25000" 
                  required 
                  min="0"
                  value={formData.price} 
                  onChange={handleChange} 
                />
              </div>
            </div>

            {user.role === 'brand' && (
              <>
                <div className="input-group">
                  <label>Discounted / Vantage Price (₹)</label>
                  <div className="input-wrapper">
                    <DollarSign size={18} className="input-icon" />
                    <input 
                      type="number" 
                      name="discountedPrice" 
                      placeholder="e.g. 23500" 
                      min="0"
                      value={formData.discountedPrice} 
                      onChange={handleChange} 
                    />
                  </div>
                  <small className="hint-text">Leave blank if no discount is applied.</small>
                </div>
                
                <div className="input-group">
                  <label>Product Release Date</label>
                  <div className="input-wrapper">
                    <Tag size={18} className="input-icon" />
                    <input 
                      type="date" 
                      name="releaseDate" 
                      required 
                      value={formData.releaseDate} 
                      onChange={handleChange} 
                    />
                  </div>
                </div>
              </>
            )}

            {user.role === 'seller' && (
              <div className="input-group">
                <label>Total Usage Duration</label>
                <div className="input-wrapper">
                  <Box size={18} className="input-icon" />
                  <select name="usageDuration" value={formData.usageDuration} onChange={handleChange} required>
                    {usageDurations.map(dur => (
                      <option key={dur} value={dur}>{dur}</option>
                    ))}
                  </select>
                </div>
                <small className="hint-text">This will automatically rank the component's condition.</small>
              </div>
            )}

            <div className="input-group full-width">
              <label>Detailed Description</label>
              <textarea 
                name="description" 
                rows="4"
                placeholder="Describe the product specifications, any flaws, and includes accessories..." 
                required 
                value={formData.description} 
                onChange={handleChange} 
              ></textarea>
            </div>

            <div className="input-group full-width">
              <label>Product Images (Upload up to 5)</label>
              <div className="file-upload-box">
                <input 
                  type="file" 
                  multiple 
                  accept="image/*" 
                  onChange={handleImageChange} 
                  id="image-upload" 
                  className="hidden-file-input"
                />
                <label htmlFor="image-upload" className="upload-label-btn">
                  <ImageIcon size={20} /> Select Images
                </label>
              </div>
              
              {imagePreviews.length > 0 && (
                <div className="image-preview-container">
                  {imagePreviews.map((src, idx) => (
                    <div className="preview-box" key={idx}>
                      <img src={src} alt="Preview" />
                      <button type="button" className="remove-img-btn" onClick={() => removeImage(idx)}>
                        &times;
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          <button type="submit" className="submit-product-btn">
            Publish Product Listing
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default AddProduct;
