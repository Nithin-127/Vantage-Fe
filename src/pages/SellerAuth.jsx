import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, User, Lock, Mail, Phone, MapPin, FileText, Image as ImageIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import './SellerAuth.css';

const SellerAuth = () => {
  const navigate = useNavigate();
  const [isRegistering, setIsRegistering] = useState(false);
  const [sameAsPermanent, setSameAsPermanent] = useState(false);

  const [formData, setFormData] = useState({
    username: '',
    password: '',
    name: '',
    email: '',
    phone: '',
    address: '',
    altAddress: '',
    pincode: '',
    idCard: '', // Aadhaar or PAN
    image: null
  });

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'image') {
      setFormData({ ...formData, [name]: files[0] });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleCheckboxChange = (e) => {
    setSameAsPermanent(e.target.checked);
    if (e.target.checked) {
      setFormData({ ...formData, altAddress: formData.address });
    } else {
      setFormData({ ...formData, altAddress: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isRegistering) {
      try {
        const payload = new FormData();
        payload.append('role', 'seller');
        Object.keys(formData).forEach(key => {
          if (formData[key]) {
            payload.append(key, formData[key]);
          }
        });

        const res = await fetch('http://localhost:3000/api/users', {
          method: 'POST',
          body: payload
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Registration failed');
        toast.success('Seller Registration Submitted successfully! Your request is pending Admin approval.');
        setIsRegistering(false);
      } catch (err) {
        toast.error(err.message);
      }
    } else {
      try {
        const res = await fetch('http://localhost:3000/api/users/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: formData.username, password: formData.password })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Login failed');
        
        localStorage.setItem('vantageUser', JSON.stringify({
          name: data.name || data.username || 'Awesome Seller',
          role: data.role || 'seller',
          image: data.image || null,
          token: data.token
        }));
        toast.success('Seller Login Successful!');
        navigate('/');
      } catch (err) {
        toast.error(err.message);
      }
    }
  };

  return (
    <div className="auth-container">
      <motion.div 
        className="auth-card"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
      >
        <button className="back-btn" onClick={() => navigate('/login')}>
          <ArrowLeft size={20} />
          <span>Back to Roles</span>
        </button>

        <div className="auth-header">
          <div className="auth-logo-box">S</div>
          <h2>{isRegistering ? 'Register as Seller' : 'Seller Login'}</h2>
          <p>{isRegistering ? 'Join our platform to grow your business' : 'Welcome back, access your seller dashboard.'}</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {!isRegistering ? (
            // LOGIN FORM
            <>
              <div className="input-group">
                <label>Username</label>
                <div className="input-wrapper">
                  <User size={18} className="input-icon" />
                  <input type="text" name="username" placeholder="seller_username" required value={formData.username} onChange={handleChange} />
                </div>
              </div>
              <div className="input-group">
                <label>Password</label>
                <div className="input-wrapper">
                  <Lock size={18} className="input-icon" />
                  <input type="password" name="password" placeholder="••••••••" required value={formData.password} onChange={handleChange} />
                </div>
              </div>
            </>
          ) : (
            // REGISTRATION FORM
            <div className="registration-grid">
              <div className="input-group">
                <label>Seller's Name (Business Name)</label>
                <div className="input-wrapper">
                  <User size={18} className="input-icon" />
                  <input type="text" name="name" placeholder="John Doe Logistics" required value={formData.name} onChange={handleChange} />
                </div>
              </div>

              <div className="input-group">
                <label>Username (Seller ID)</label>
                <div className="input-wrapper">
                  <User size={18} className="input-icon" />
                  <input type="text" name="username" placeholder="seller_username" required value={formData.username} onChange={handleChange} />
                </div>
              </div>

              <div className="input-group">
                <label>Email Address</label>
                <div className="input-wrapper">
                  <Mail size={18} className="input-icon" />
                  <input type="email" name="email" placeholder="seller@example.com" required value={formData.email} onChange={handleChange} />
                </div>
              </div>

              <div className="input-group">
                <label>Phone Number</label>
                <div className="input-wrapper">
                  <Phone size={18} className="input-icon" />
                  <input type="tel" name="phone" placeholder="+91 9876543210" required value={formData.phone} onChange={handleChange} />
                </div>
              </div>

              <div className="input-group full-width">
                <label>Permanent Address</label>
                <div className="input-wrapper">
                  <MapPin size={18} className="input-icon" />
                  <input type="text" name="address" placeholder="123 Market Street, City" required value={formData.address} onChange={handleChange} />
                </div>
              </div>

              <div className="checkbox-group full-width">
                <input 
                  type="checkbox" 
                  id="sameAsPermanent" 
                  checked={sameAsPermanent} 
                  onChange={handleCheckboxChange} 
                />
                <label htmlFor="sameAsPermanent">Alternative address is same as permanent address</label>
              </div>

              <div className="input-group full-width">
                <label>Alternative Address</label>
                <div className="input-wrapper">
                  <MapPin size={18} className="input-icon" />
                  <input 
                    type="text" 
                    name="altAddress" 
                    placeholder="Alternative location" 
                    value={formData.altAddress} 
                    onChange={handleChange}
                    disabled={sameAsPermanent}
                  />
                </div>
              </div>

              <div className="input-group">
                <label>Pincode</label>
                <div className="input-wrapper">
                  <MapPin size={18} className="input-icon" />
                  <input type="text" name="pincode" placeholder="682001" required value={formData.pincode} onChange={handleChange} />
                </div>
              </div>

              <div className="input-group">
                <label>Aadhaar / PAN Card No.</label>
                <div className="input-wrapper">
                  <FileText size={18} className="input-icon" />
                  <input type="text" name="idCard" placeholder="ABCDE1234F" required value={formData.idCard} onChange={handleChange} />
                </div>
              </div>

              <div className="input-group full-width">
                <label>Seller's Profile Image</label>
                <div className="input-wrapper file-input-wrapper">
                  <ImageIcon size={18} className="input-icon" />
                  <input type="file" name="image" accept="image/*" onChange={handleChange} />
                </div>
              </div>
              
              <div className="input-group full-width">
                <label>Password</label>
                <div className="input-wrapper">
                  <Lock size={18} className="input-icon" />
                  <input type="password" name="password" placeholder="••••••••" required value={formData.password} onChange={handleChange} />
                </div>
              </div>
            </div>
          )}

          <button type="submit" className="auth-submit-btn">
            {isRegistering ? 'Register as Seller' : 'Login as Seller'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            {!isRegistering ? 'Not a seller? Don\'t worry' : 'Already have a seller account?'}
            <button 
              type="button" 
              className="toggle-mode-btn"
              onClick={() => setIsRegistering(!isRegistering)}
            >
              {!isRegistering ? 'Register Now' : 'Sign In Now'}
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default SellerAuth;
