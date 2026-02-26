import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, User, Lock, Mail, Phone, MapPin, FileText, Image as ImageIcon, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import './BrandAuth.css';

const BrandAuth = () => {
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
    isoNumber: '',
    estYear: '',
    ownerName: '',
    representative: '',
    image: null,
    repImage: null,
    ownerImage: null,
    licenseImage: null
  });

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (['image', 'repImage', 'ownerImage', 'licenseImage'].includes(name)) {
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
        payload.append('role', 'brand');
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
        toast.success('Brand Registration Submitted successfully! Your request is pending Admin approval.');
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
          name: data.name || data.username || 'Awesome Brand',
          role: data.role || 'brand',
          image: data.image || null,
          token: data.token
        }));
        toast.success('Brand Login Successful!');
        navigate('/');
      } catch (err) {
        toast.error(err.message);
      }
    }
  };

  return (
    <div className="brand-container">
      <motion.div 
        className="brand-card"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
      >
        <button className="back-btn" onClick={() => navigate('/login')}>
          <ArrowLeft size={20} />
          <span>Back to Roles</span>
        </button>

        <div className="brand-header">
          <div className="brand-logo-box">B</div>
          <h2>{isRegistering ? 'Register as a Brand' : 'Brand Login'}</h2>
          <p>{isRegistering ? 'Partner with us to showcase your brand' : 'Welcome back, access your brand dashboard.'}</p>
        </div>

        <form className="brand-form" onSubmit={handleSubmit}>
          {!isRegistering ? (
            // LOGIN FORM
            <>
              <div className="input-group">
                <label>Username (Brand ID)</label>
                <div className="input-wrapper">
                  <User size={18} className="input-icon" />
                  <input type="text" name="username" placeholder="brand_id" required value={formData.username} onChange={handleChange} />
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
                <label>Brand Name</label>
                <div className="input-wrapper">
                  <User size={18} className="input-icon" />
                  <input type="text" name="name" placeholder="Official Brand Name" required value={formData.name} onChange={handleChange} />
                </div>
              </div>

              <div className="input-group">
                <label>Username (Brand ID)</label>
                <div className="input-wrapper">
                  <User size={18} className="input-icon" />
                  <input type="text" name="username" placeholder="brand_id" required value={formData.username} onChange={handleChange} />
                </div>
              </div>

              <div className="input-group">
                <label>Brand Email Address</label>
                <div className="input-wrapper">
                  <Mail size={18} className="input-icon" />
                  <input type="email" name="email" placeholder="contact@brand.com" required value={formData.email} onChange={handleChange} />
                </div>
              </div>

              <div className="input-group">
                <label>Business Phone Number</label>
                <div className="input-wrapper">
                  <Phone size={18} className="input-icon" />
                  <input type="tel" name="phone" placeholder="+91 9876543210" required value={formData.phone} onChange={handleChange} />
                </div>
              </div>

              <div className="input-group full-width">
                <label>Headquarters / Permanent Address</label>
                <div className="input-wrapper">
                  <MapPin size={18} className="input-icon" />
                  <input type="text" name="address" placeholder="123 Corporate Ave, City" required value={formData.address} onChange={handleChange} />
                </div>
              </div>

              <div className="checkbox-group full-width">
                <input 
                  type="checkbox" 
                  id="sameAsPermanentBrand" 
                  checked={sameAsPermanent} 
                  onChange={handleCheckboxChange} 
                />
                <label htmlFor="sameAsPermanentBrand">Local branch is same as headquarters</label>
              </div>

              <div className="input-group full-width">
                <label>Local Branch Address</label>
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
                <label>Company PAN / GSTIN Reg No.</label>
                <div className="input-wrapper">
                  <FileText size={18} className="input-icon" />
                  <input type="text" name="idCard" placeholder="XYZ12345678" required value={formData.idCard} onChange={handleChange} />
                </div>
              </div>

              <div className="input-group">
                <label>ISO License Number</label>
                <div className="input-wrapper">
                  <FileText size={18} className="input-icon" />
                  <input type="text" name="isoNumber" placeholder="ISO 9001:2015" value={formData.isoNumber} onChange={handleChange} />
                </div>
              </div>

              <div className="input-group">
                <label>Brand Established Year</label>
                <div className="input-wrapper">
                  <Calendar size={18} className="input-icon" />
                  <input type="number" name="estYear" placeholder="2010" value={formData.estYear} onChange={handleChange} />
                </div>
              </div>

              <div className="input-group">
                <label>Brand Owner's Name</label>
                <div className="input-wrapper">
                  <User size={18} className="input-icon" />
                  <input type="text" name="ownerName" placeholder="Owner Name" value={formData.ownerName} onChange={handleChange} />
                </div>
              </div>

              <div className="input-group">
                <label>Brand Representative</label>
                <div className="input-wrapper">
                  <User size={18} className="input-icon" />
                  <input type="text" name="representative" placeholder="Representative Name" value={formData.representative} onChange={handleChange} />
                </div>
              </div>

              <div className="input-group">
                <label>Brand Identity Logo/Image</label>
                <div className="input-wrapper file-input-wrapper">
                  <ImageIcon size={18} className="input-icon" />
                  <input type="file" name="image" accept="image/*" onChange={handleChange} />
                </div>
              </div>

              <div className="input-group">
                <label>Image of Brand License</label>
                <div className="input-wrapper file-input-wrapper">
                  <ImageIcon size={18} className="input-icon" />
                  <input type="file" name="licenseImage" accept="image/*" onChange={handleChange} />
                </div>
              </div>

              <div className="input-group">
                <label>Image of Brand Owner</label>
                <div className="input-wrapper file-input-wrapper">
                  <ImageIcon size={18} className="input-icon" />
                  <input type="file" name="ownerImage" accept="image/*" onChange={handleChange} />
                </div>
              </div>

              <div className="input-group">
                <label>Image of Representative</label>
                <div className="input-wrapper file-input-wrapper">
                  <ImageIcon size={18} className="input-icon" />
                  <input type="file" name="repImage" accept="image/*" onChange={handleChange} />
                </div>
              </div>
              
              <div className="input-group full-width">
                <label>Account Password</label>
                <div className="input-wrapper">
                  <Lock size={18} className="input-icon" />
                  <input type="password" name="password" placeholder="••••••••" required value={formData.password} onChange={handleChange} />
                </div>
              </div>
            </div>
          )}

          <button type="submit" className="brand-submit-btn">
            {isRegistering ? 'Register as Brand' : 'Login as Brand'}
          </button>
        </form>

        <div className="brand-footer">
          <p>
            {!isRegistering ? 'Not an official brand? Don\'t worry' : 'Already have a brand account?'}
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

export default BrandAuth;
